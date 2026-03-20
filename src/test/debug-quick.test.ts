// Simple verification script - mimics test logic
import { describe, it, expect } from 'vitest';
import {
  isDoseSafeForElderly,
  isDoseSafeForPediatric,
  isFrequencyRecommended,
  getRecommendedFrequency,
  getElderlyDoseRange,
  getPediatricDoseRange,
  getFrequencyOptions
} from '@/db/utils/dosageGuidelinesUtils';

const testMedicineID = 'med_metformin';

describe('Quick Debug Tests', () => {
  it('Debug: Check elderly range data', () => {
    const range = getElderlyDoseRange(testMedicineID);
    console.log('Elderly range:', range);
  });

  it('Test 1: should validate dose safe for elderly (1000mg)', () => {
    const result = isDoseSafeForElderly(testMedicineID, 1000);
    console.log('isDoseSafeForElderly(metformin, 1000):', result);
    console.log('Expected: true, Got:', result);
    expect(result).toBe(true);
  });

  it('Test 2: should flag unsafe dose for elderly (2500mg)', () => {
    const result = isDoseSafeForElderly(testMedicineID, 2500);
    console.log('isDoseSafeForElderly(metformin, 2500):', result);
    console.log('Expected: false, Got:', result);
    expect(result).toBe(false);
  });

  it('Debug: Check pediatric range data', () => {
    const range = getPediatricDoseRange(testMedicineID);
    console.log('Pediatric range:', range);
  });

  it('Test 3: should validate dose safe for pediatric (500mg, age 10)', () => {
    const result = isDoseSafeForPediatric(testMedicineID, 10, 500);
    console.log('isDoseSafeForPediatric(metformin, 10, 500):', result);
    console.log('Expected: true, Got:', result);
    expect(result).toBe(true);
  });

  it('Debug: Check frequency data', () => {
    const typical = getRecommendedFrequency(testMedicineID);
    const options = getFrequencyOptions(testMedicineID);
    console.log('Typical frequency:', typical);
    console.log('Frequency options:', options);
  });

  it('Test 4: should validate recommended frequency', () => {
    const typical = getRecommendedFrequency(testMedicineID);
    if (typical) {
      const result = isFrequencyRecommended(testMedicineID, typical);
      console.log(`isFrequencyRecommended(metformin, "${typical}"):`, result);
      console.log('Expected: true, Got:', result);
      expect(result).toBe(true);
    }
  });
});
