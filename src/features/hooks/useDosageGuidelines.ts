/**
 * useDosageGuidelines Hook
 * Integrates dosage guidelines with user data and prescription tracking
 */

import { useState, useCallback, useMemo } from 'react';
import {
  getDosageGuidelinesForMedicine,
  validateDoseForAge,
  getDoseWarnings,
  getElderlyWarnings,
  generateDoseRecommendation,
  getDoseRangeForAgeGroup,
} from '@/db/utils/dosageGuidelinesUtils';

export interface PrescriptionData {
  medicineID: string;
  medicineName: string;
  dose: number;
  frequency: string;
  durationDays: number;
  unit: string;
  prescribedBy?: string;
  prescribedDate?: string;
}

export interface PatientProfile {
  age: number;
  weight?: number;
  gender?: string;
  renalFunction?: string;
  hepaticFunction?: string;
  pregnancyStatus?: boolean;
  otherConditions?: string[];
}

export interface DoseAlert {
  type: 'info' | 'warning' | 'danger' | 'critical';
  message: string;
  code: string;
}

export interface DosageCheckResult {
  isValid: boolean;
  alerts: DoseAlert[];
  recommendations: string[];
  safetyScore: number; // 0-100
  contraindicated: boolean;
  requiresPharmacistReview: boolean;
}

export function useDosageGuidelines(prescription?: PrescriptionData, patient?: PatientProfile) {
  const [trackedPrescriptions, setTrackedPrescriptions] = useState<PrescriptionData[]>([]);
  const [alerts, setAlerts] = useState<DoseAlert[]>([]);

  // Get guidelines data
  const guideline = useMemo(() => {
    if (!prescription) return null;
    return getDosageGuidelinesForMedicine(prescription.medicineID);
  }, [prescription]);

  // Get appropriate dose range
  const doseRange = useMemo(() => {
    if (!prescription || !patient) return null;
    return getDoseRangeForAgeGroup(prescription.medicineID, patient.age);
  }, [prescription, patient]);

  // Comprehensive dose validation
  const validateDose = useCallback((): DosageCheckResult => {
    if (!prescription || !patient || !guideline) {
      return {
        isValid: false,
        alerts: [{ type: 'danger', message: 'Missing prescription or patient data', code: 'MISSING_DATA' }],
        recommendations: [],
        safetyScore: 0,
        contraindicated: false,
        requiresPharmacistReview: true,
      };
    }

    const result: DosageCheckResult = {
      isValid: true,
      alerts: [],
      recommendations: [],
      safetyScore: 100,
      contraindicated: false,
      requiresPharmacistReview: false,
    };

    // 1. Age-based validation
    const ageValidation = validateDoseForAge(
      prescription.medicineID,
      patient.age,
      prescription.dose
    );

    if (!ageValidation.valid) {
      result.isValid = false;
      result.safetyScore -= 30;
      ageValidation.warnings.forEach(warning => {
        result.alerts.push({
          type: 'danger',
          message: warning,
          code: 'DOSE_OUT_OF_RANGE',
        });
      });
    }

    // 2. Check elderly warnings
    if (patient.age >= 65) {
      const elderlyWarnings = getElderlyWarnings(prescription.medicineID);
      if (elderlyWarnings.length > 0) {
        result.safetyScore -= 15;
        elderlyWarnings.forEach(warning => {
          result.alerts.push({
            type: 'warning',
            message: warning,
            code: 'ELDERLY_WARNING',
          });
        });
        result.requiresPharmacistReview = true;
      }
    }

    // 3. Check for pediatric contraindication
    if (patient.age < 18 && !guideline.childRange) {
      result.contraindicated = true;
      result.isValid = false;
      result.safetyScore = 0;
      result.alerts.push({
        type: 'critical',
        message: `${prescription.medicineName} is NOT approved for pediatric use`,
        code: 'PEDIATRIC_CONTRAINDICATED',
      });
      result.requiresPharmacistReview = true;
    }

    // 4. Check renal function caution
    if (patient.renalFunction === 'impaired' && guideline['renalAdjustment']) {
      result.safetyScore -= 10;
      result.alerts.push({
        type: 'warning',
        message: 'Requires dose adjustment due to renal impairment',
        code: 'RENAL_ADJUSTMENT_NEEDED',
      });
      result.requiresPharmacistReview = true;
    }

    // 5. Check hepatic function caution
    if (patient.hepaticFunction === 'impaired' && guideline['hepaticAdjustment']) {
      result.safetyScore -= 10;
      result.alerts.push({
        type: 'warning',
        message: 'Requires dose adjustment due to hepatic impairment',
        code: 'HEPATIC_ADJUSTMENT_NEEDED',
      });
      result.requiresPharmacistReview = true;
    }

    // 6. Check pregnancy contraindication
    if (patient.pregnancyStatus && guideline['pregnancyCategory'] === 'X') {
      result.contraindicated = true;
      result.isValid = false;
      result.safetyScore = 0;
      result.alerts.push({
        type: 'critical',
        message: `${prescription.medicineName} is CONTRAINDICATED in pregnancy (Category X)`,
        code: 'PREGNANCY_CONTRAINDICATED',
      });
      result.requiresPharmacistReview = true;
    }

    // 7. Get general dose warnings
    const doseWarnings = getDoseWarnings(prescription.medicineID);
    if (doseWarnings.length > 0) {
      result.safetyScore -= 5;
      doseWarnings.slice(0, 2).forEach(warning => {
        result.alerts.push({
          type: 'info',
          message: warning,
          code: 'GENERAL_DOSE_WARNING',
        });
      });
    }

    // 8. Generate recommendations
    if (doseRange) {
      if (prescription.dose < doseRange.min) {
        result.recommendations.push(`Consider increasing dose towards minimum of ${doseRange.min}mg`);
      }
      if (prescription.dose > doseRange.max * 0.8) {
        result.recommendations.push(`Monitor patient closely at higher end of dose range`);
      }
    }

    // 9. Calculate safety score based on alerts
    const criticalAlerts = result.alerts.filter(a => a.type === 'critical').length;
    // dangerAlerts and warningAlerts calculated but not currently used in logic
    // May be needed for future enhancements
    void result.alerts.filter(a => a.type === 'danger').length;
    void result.alerts.filter(a => a.type === 'warning').length;

    if (criticalAlerts > 0) result.safetyScore = Math.max(0, result.safetyScore - 50);
    result.safetyScore = Math.max(0, Math.min(100, result.safetyScore));

    setAlerts(result.alerts);

    return result;
  }, [prescription, patient, guideline, doseRange]);

  // Track prescription
  const addTrackedPrescription = useCallback((rx: PrescriptionData) => {
    setTrackedPrescriptions(prev => [...prev, rx]);
  }, []);

  // Remove tracked prescription
  const removeTrackedPrescription = useCallback((medicineID: string) => {
    setTrackedPrescriptions(prev =>
      prev.filter(rx => rx.medicineID !== medicineID)
    );
  }, []);

  // Check drug-drug interactions (basic)
  const checkInteractions = useCallback((medicines: string[]): DoseAlert[] => {
    const interactionAlerts: DoseAlert[] = [];

    // Simple check for common serious interactions
    const seriousInteractions: Record<string, string[]> = {
       'warfarin': ['aspirin', 'ibuprofen', 'naproxen'],
      'metformin': ['contrast dye', 'alcohol'],
      'ACE inhibitors': ['potassium supplements', 'NSAIDs'],
    };

    medicines.forEach(med1 => {
      medicines.forEach(med2 => {
        if (med1 !== med2) {
          Object.entries(seriousInteractions).forEach(([key, values]) => {
            if (values.some(v => med1.includes(v) && med2.includes(key))) {
              interactionAlerts.push({
                type: 'danger',
                message: `Serious interaction: ${med1} + ${med2}`,
                code: 'DRUG_INTERACTION',
              });
            }
          });
        }
      });
    });

    return interactionAlerts;
  }, []);

  // Get recommendation for patient profile
  const getRecommendation = useCallback(() => {
    if (!prescription || !patient) return null;
    return generateDoseRecommendation(prescription.medicineID, {
      age: patient.age,
      weight: patient.weight,
      renalFunction: patient.renalFunction,
      hepaticFunction: patient.hepaticFunction,
    });
  }, [prescription, patient]);

  // Export prescription summary
  const exportSummary = useCallback((): string => {
    if (!prescription || !patient) return '';

    const validation = validateDose();
    void getRecommendation();

    const summary = `
PRESCRIPTION SAFETY SUMMARY
================================

Medication: ${prescription.medicineName}
Dose: ${prescription.dose} ${prescription.unit}
Frequency: ${prescription.frequency}
Duration: ${prescription.durationDays} days

PATIENT PROFILE
Age: ${patient.age} years
Weight: ${patient.weight ? patient.weight + ' kg' : 'Not specified'}
Gender: ${patient.gender || 'Not specified'}
Renal Function: ${patient.renalFunction || 'Normal'}
Hepatic Function: ${patient.hepaticFunction || 'Normal'}

DOSE VALIDATION RESULT
Validation Status: ${validation.isValid ? 'PASS' : 'FAIL'}
Safety Score: ${validation.safetyScore}/100
Requires Pharmacist Review: ${validation.requiresPharmacistReview ? 'YES' : 'NO'}

ALERTS (${validation.alerts.length})
${validation.alerts.map(a => `[${a.type.toUpperCase()}] ${a.message}`).join('\n')}

RECOMMENDATIONS
${validation.recommendations.length > 0 
  ? validation.recommendations.map(r => `• ${r}`).join('\n')
  : 'No additional recommendations'}

Generated: ${new Date().toLocaleString()}
    `;

    return summary.trim();
  }, [prescription, patient, validateDose, getRecommendation]);

  return {
    guideline,
    doseRange,
    alerts,
    trackedPrescriptions,
    validateDose,
    addTrackedPrescription,
    removeTrackedPrescription,
    checkInteractions,
    getRecommendation,
    exportSummary,
  };
}

export default useDosageGuidelines;
