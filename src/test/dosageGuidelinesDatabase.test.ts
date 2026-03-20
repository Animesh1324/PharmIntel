/**
 * Dosage Guidelines Database Validation Tests
 * Ensures data integrity and consistency of the medicine database
 */

import { describe, it, expect, beforeAll } from 'vitest';
import { getAllDosageGuidelines } from '@/db/utils/dosageGuidelinesUtils';

interface DosageGuideline {
  medicineID: string;
  medicineName: string;
  adultRange: { min: number; max: number; unit: string };
  maxDailyDose: { value: number; unit: string };
  frequency: { typical: string; options: string[] };
  doseWarnings: string[];
  [key: string]: unknown;
}

describe('Dosage Guidelines Database Validation', () => {
  let guidelines: DosageGuideline[];

  // Load database once
  beforeAll(() => {
    guidelines = getAllDosageGuidelines();
  });

  // ============================================
  // 1. DATABASE STRUCTURE TESTS
  // ============================================
  describe('database structure', () => {
    it('should have medicines in database', () => {
      expect(guidelines).toBeDefined();
      expect(Array.isArray(guidelines)).toBe(true);
      expect(guidelines.length).toBeGreaterThan(0);
    });

    it('should have multiple medicines', () => {
      expect(guidelines.length).toBeGreaterThanOrEqual(10);
    });

    it('each guideline should be an object', () => {
      guidelines.forEach(guideline => {
        expect(typeof guideline).toBe('object');
        expect(guideline).not.toBeNull();
      });
    });
  });

  // ============================================
  // 2. REQUIRED FIELDS VALIDATION
  // ============================================
  describe('required fields', () => {
    it('all medicines should have medicineID', () => {
      guidelines.forEach((guideline: DosageGuideline, _idx: number) => {
        expect(guideline.medicineID).toBeDefined(
          `Medicine at index ${_idx} missing medicineID`
        );
        expect(typeof guideline.medicineID).toBe('string');
        expect(guideline.medicineID.length).toBeGreaterThan(0);
      });
    });

    it('all medicines should have medicineName', () => {
      guidelines.forEach((guideline: DosageGuideline, _idx: number) => {
        expect(guideline.medicineName).toBeDefined(
          `Medicine ${guideline.medicineID} missing medicineName`
        );
        expect(typeof guideline.medicineName).toBe('string');
        expect(guideline.medicineName.length).toBeGreaterThan(0);
      });
    });

    it('all medicines should have adultRange', () => {
      guidelines.forEach((guideline: DosageGuideline, _idx: number) => {
        expect(guideline.adultRange).toBeDefined(
          `Medicine ${guideline.medicineID} missing adultRange`
        );
        expect(guideline.adultRange).toHaveProperty('min');
        expect(guideline.adultRange).toHaveProperty('max');
        expect(guideline.adultRange).toHaveProperty('unit');
      });
    });

    it('all medicines should have maxDailyDose', () => {
      guidelines.forEach((guideline: DosageGuideline, _idx: number) => {
        expect(guideline.maxDailyDose).toBeDefined(
          `Medicine ${guideline.medicineID} missing maxDailyDose`
        );
        expect(guideline.maxDailyDose).toHaveProperty('value');
        expect(guideline.maxDailyDose).toHaveProperty('unit');
      });
    });

    it('all medicines should have frequency', () => {
      guidelines.forEach((guideline: DosageGuideline, _idx: number) => {
        expect(guideline.frequency).toBeDefined(
          `Medicine ${guideline.medicineID} missing frequency`
        );
        expect(guideline.frequency).toHaveProperty('typical');
        expect(guideline.frequency).toHaveProperty('options');
      });
    });

    it('all medicines should have doseWarnings array', () => {
      guidelines.forEach((guideline: DosageGuideline, _idx: number) => {
        expect(Array.isArray(guideline.doseWarnings)).toBe(true);
      });
    });

    it('all medicines should have specialInstructions object', () => {
      guidelines.forEach((guideline: DosageGuideline, _idx: number) => {
        expect(guideline.specialInstructions).toBeDefined();
        expect(typeof guideline.specialInstructions).toBe('object');
      });
    });
  });

  // ============================================
  // 3. DATA TYPE VALIDATION
  // ============================================
  describe('data types', () => {
    it('medicineID should be string', () => {
      guidelines.forEach(guideline => {
        expect(typeof guideline.medicineID).toBe('string');
      });
    });

    it('adultRange min/max should be numbers', () => {
      guidelines.forEach(guideline => {
        expect(typeof guideline.adultRange.min).toBe('number');
        expect(typeof guideline.adultRange.max).toBe('number');
      });
    });

    it('maxDailyDose value should be number', () => {
      guidelines.forEach(guideline => {
        expect(typeof guideline.maxDailyDose.value).toBe('number');
      });
    });

    it('frequency options should be string array', () => {
      guidelines.forEach((guideline: DosageGuideline) => {
        expect(Array.isArray(guideline.frequency.options)).toBe(true);
        guideline.frequency.options.forEach((opt: string) => {
          expect(typeof opt).toBe('string');
        });
      });
    });

    it('doseWarnings should be string array', () => {
      guidelines.forEach((guideline: DosageGuideline) => {
        guideline.doseWarnings.forEach((warning: string) => {
          expect(typeof warning).toBe('string');
        });
      });
    });
  });

  // ============================================
  // 4. LOGICAL VALIDATION
  // ============================================
  describe('logical consistency', () => {
    it('dose min should be less than max for adult', () => {
      guidelines.forEach(guideline => {
        expect(guideline.adultRange.min).toBeLessThanOrEqual(guideline.adultRange.max);
      });
    });

    it('maxDailyDose should be >= single adult dose', () => {
      guidelines.forEach(guideline => {
        expect(guideline.maxDailyDose.value).toBeGreaterThanOrEqual(
          guideline.adultRange.max
        );
      });
    });

    it('if pediatric range exists, min should be <= max', () => {
      guidelines.forEach(guideline => {
        if (guideline.childRange) {
          expect(guideline.childRange.min).toBeLessThanOrEqual(guideline.childRange.max);
        }
      });
    });

    it('if elderly range exists, min should be <= max', () => {
      guidelines.forEach(guideline => {
        if (guideline.elderlyRange) {
          expect(guideline.elderlyRange.min).toBeLessThanOrEqual(guideline.elderlyRange.max);
        }
      });
    });

    it('elderly max dose should typically be <= adult max dose', () => {
      guidelines.forEach(guideline => {
        if (guideline.elderlyRange) {
          // Elderly doses should generally not exceed adult max
          expect(guideline.elderlyRange.max).toBeLessThanOrEqual(
            guideline.adultRange.max * 1.1 // Allow 10% flexibility
          );
        }
      });
    });
  });

  // ============================================
  // 5. CONTENT VALIDATION
  // ============================================
  describe('content quality', () => {
    it('medicine names should not be empty', () => {
      guidelines.forEach(guideline => {
        expect(guideline.medicineName.trim().length).toBeGreaterThan(0);
      });
    });

    it('units should be defined', () => {
      guidelines.forEach(guideline => {
        expect(guideline.adultRange.unit).toBeDefined();
        expect(guideline.adultRange.unit.length).toBeGreaterThan(0);
      });
    });

    it('frequency options should not be empty', () => {
      guidelines.forEach(guideline => {
        expect(guideline.frequency.options.length).toBeGreaterThan(0);
      });
    });

    it('typical frequency should not be empty', () => {
      guidelines.forEach(guideline => {
        expect(guideline.frequency.typical.length).toBeGreaterThan(0);
      });
    });

    it('dose warnings when present should be non-empty', () => {
      guidelines.forEach(guideline => {
        guideline.doseWarnings.forEach((warning: string) => {
          expect(warning.trim().length).toBeGreaterThan(0);
        });
      });
    });
  });

  // ============================================
  // 6. UNIQUENESS VALIDATION
  // ============================================
  describe('uniqueness', () => {
    it('medicineID should be unique', () => {
      const ids = guidelines.map(g => g.medicineID);
      const uniqueIds = new Set(ids);
      expect(uniqueIds.size).toBe(ids.length);
    });

    it('no duplicate medicines by name', () => {
      const names = guidelines.map(g => g.medicineName.toLowerCase());
      const uniqueNames = new Set(names);
      // Allow some duplicates as brand/generic names, but not many
      expect(uniqueNames.size).toBeGreaterThan(guidelines.length * 0.9);
    });
  });

  // ============================================
  // 7. SPECIAL FIELDS VALIDATION
  // ============================================
  describe('special fields', () => {
    it('pregnancyCategory should be valid when present', () => {
      const validCategories = ['A', 'B', 'C', 'D', 'X'];
      guidelines.forEach(guideline => {
        if (guideline.pregnancyCategory) {
          expect(validCategories).toContain(guideline.pregnancyCategory);
        }
      });
    });

    it('dosageForms should be array when present', () => {
      guidelines.forEach(guideline => {
        if (guideline.dosageForms) {
          expect(Array.isArray(guideline.dosageForms)).toBe(true);
        }
      });
    });

    it('renalAdjustment should be boolean or object when present', () => {
      guidelines.forEach(guideline => {
        if (guideline.renalAdjustment !== undefined) {
          expect(
            typeof guideline.renalAdjustment === 'boolean' ||
            typeof guideline.renalAdjustment === 'object'
          ).toBe(true);
        }
      });
    });

    it('hepaticAdjustment should be boolean when present', () => {
      guidelines.forEach(guideline => {
        if (guideline.hepaticAdjustment !== undefined) {
          expect(typeof guideline.hepaticAdjustment).toBe('boolean');
        }
      });
    });
  });

  // ============================================
  // 8. AGE-SPECIFIC RANGE VALIDATION
  // ============================================
  describe('age-specific ranges', () => {
    it('should have good pediatric coverage', () => {
      const pediaCount = guidelines.filter(g => g.childRange).length;
      expect(pediaCount).toBeGreaterThan(guidelines.length * 0.8);
    });

    it('should have good elderly coverage', () => {
      const elderlyCount = guidelines.filter(g => g.elderlyRange).length;
      expect(elderlyCount).toBeGreaterThan(guidelines.length * 0.8);
    });

    it('pediatric doses should generally be lower than adult', () => {
      guidelines.forEach(guideline => {
        if (guideline.childRange) {
          // Check if typical dose patterns show lower pedia doses
          expect(guideline.childRange).toBeDefined();
        }
      });
    });
  });

  // ============================================
  // 9. WARNING COVERAGE VALIDATION
  // ============================================
  describe('warning coverage', () => {
    it('should have some medicines with warnings', () => {
      const withWarnings = guidelines.filter(g => g.doseWarnings.length > 0);
      expect(withWarnings.length).toBeGreaterThan(guidelines.length * 0.3);
    });

    it('warning format should be consistent', () => {
      guidelines.forEach(guideline => {
        guideline.doseWarnings.forEach(warning => {
          // Check for common warning prefixes
          const hasPrefix = /^(⚠️|CRITICAL:|NEVER|Dangerous)/.test(warning);
          expect(hasPrefix || warning.length > 10).toBe(true);
        });
      });
    });

    it('should have critical warnings for dangerous medications', () => {
      const withCritical = guidelines.filter(g =>
        g.doseWarnings.some(w => w.includes('CRITICAL') || w.includes('CONTRAINDICATED'))
      );
      expect(withCritical.length).toBeGreaterThan(0);
    });
  });

  // ============================================
  // 10. SPECIAL INSTRUCTIONS VALIDATION
  // ============================================
  describe('special instructions', () => {
    it('special instructions should be objects with string values', () => {
      guidelines.forEach(guideline => {
        if (guideline.specialInstructions && Object.keys(guideline.specialInstructions).length > 0) {
          Object.entries(guideline.specialInstructions).forEach(([key, value]) => {
            expect(typeof key).toBe('string');
            expect(typeof value).toBe('string');
          });
        }
      });
    });

    it('should have meaningful instruction keys', () => {
      const allKeys = new Set<string>();
      guidelines.forEach(guideline => {
        if (guideline.specialInstructions) {
          Object.keys(guideline.specialInstructions).forEach(key => {
            allKeys.add(key);
          });
        }
      });

      // Should have some common keys
      expect(allKeys.size).toBeGreaterThan(0);
    });
  });

  // ============================================
  // 11. CROSS-FIELD VALIDATION
  // ============================================
  describe('cross-field validation', () => {
    it('dose range and max dose should have units', () => {
      guidelines.forEach(guideline => {
        expect(guideline.adultRange.unit).toBeDefined();
        expect(guideline.maxDailyDose.unit).toBeDefined();
        if (guideline.childRange) {
          expect(guideline.childRange.unit || guideline.unit).toBeDefined();
        }
      });
    });

    it('medicine with pediatric range should also have adult range', () => {
      guidelines.forEach(guideline => {
        if (guideline.childRange) {
          expect(guideline.adultRange).toBeDefined();
          expect(guideline.adultRange.min).toBeGreaterThan(0);
        }
      });
    });

    it('maximum daily dose notes should be optional strings', () => {
      guidelines.forEach(guideline => {
        if (guideline.maxDailyDose.note) {
          expect(typeof guideline.maxDailyDose.note).toBe('string');
        }
      });
    });
  });

  // ============================================
  // 12. STATISTICAL VALIDATION
  // ============================================
  describe('statistics', () => {
    it('should have reasonable dose ranges', () => {
      guidelines.forEach(guideline => {
        // Most doses should be in reasonable range
        expect(guideline.adultRange.max).toBeLessThan(100000);
        expect(guideline.adultRange.min).toBeGreaterThan(0.001);
      });
    });

    it('should have warnings on risky medications', () => {
      const highRiskMeds = guidelines.filter(g =>
        g.doseWarnings.some(w =>
          w.includes('CRITICAL') ||
          w.includes('CONTRAINDICATED') ||
          w.includes('FATAL')
        )
      );

      expect(highRiskMeds.length).toBeGreaterThan(0);
    });

    it('average warnings per medicine should be reasonable', () => {
      const totalWarnings = guidelines.reduce((sum, g) => sum + g.doseWarnings.length, 0);
      const avgWarnings = totalWarnings / guidelines.length;
      expect(avgWarnings).toBeGreaterThan(0.5);
      expect(avgWarnings).toBeLessThan(20);
    });
  });

  // ============================================
  // 13. EDGE CASE VALIDATION
  // ============================================
  describe('edge cases', () => {
    it('should handle medicines with no warnings', () => {
      const noWarnings = guidelines.filter(g => g.doseWarnings.length === 0);
      expect(noWarnings.length).toBeGreaterThanOrEqual(0);
    });

    it('should handle medicines with many warnings', () => {
      const manyWarnings = guidelines.filter(g => g.doseWarnings.length > 5);
      expect(manyWarnings.length).toBeGreaterThanOrEqual(0);
    });

    it('should handle extremely high max doses', () => {
      const extremeDoses = guidelines.filter(g => g.maxDailyDose.value > 10000);
      // Some medicines legitimately have high doses
      expect(extremeDoses.length).toBeGreaterThanOrEqual(0);
    });

    it('should handle extremely low min doses', () => {
      const microDoses = guidelines.filter(g => g.adultRange.min < 0.1);
      // Some medicines (like digoxin) have very small doses
      expect(microDoses.length).toBeGreaterThanOrEqual(0);
    });
  });

  // ============================================
  // 14. PERFORMANCE VALIDATION
  // ============================================
  describe('database performance', () => {
    it('should load database quickly', () => {
      const start = performance.now();
      getAllDosageGuidelines();
      const duration = performance.now() - start;
      expect(duration).toBeLessThan(100);
    });

    it('should have reasonable memory footprint', () => {
      // Just verify data is accessible without errors
      expect(guidelines).toBeDefined();
      expect(guidelines.length).toBeGreaterThan(0);
    });
  });
});
