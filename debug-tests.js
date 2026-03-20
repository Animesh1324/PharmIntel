// Debug script to test the failing functions
import {
  getDosageGuidelinesForMedicine,
  getElderlyDoseRange,
  getPediatricDoseRange,
  isDoseSafeForElderly,
  isDoseSafeForPediatric,
  getRecommendedFrequency,
  getFrequencyOptions,
  isFrequencyRecommended
} from './src/db/utils/dosageGuidelinesUtils.ts';

const testMedicineID = 'med_metformin';

console.log('=== DEBUGGING DOSAGE TESTS ===\n');

// Test 1: Get the guideline
const guideline = getDosageGuidelinesForMedicine(testMedicineID);
console.log('1. Guideline found:', guideline ? 'YES' : 'NO');
if (guideline) {
  console.log('   Medicine Name:', guideline.medicineName);
  console.log('   Elderly Range:', guideline.elderlyRange);
  console.log('   Child Range:', guideline.childRange);
}

// Test 2: Get elderly range
const elderlyRange = getElderlyDoseRange(testMedicineID);
console.log('\n2. Elderly Range:', elderlyRange);

// Test 3: Test isDoseSafeForElderly with 1000mg (should be TRUE)
const test3 = isDoseSafeForElderly(testMedicineID, 1000);
console.log('\n3. isDoseSafeForElderly(med_metformin, 1000):');
console.log('   Result:', test3);
console.log('   Expected: true');
console.log('   Status:', test3 === true ? '✓ PASS' : '✗ FAIL');

// Test 4: Test isDoseSafeForElderly with 2500mg (should be FALSE)
const test4 = isDoseSafeForElderly(testMedicineID, 2500);
console.log('\n4. isDoseSafeForElderly(med_metformin, 2500):');
console.log('   Result:', test4);
console.log('   Expected: false');
console.log('   Status:', test4 === false ? '✓ PASS' : '✗ FAIL');

// Test 5: Get pediatric range
const pediatricRange = getPediatricDoseRange(testMedicineID);
console.log('\n5. Pediatric Range:', pediatricRange);

// Test 6: Test isDoseSafeForPediatric with age 10, dose 500mg (should be TRUE)
const test6 = isDoseSafeForPediatric(testMedicineID, 10, 500);
console.log('\n6. isDoseSafeForPediatric(med_metformin, 10, 500):');
console.log('   Result:', test6);
console.log('   Expected: true');
console.log('   Status:', test6 === true ? '✓ PASS' : '✗ FAIL');

// Test 7: Frequency tests
const recommendedFreq = getRecommendedFrequency(testMedicineID);
console.log('\n7. Recommended Frequency:', recommendedFreq);

const freqOptions = getFrequencyOptions(testMedicineID);
console.log('\n8. Frequency Options:', freqOptions);

if (recommendedFreq) {
  const test9 = isFrequencyRecommended(testMedicineID, recommendedFreq);
  console.log('\n9. isFrequencyRecommended(med_metformin, "' + recommendedFreq + '"):');
  console.log('   Result:', test9);
  console.log('   Expected: true');
  console.log('   Status:', test9 === true ? '✓ PASS' : '✗ FAIL');
}
