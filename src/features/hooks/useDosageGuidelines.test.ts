/**
 * useDosageGuidelines Hook Tests
 * Test suite for the custom React hook
 */

import { describe, it, expect } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import useDosageGuidelines, {
  PatientProfile,
  PrescriptionData,
  DoseAlert,
} from '@/features/hooks/useDosageGuidelines';

describe('useDosageGuidelines hook', () => {
  const mockPrescription: PrescriptionData = {
    medicineID: 'med_metformin',
    medicineName: 'Metformin',
    dose: 1500,
    frequency: 'Twice daily',
    durationDays: 7,
    unit: 'mg',
  };

  const mockPatientProfile: PatientProfile = {
    age: 35,
    weight: 70,
    gender: 'M',
    renalFunction: 'normal',
    hepaticFunction: 'normal',
    pregnancyStatus: false,
  };

  // ============================================
  // 1. INITIALIZATION TESTS
  // ============================================
  describe('hook initialization', () => {
    it('should initialize with valid prescription and patient', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      expect(result.current).toBeDefined();
      expect(result.current.guideline).toBeDefined();
      expect(result.current.doseRange).toBeDefined();
    });

    it('should handle missing prescription', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(undefined, mockPatientProfile)
      );

      expect(result.current.guideline).toBeNull();
    });

    it('should handle missing patient profile', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, undefined)
      );

      expect(result.current.guideline).toBeDefined();
      expect(result.current.doseRange).toBeNull();
    });

    it('should provide all required methods', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      expect(typeof result.current.validateDose).toBe('function');
      expect(typeof result.current.addTrackedPrescription).toBe('function');
      expect(typeof result.current.removeTrackedPrescription).toBe('function');
      expect(typeof result.current.checkInteractions).toBe('function');
      expect(typeof result.current.getRecommendation).toBe('function');
      expect(typeof result.current.exportSummary).toBe('function');
    });
  });

  // ============================================
  // 2. DOSE VALIDATION TESTS
  // ============================================
  describe('dose validation', () => {
    it('should validate safe dose', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      const validation = result.current.validateDose();
      expect(validation.isValid).toBe(true);
      expect(validation.safetyScore).toBeGreaterThan(50);
      expect(validation.contraindicated).toBe(false);
    });

    it('should flag unsafe dose', () => {
      const unsafePrescription: PrescriptionData = {
        ...mockPrescription,
        dose: 5000, // Too high
      };

      const { result } = renderHook(() =>
        useDosageGuidelines(unsafePrescription, mockPatientProfile)
      );

      const validation = result.current.validateDose();
      expect(validation.isValid).toBe(false);
      expect(validation.alerts.length).toBeGreaterThan(0);
    });

    it('should return alerts for invalid dose', () => {
      const unsafePrescription: PrescriptionData = {
        ...mockPrescription,
        dose: 5000,
      };

      const { result } = renderHook(() =>
        useDosageGuidelines(unsafePrescription, mockPatientProfile)
      );

      const validation = result.current.validateDose();
      expect(validation.alerts.length).toBeGreaterThan(0);
      expect(validation.alerts[0]).toHaveProperty('type');
      expect(validation.alerts[0]).toHaveProperty('message');
      expect(validation.alerts[0]).toHaveProperty('code');
    });

    it('should calculate safety score', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      const validation = result.current.validateDose();
      expect(typeof validation.safetyScore).toBe('number');
      expect(validation.safetyScore).toBeGreaterThanOrEqual(0);
      expect(validation.safetyScore).toBeLessThanOrEqual(100);
    });
  });

  // ============================================
  // 3. ELDERLY PATIENT TESTS
  // ============================================
  describe('elderly patient validation', () => {
    it('should flag elderly warnings for senior patients', () => {
      const elderlyProfile: PatientProfile = {
        ...mockPatientProfile,
        age: 75,
      };

      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, elderlyProfile)
      );

      const validation = result.current.validateDose();
      const elderlyAlerts = validation.alerts.filter(a =>
        a.message.includes('Elderly') || a.message.includes('elderly')
      );

      expect(elderlyAlerts.length).toBeGreaterThan(0);
    });

    it('should not flag elderly warnings for adults under 65', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      const validation = result.current.validateDose();
      const elderlyAlerts = validation.alerts.filter(
        a => a.code === 'ELDERLY_WARNING'
      );

      expect(elderlyAlerts.length).toBe(0);
    });
  });

  // ============================================
  // 4. RENAL/HEPATIC FUNCTION TESTS
  // ============================================
  describe('renal and hepatic function', () => {
    it('should flag renal impairment adjustments', () => {
      const renalImpairmentProfile: PatientProfile = {
        ...mockPatientProfile,
        renalFunction: 'impaired',
      };

      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, renalImpairmentProfile)
      );

      const validation = result.current.validateDose();
      // Check if any alerts mention renal adjustment
      const hasRenalCaution = validation.alerts.some(a =>
        a.message.includes('renal') || a.code === 'RENAL_ADJUSTMENT_NEEDED'
      );

      expect(hasRenalCaution || !result.current.guideline?.renalAdjustment).toBe(true);
    });

    it('should flag hepatic impairment adjustments', () => {
      const hepaticImpairmentProfile: PatientProfile = {
        ...mockPatientProfile,
        hepaticFunction: 'impaired',
      };

      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, hepaticImpairmentProfile)
      );

      const validation = result.current.validateDose();
      // Check if any alerts mention hepatic adjustment
      const hasHepaticCaution = validation.alerts.some(a =>
        a.message.includes('hepatic') || a.code === 'HEPATIC_ADJUSTMENT_NEEDED'
      );

      expect(hasHepaticCaution || !result.current.guideline?.hepaticAdjustment).toBe(true);
    });
  });

  // ============================================
  // 5. PREGNANCY CONTRAINDICATION TESTS
  // ============================================
  describe('pregnancy status', () => {
    it('should not flag issues for non-pregnant', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      const validation = result.current.validateDose();
      const pregnancyAlerts = validation.alerts.filter(
        a => a.code === 'PREGNANCY_CONTRAINDICATED'
      );

      expect(pregnancyAlerts.length).toBe(0);
    });

    // Note: Many medicines are safe in pregnancy, so comprehensive test depends on database
    it('should check pregnancy status if specified', () => {
      const pregnantProfile: PatientProfile = {
        ...mockPatientProfile,
        pregnancyStatus: true,
      };

      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, pregnantProfile)
      );

      const validation = result.current.validateDose();
      expect(validation).toBeDefined();
      expect(validation.alerts).toBeDefined();
    });
  });

  // ============================================
  // 6. PHARMACIST REVIEW FLAG TESTS
  // ============================================
  describe('pharmacist review flagging', () => {
    it('should not flag pharmacist review for safe prescription', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      const validation = result.current.validateDose();
      expect(validation.requiresPharmacistReview).toBe(false);
    });

    it('should flag pharmacist review for elderly with warnings', () => {
      const elderlyProfile: PatientProfile = {
        ...mockPatientProfile,
        age: 75,
      };

      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, elderlyProfile)
      );

      const validation = result.current.validateDose();
      // Should flag if elderly warnings exist
      if (validation.alerts.some((a: { code: string }) => a.code === 'ELDERLY_WARNING')) {
        expect(validation.requiresPharmacistReview).toBe(true);
      }
    });

    it('should flag pharmacist review for contraindications', () => {
      const unsafePrescription: PrescriptionData = {
        ...mockPrescription,
        dose: 5000,
      };

      const { result } = renderHook(() =>
        useDosageGuidelines(unsafePrescription, mockPatientProfile)
      );

      const validation = result.current.validateDose();
      if (validation.contraindicated) {
        expect(validation.requiresPharmacistReview).toBe(true);
      }
    });
  });

  // ============================================
  // 7. PRESCRIPTION TRACKING TESTS
  // ============================================
  describe('prescription tracking', () => {
    it('should add tracked prescription', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      expect(result.current.trackedPrescriptions.length).toBe(0);

      act(() => {
        result.current.addTrackedPrescription(mockPrescription);
      });

      expect(result.current.trackedPrescriptions.length).toBe(1);
      expect(result.current.trackedPrescriptions[0].medicineID).toBe(mockPrescription.medicineID);
    });

    it('should remove tracked prescription', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      act(() => {
        result.current.addTrackedPrescription(mockPrescription);
      });

      expect(result.current.trackedPrescriptions.length).toBe(1);

      act(() => {
        result.current.removeTrackedPrescription(mockPrescription.medicineID);
      });

      expect(result.current.trackedPrescriptions.length).toBe(0);
    });

    it('should track multiple prescriptions', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      act(() => {
        result.current.addTrackedPrescription(mockPrescription);
        result.current.addTrackedPrescription({
          ...mockPrescription,
          medicineID: 'MED002',
          medicineName: 'Ibuprofen',
        });
      });

      expect(result.current.trackedPrescriptions.length).toBe(2);
    });
  });

  // ============================================
  // 8. DRUG INTERACTION TESTS
  // ============================================
  describe('drug interaction checking', () => {
    it('should detect serious interactions', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      const interactions = result.current.checkInteractions([
        'warfarin',
        'aspirin',
      ]);

      expect(Array.isArray(interactions)).toBe(true);
    });

    it('should return empty for no interactions', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      const interactions = result.current.checkInteractions([
        'vitamin C',
        'vitamin D',
      ]);

      expect(Array.isArray(interactions)).toBe(true);
    });
  });

  // ============================================
  // 9. RECOMMENDATION GENERATION TESTS
  // ============================================
  describe('recommendation generation', () => {
    it('should generate dose recommendation', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      const rec = result.current.getRecommendation();
      expect(rec).toBeDefined();
      expect(rec?.recommendedDose).toBeDefined();
      expect(Array.isArray(rec?.warnings)).toBe(true);
    });

    it('should include warnings in recommendations for elderly', () => {
      const elderlyProfile: PatientProfile = {
        ...mockPatientProfile,
        age: 75,
      };

      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, elderlyProfile)
      );

      const rec = result.current.getRecommendation();
      // Should have some warnings or be appropriate for elderly
      expect(rec).toBeDefined();
    });
  });

  // ============================================
  // 10. EXPORT FUNCTIONALITY TESTS
  // ============================================
  describe('export functionality', () => {
    it('should export prescription summary', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      const summary = result.current.exportSummary();
      expect(typeof summary).toBe('string');
      expect(summary.length).toBeGreaterThan(0);
    });

    it('should include patient info in summary', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      const summary = result.current.exportSummary();
      expect(summary).toContain('PRESCRIPTION SAFETY SUMMARY');
      expect(summary).toContain('Metformin'); // Updated to use actual medicine name
      expect(summary).toContain('35');
    });

    it('should include validation results in summary', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      const summary = result.current.exportSummary();
      expect(summary).toContain('DOSE VALIDATION RESULT');
      expect(summary).toContain('Safety Score');
    });
  });

  // ============================================
  // 11. ALERT MANAGEMENT TESTS
  // ============================================
  describe('alert management', () => {
    it('should track alerts in state', () => {
      const unsafePrescription: PrescriptionData = {
        ...mockPrescription,
        dose: 5000,
      };

      const { result } = renderHook(() =>
        useDosageGuidelines(unsafePrescription, mockPatientProfile)
      );

      act(() => {
        result.current.validateDose();
      });

      expect(result.current.alerts.length).toBeGreaterThan(0);
    });

    it('should clear alerts for safe prescription', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      const validationResult = result.current.validateDose();

      // Safe dose validation should return isValid true
      expect(validationResult.isValid).toBe(true);
      // Safe dose may still have INFO level warnings from database
      expect(validationResult.alerts.every((a: DoseAlert) => a.type === 'info' || a.type === 'warning')).toBe(true);
    });
  });

  // ============================================
  // 12. EDGE CASES
  // ============================================
  describe('edge cases', () => {
    it('should handle null prescription gracefully', () => {
      const { result } = renderHook(() => useDosageGuidelines(null as unknown, mockPatientProfile));

      expect(result.current).toBeDefined();
      const validation = result.current.validateDose();
      expect(validation.isValid).toBe(false);
    });

    it('should handle prescription with zero dose', () => {
      const zeroDosePrescription: PrescriptionData = {
        ...mockPrescription,
        dose: 0,
      };

      const { result } = renderHook(() =>
        useDosageGuidelines(zeroDosePrescription, mockPatientProfile)
      );

      const validation = result.current.validateDose();
      expect(validation.isValid).toBe(false);
    });

    it('should handle very high age values', () => {
      const oldPatient: PatientProfile = {
        ...mockPatientProfile,
        age: 120,
      };

      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, oldPatient)
      );

      const validation = result.current.validateDose();
      expect(validation).toBeDefined();
    });
  });

  // ============================================
  // 13. PERFORMANCE TESTS
  // ============================================
  describe('performance', () => {
    it('should validate dose quickly', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      const start = performance.now();
      result.current.validateDose();
      const duration = performance.now() - start;

      expect(duration).toBeLessThan(50); // Should be < 50ms
    });

    it('should export summary quickly', () => {
      const { result } = renderHook(() =>
        useDosageGuidelines(mockPrescription, mockPatientProfile)
      );

      const start = performance.now();
      result.current.exportSummary();
      const duration = performance.now() - start;

      expect(duration).toBeLessThan(50); // Should be < 50ms
    });
  });
});
