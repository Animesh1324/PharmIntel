import { readFileSync } from 'node:fs';

const dosageGuidelinesDB = JSON.parse(
  readFileSync('./src/db/data/dosageGuidelinesDB.json', 'utf-8')
);

console.log('=== DEBUGGING DATA ACCESS ===\n');

// Check if data loads
console.log('1. Database loaded:', !!dosageGuidelinesDB);
console.log('2. Guidelines array exists:', !!dosageGuidelinesDB.dosageGuidelines);
console.log('3. Number of guidelines:', dosageGuidelinesDB.dosageGuidelines?.length || 0);

// Find metformin
const metformin = dosageGuidelinesDB.dosageGuidelines.find(
  (d) => d.medicineID === 'med_metformin'
);

console.log('\n4. Metformin found:', !!metformin);

if (metformin) {
  console.log('\n=== METFORMIN DATA ===');
  console.log('Medicine ID:', metformin.medicineID);
  console.log('Medicine Name:', metformin.medicineName);
  console.log('\nElderly Range:');
  console.log('  Min:', metformin.elderlyRange?.min);
  console.log('  Max:', metformin.elderlyRange?.max);
  console.log('  Typical:', metformin.elderlyRange?.typical);
  console.log('\nChild Range:');
  console.log('  Min:', metformin.childRange?.min);
  console.log('  Max:', metformin.childRange?.max);
  console.log('  Typical:', metformin.childRange?.typical);
  
  // Test the logic manually
  console.log('\n=== MANUAL LOGIC TESTS ===');
  
  const elderlyRange = metformin.elderlyRange;
  const proposedDose1 = 1000;
  const result1 = elderlyRange && proposedDose1 >= elderlyRange.min && proposedDose1 <= elderlyRange.max;
  console.log(`\n1. Is 1000mg safe for elderly?`);
  console.log(`   Range: ${elderlyRange.min}-${elderlyRange.max}mg`);
  console.log(`   Check: ${proposedDose1} >= ${elderlyRange.min} && ${proposedDose1} <= ${elderlyRange.max}`);
  console.log(`   Result: ${result1}`);
  console.log(`   Expected: true`);
  console.log(`   Status: ${result1 === true ? '✓ PASS' : '✗ FAIL'}`);
  
  const proposedDose2 = 2500;
  const result2 = elderlyRange && proposedDose2 >= elderlyRange.min && proposedDose2 <= elderlyRange.max;
  console.log(`\n2. Is 2500mg safe for elderly?`);
  console.log(`   Range: ${elderlyRange.min}-${elderlyRange.max}mg`);
  console.log(`   Check: ${proposedDose2} >= ${elderlyRange.min} && ${proposedDose2} <= ${elderlyRange.max}`);
  console.log(`   Result: ${result2}`);
  console.log(`   Expected: false`);
  console.log(`   Status: ${result2 === false ? '✓ PASS' : '✗ FAIL'}`);
  
  const childRange = metformin.childRange;
  const age = 10;
  const proposedDose3 = 500;
  const result3 = age < 18 && childRange && proposedDose3 >= childRange.min && proposedDose3 <= childRange.max;
  console.log(`\n3. Is 500mg safe for 10-year-old?`);
  console.log(`   Range: ${childRange.min}-${childRange.max}mg`);
  console.log(`   Check: ${proposedDose3} >= ${childRange.min} && ${proposedDose3} <= ${childRange.max}`);
  console.log(`   Result: ${result3}`);
  console.log(`   Expected: true`);
  console.log(`   Status: ${result3 === true ? '✓ PASS' : '✗ FAIL'}`);
  
  console.log('\n=== FREQUENCY DATA ===');
  console.log('Typical:', metformin.frequency?.typical);
  console.log('Options:', metformin.frequency?.options);
  
  if (metformin.frequency) {
    const typical = metformin.frequency.typical;
    const options = metformin.frequency.options;
    const isInOptions = options.some(opt => opt.toLowerCase() === typical.toLowerCase());
    console.log(`\nIs "${typical}" in options?`, isInOptions);
    console.log('Checking each option:');
    options.forEach(opt => {
      console.log(`  "${opt}" === "${typical}"?`, opt.toLowerCase() === typical.toLowerCase());
    });
  }
}
