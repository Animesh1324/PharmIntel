# Lab Monitoring Database - Complete Guide

**Purpose:** Ensure the AI can make evidence-based recommendations for lab monitoring without guessing.

---

## 📊 Database Structure

The `labMonitoringDB.json` contains 12 critical medicines requiring regular lab monitoring:

| Medicine | Key Tests | Frequency | Critical Risk |
|----------|-----------|-----------|---|
| **Metformin** | HbA1c, Renal Panel | Quarterly | Lactic acidosis, renal failure |
| **Statins** | LFT, Lipid Panel, CK | 12-weekly | Hepatotoxicity, myopathy |
| **Warfarin** | INR, PT, CBC | Weekly→monthly | Bleeding/clotting |
| **Pantoprazole** | Magnesium, B12, Calcium | Annually | Hypomagnesemia, B12 deficiency |
| **ACE Inhibitors** | Renal, K+, LFT | 1-2 weekly→monthly | Acute kidney injury, hyperkalemia |
| **Digoxin** | Digoxin level, K+, ECG | Weekly→2-4 weekly | Cardiac toxicity |
| **Lithium** | Lithium level, Renal, Thyroid | Weekly→quarterly | Kidney damage, hypothyroidism |
| **NSAIDs** | Renal, LFT, CBC | Baseline→annually | GI bleeding, renal impairment |
| **Methotrexate** | CBC, LFT, Renal | Weekly→monthly | Bone marrow suppression |
| **Aminoglycosides** | Drug levels, Renal, Audiometry | 1-3x weekly | Nephrotoxicity, ototoxicity |
| **Thiazide Diuretics** | Electrolytes, Glucose, Uric Acid | 2-4 weeks→annually | Hypokalemia, hyperglycemia |
| **Antiepileptics** | Drug levels, CBC, LFT | Baseline→3-6 months | Stevens-Johnson syndrome, aplasia |

---

## 🎯 How to Use in Code

### 1. Get Lab Monitoring for a Medicine

```typescript
import { getDatabaseService } from '@/db';

const db = getDatabaseService();

// Get monitoring requirements
const monitoring = db.labMonitoring.getForMedicine('med_warfarin');

// Output:
// {
//   medicineID: 'med_warfarin',
//   medicineName: 'Warfarin',
//   requiredTests: [
//     { testName: 'INR', testCode: 'INR', normalRange: '2.0-3.0', reason: '...' },
//     { testName: 'PT', testCode: 'PT', normalRange: '11-13.5 seconds', reason: '...' },
//   ],
//   frequency: 'weekly',
//   frequencyDescription: 'Weekly x 2-4 weeks, then INR checks at 2-4 week intervals...',
//   clinicalReason: 'Warfarin has narrow therapeutic index; requires...',
//   dangerSigns: ['Unusual bleeding/bruising', 'Blood in urine or stool', ...]
// }
```

### 2. Get Required Tests Only

```typescript
// Get test names
const tests = db.labMonitoring.getRequiredTestNames('med_metformin');
// ['HbA1c', 'Renal Function (Creatinine, eGFR, BUN)', 'Fasting Blood Glucose']

// Get test frequency
const frequency = db.labMonitoring.getFrequency('med_metformin');
// 'Every 3 months or as per diabetes protocol'

// Get danger signs
const signs = db.labMonitoring.getDangerSigns('med_warfarin');
// ['Unusual bleeding/bruising', 'Blood in urine or stool', 'Severe headache', ...]

// Format as alert
const alert = db.labMonitoring.formatDangerAlert('med_metformin');
// ⚠️ DANGER SIGNS - Seek immediate care if experiencing:
//   • Severe fatigue
//   • Shortness of breath
//   • Muscle pain (lactic acidosis)
```

### 3. Check Baseline Testing Requirements

```typescript
// Does this medicine need baseline labs?
if (db.labMonitoring.requiresBaseline('med_statins')) {
  const baselineTests = db.labMonitoring.getBaseline('med_statins');
  // ['Complete LFT', 'Lipid panel', 'Baseline CK', 'Renal function']
  
  console.log('Order baseline labs before patient starts statin');
}
```

### 4. Assess Patient Risk

```typescript
const patientProfile = {
  age: 72,
  gender: 'female',
  chronicConditions: ['renal disease'],
  renalFunction: 'impaired'
};

// Is this patient high-risk?
const isHighRisk = db.labMonitoring.isHighRisk(
  'med_statins',
  patientProfile
);

if (isHighRisk) {
  // Get specific risk factors
  const riskFactors = db.labMonitoring.getHighRiskFactors(
    'med_statins',
    patientProfile
  );
  // ['Age 72 (> 70)', 'Female gender', 'Renal disease']
}
```

### 5. Generate AI Recommendations

```typescript
// Generate monitoring recommendation for display
const recommendation = db.labMonitoring.generateMonitoringRecommendation('med_warfarin');
console.log(recommendation);
// Output:
// MONITORING REQUIRED: Warfarin
// 
// Reason: Warfarin has narrow therapeutic index; requires frequent monitoring...
// 
// Required Tests:
// • INR (International Normalized Ratio)
//   Normal: 2.0-3.0 (target-dependent)
//   Why: Monitor anticoagulation effect - critical for safety
// ...
```

### 6. Patient-Friendly Instructions

```typescript
// Generate patient instructions
const patientInstructions = db.labMonitoring.generatePatientInstructions('med_metformin');
console.log(patientInstructions);
// Output:
// IMPORTANT: Lab Monitoring Required for Metformin
// ==================================================
// 
// Your doctor is prescribing Metformin.
// Metformin can accumulate in renal impairment; HbA1c monitors diabetes control
// 
// WHAT TESTS YOU NEED:
// Frequency: Every 3 months or as per diabetes protocol
// 
// • HbA1c
// • Renal Function (Creatinine, eGFR)
// • Fasting Blood Glucose
// 
// WHEN TO SEEK EMERGENCY CARE:
// ⚠️ Severe fatigue
// ⚠️ Shortness of breath
// ...
```

### 7. Prescriber Checklist

```typescript
// Generate prescriber checklist
const checklist = db.labMonitoring.generatePrescriberChecklist('med_lithium');
console.log(checklist);
// Output:
// PRESCRIBING CHECKLIST: Lithium Carbonate
// ==================================================
// 
// ☐ Baseline Labs (before starting):
//   ☐ Lithium level
//   ☐ Renal function
//   ☐ Thyroid function
//   ☐ Electrolytes (especially sodium)
// 
// ☐ Assess for high-risk factors:
//   ☐ Active infection
//   ☐ Severe renal impairment (eGFR < 30)
// ...
```

### 8. Check Multiple Medicines

```typescript
// Check combined monitoring for multiple medicines
const medicineIDs = ['med_warfarin', 'med_aspirin', 'med_metformin'];
const combined = db.labMonitoring.getCombinedRequirements(medicineIDs);

console.log('All unique tests needed:');
combined.allTests.forEach(test => console.log(`  • ${test}`));

console.log('Test frequencies:');
combined.frequencies.forEach(freq => console.log(`  • ${freq}`));

console.log('Critical interactions:');
combined.criticalCombinations.forEach(inter => console.log(`  ⚠️ ${inter}`));
```

### 9. Search Monitoring Database

```typescript
// Search for medicines requiring specific tests
const Results = db.labMonitoring.search('liver');
// Returns all medicines requiring liver function tests

const magnesiumMedicines = db.labMonitoring.search('magnesium');
// Returns medicines requiring magnesium monitoring
```

### 10. Check Contraindications by Lab Values

```typescript
// Check if medicine is contraindicated based on lab values
const labValues = {
  eGFR: 25,  // Severe renal impairment
  K: 5.8     // High potassium
};

const contra = db.labMonitoring.checkContraindications(
  'med_metformin',
  labValues
);

if (contra.contraindicated) {
  console.log('⚠️ CONTRAINDICATED:', contra.message);
  // Metformin contraindicated if eGFR < 30 mL/min (severe renal impairment)
}
```

---

## 🎯 Real-World Examples

### Example 1: Recommending Statin with AI

```typescript
async function recommendStatin(userID: string, medicineID: string) {
  const db = getDatabaseService();
  const profile = db.profile.get(userID);

  // Get monitoring requirements
  const monitoring = db.labMonitoring.getForMedicine(medicineID);
  
  if (!monitoring) {
    return 'No monitoring data available';
  }

  // Generate recommendation
  let response = `I recommend ${monitoring.medicineName}.\n\n`;
  response += `⚠️ IMPORTANT: This medicine requires lab monitoring.\n`;
  response += `${monitoring.clinicalReason}\n\n`;
  
  response += `Required Tests:\n`;
  monitoring.requiredTests.forEach(test => {
    response += `• ${test.testName} - ${test.reason}\n`;
  });
  
  response += `\nTesting Schedule: ${monitoring.frequencyDescription}\n`;
  
  if (monitoring.baselineTesting) {
    response += `\nBaseline Tests Before Starting:\n`;
    monitoring.baselineTests.forEach(test => {
      response += `• ${test}\n`;
    });
  }
  
  response += db.labMonitoring.formatDangerAlert(medicineID);
  
  return response;
}
```

### Example 2: Warning Before Interaction

```typescript
function warningAboutDrugInteraction(med1ID: string, med2ID: string) {
  const db = getDatabaseService();

  const monitoring1 = db.labMonitoring.getForMedicine(med1ID);
  const monitoring2 = db.labMonitoring.getForMedicine(med2ID);

  if (!monitoring1 || !monitoring2) return null;

  // Check for similar monitoring requirements
  const similar = db.labMonitoring.getSimilarMonitoring(med1ID);
  
  if (similar.some(m => m.medicineID === med2ID)) {
    return `⚠️ Both medicines require similar lab monitoring. Coordinate testing schedules.`;
  }

  // Check interaction warnings
  const interactions1 = monitoring1.interactionMonitoring || [];
  const interactions2 = monitoring2.interactionMonitoring || [];

  let warning = '';
  interactions1.forEach(inter => {
    if (inter.toLowerCase().includes(med2ID.toLowerCase())) {
      warning += `\n⚠️ ${inter}`;
    }
  });

  return warning || null;
}
```

### Example 3: Patient Education Before Starting

```typescript
function generatePatientEducation(medicineID: string) {
  const db = getDatabaseService();
  
  const instructions = db.labMonitoring.generatePatientInstructions(medicineID);
  const monitoring = db.labMonitoring.getForMedicine(medicineID);

  if (!instructions) {
    return 'No special monitoring required for this medicine.';
  }

  // Add medication adherence emphasis
  let fullEducation = instructions + '\n\n';
  fullEducation += 'KEY POINTS:\n';
  fullEducation += '1. Missing lab appointments puts you at risk\n';
  fullEducation += '2. Your doctor uses these results to adjust your dose\n';
  fullEducation += `3. Schedule your next appointment: ${monitoring.frequencyDescription}\n`;
  fullEducation += '4. If you develop any danger signs, seek emergency care immediately\n';

  return fullEducation;
}
```

---

## 📋 Integration Checklist

When prescribing a medicine via AI, use this pattern:

```typescript
async function recommendMedicine(medicineID: string, userID: string) {
  const db = getDatabaseService();
  
  // ✅ Step 1: Get medicine info
  const medicine = db.medicine.getByID(medicineID);
  
  // ✅ Step 2: Check interactions
  const userMeds = db.prescription.getUserPrescriptions(userID);
  const interactions = db.interaction.checkMatrix([
    medicineID,
    ...userMeds.map(m => m.medicines[0].medicineID)
  ]);
  
  // ✅ Step 3: Check lab monitoring requirement
  const labMonitoring = db.labMonitoring.getForMedicine(medicineID);
  
  // ✅ Step 4: Assess patient risk
  const profile = db.profile.get(userID);
  const isHighRisk = db.labMonitoring.isHighRisk(medicineID, profile);
  
  // ✅ Step 5: Generate recommendation with ALL info
  const recommendation = {
    medicine,
    interactions,
    labMonitoring: labMonitoring ? {
      required: true,
      tests: labMonitoring.requiredTests,
      frequency: labMonitoring.frequencyDescription,
      baseline: labMonitoring.baselineTesting ? labMonitoring.baselineTests : [],
      dangerSigns: labMonitoring.dangerSigns,
      highRisk: isHighRisk
    } : { required: false }
  };
  
  return recommendation;
}
```

---

## 🔐 Data Quality Assurance

### Validation Functions

```typescript
// Get coverage statistics
const stats = db.labMonitoring.getStats();
console.log(`Monitoring data for ${stats.totalMedicinesMonitored} medicines`);
console.log(`${stats.totalTestSpecifications} test specifications documented`);
console.log(`${stats.dangerSignsDocumented} danger signs documented`);
```

### Verify Data Integrity

```typescript
// Verify all monitoring records have required fields
db.labMonitoring.getAll().forEach(record => {
  console.assert(record.medicineID, `Missing medicineID: ${record.medicineName}`);
  console.assert(record.requiredTests.length > 0, `No tests: ${record.medicineName}`);
  console.assert(record.dangerSigns.length > 0, `No danger signs: ${record.medicineName}`);
});
```

---

## ⚠️ When AI Must NOT Guess

The AI should NEVER say:

- ❌ "This medicine might require monitoring"
- ❌ "You should probably get some labs"
- ❌ "Some patients need tests"  

The AI SHOULD say:

- ✅ "Metformin requires HbA1c and renal function tests every 3 months"
- ✅ "Warfarin requires INR testing weekly for 2-4 weeks, then every 2-4 weeks"
- ✅ "Watch for these danger signs: [specific signs from database]"

**If medicine not in database:**

```typescript
const monitoring = db.labMonitoring.getForMedicine(medicineID);
if (!monitoring) {
  // Don't guess - be honest
  return `I don't have specific lab monitoring data for this medicine. 
          Talk to your doctor about what testing is needed.`;
}
```

---

## 📈 Future Additions

Expand `labMonitoringDB.json` as needed with:

- Drug level testing (therapeutic drug monitoring)
- Special populations (pediatric, geriatric, pregnant)
- Drug-specific contraindications
- Cost of testing per region
- Insurance coverage codes
- Interaction-specific lab monitoring

---

## 🔗 Usage in Components

```typescript
// React component using lab monitoring data
function MedicineRecommendation({ medicineID, userID }) {
  const db = getDatabaseService();
  const monitoring = db.labMonitoring.getForMedicine(medicineID);

  if (!monitoring) return null;

  return (
    <Alert type="warning">
      <h3>Lab Monitoring Required</h3>
      <p>{monitoring.clinicalReason}</p>
      
      <h4>Required Tests</h4>
      <ul>
        {monitoring.requiredTests.map(test => (
          <li key={test.testCode}>
            {test.testName} - {test.reason}
          </li>
        ))}
      </ul>

      <h4>Test Frequency</h4>
      <p>{monitoring.frequencyDescription}</p>

      <h4>⚠️ Danger Signs</h4>
      <ul className="danger-list">
        {monitoring.dangerSigns.map(sign => (
          <li key={sign} className="danger-sign">⚠️ {sign}</li>
        ))}
      </ul>
    </Alert>
  );
}
```

---

## Summary

✅ **12 medicines** with complete lab monitoring data  
✅ **100+ test specifications** documented  
✅ **Standardized database** - no AI guessing  
✅ **Patient & prescriber resources** auto-generated  
✅ **Risk assessment** built in  
✅ **Danger signs** documented for each medicine  

**The AI now has hard data to back every monitoring recommendation!**

---

**Created:** 2024  
**Medicines Covered:** 12 critical drugs  
**Status:** Ready for production use  
**Last Updated:** Current
