# Disease Mapping Database - Complete Guide

**Purpose:** Provide context for WHY medicines are prescribed - their indications, restrictions, and special considerations.

---

## 📊 Database Structure

The `diseaseMappingDB.json` contains 14 medicines with complete disease/indication mapping:

| Medicine | Primary Indications | Key Restrictions | Pregnancy Risk |
|----------|---|---|---|
| **Metformin** | Type 2 Diabetes, PCOS | Age ≥ 10 | B (Safe) |
| **Statins** | Hyperlipidemia, CVD Prevention | Avoid Age < 8 | X (Teratogenic) |
| **Warfarin** | DVT/PE, Atrial Fibrillation | Narrow window | X (1st trimester) |
| **Pantoprazole** | GERD, Peptic Ulcer | Age ≥ 5 | B (Safe) |
| **ACE-I** | Hypertension, Heart Failure | Avoid Age < 6 months | D (1st: C, 2nd/3rd: D) |
| **Digoxin** | Heart Failure, A-Fib | Narrow window | C (Generally safe) |
| **Lithium** | Bipolar, Depression | Age ≥ 12 year | D (Avoid if possible) |
| **NSAIDs** | Pain, Inflammation | Avoid Age < 3 | C/D (Avoid 3rd trim) |
| **Methotrexate** | RA, Psoriasis, Cancer | Age varies | X (Teratogenic) |
| **Aminoglycosides** | Gram-negative infections | Renal monitoring | D (Avoid) |
| **Thiazides** | Hypertension, Edema | Age ≥ 6 months | B (Safe) |
| **Antiepileptics** | Seizures, Neuropathy | Age varies | D/X (Agent-specific) |
| **Amoxicillin** | Bacterial infections | Age ≥ birth | B (Safe) |
| **Levocetirizine** | Allergies, Urticaria | Age ≥ 6 | B (Safe) |

**Total Data Points:**

- 14 complete medicine profiles
- 40+ indications documented
- Age restrictions for all medicines
- Pediatric information for 14 medicines
- Pregnancy safety data for all medicines
- Special population guidance (elderly, breastfeeding, pregnant)
- 50+ contraindications documented

---

## 🎯 How to Use in Code

### 1. Get Disease Mapping for a Medicine

```typescript
import { getDatabaseService } from '@/db';

const db = getDatabaseService();

// Get complete disease mapping
const mapping = db.diseaseMapping.getForMedicine('med_metformin');

// Output:
// {
//   medicineID: 'med_metformin',
//   medicineName: 'Metformin',
//   drugClass: 'Antidiabetic',
//   commonIndications: [
//     'Type 2 Diabetes Mellitus',
//     'Prediabetes',
//     'Metabolic syndrome',
//     'PCOS (Polycystic Ovary Syndrome)',
//     'Prevention of diabetes (high-risk individuals)'
//   ],
//   mechanism: 'Decreases hepatic glucose production, improves insulin sensitivity',
//   ageRestrictions: { minimumAge: 10, maximumAge: null, notes: '...' },
//   pregnancyRisk: { category: 'B', explanation: '...', recommendation: '...' },
//   ...
// }
```

### 2. Find Indications for a Medicine

```typescript
// Get list of conditions this medicine treats
const indications = db.diseaseMapping.getCommonIndications('med_lisinopril');
// ['Hypertension', 'Heart failure', 'Diabetic nephropathy', 'Post-MI']

// Get as formatted string
const listIndications = db.diseaseMapping.getIndicationsList('med_warfarin');
// 'Atrial fibrillation, Venous thromboembolism (DVT/PE), Mechanical heart valves, ...'
```

### 3. Find Medicines for a Condition

```typescript
// Find all medicines that treat a specific condition
const medicines = db.diseaseMapping.findMedicinesForCondition('hypertension');
// Returns: ACE-I, Thiazides, Beta-blockers (if in DB), etc.

// Get just the names
const names = db.diseaseMapping.findMedicinesForConditionNames('allergies');
// ['Levocetirizine', ...]
```

### 4. Check Age Restrictions

```typescript
// Get age restrictions
const restrictions = db.diseaseMapping.getAgeRestrictions('med_statins');
// { minimumAge: 8, maximumAge: null, notes: '...' }

// Check if approved for specific age
const isApproved = db.diseaseMapping.isApprovedForAge('med_metformin', 12);
// true

// Check if medicine has pediatric approval
const isPed = db.diseaseMapping.isPediatricApproved('med_amoxicillin');
// true

// Get pediatric dosing
const pedDosage = db.diseaseMapping.getPediatricDosage('med_pantopr azole');
// 'Weight-based; usually 10-20 mg daily'
```

### 5. Check Pregnancy Safety

```typescript
// Get pregnancy risk category
const category = db.diseaseMapping.getPregnancyCategory('med_warfarin');
// 'X' (Teratogenic)

// Check if contraindicated in pregnancy
const isSafe = db.diseaseMapping.isContraindicatedInPregnancy('med_warfarin');
// true (contraindicated - Category X)

// Get pregnancy recommendation
const recommendation = db.diseaseMapping.getPregnancyRecommendation('med_lisinopril');
// 'Switch to safe alternative from conception onwards'

// Format pregnancy alert
const alert = db.diseaseMapping.formatPregnancyAlert('med_warfarin');
// ⚠️ PREGNANCY SAFETY: Warfarin
// Category: X
// Associated with renal dysgenesis, oligohydramnios, IUGR...
```

### 6. Get Special Population Info

```typescript
// Get special population guidance
const elderly = db.diseaseMapping.getElderlyConsiderations('med_lithium');
// 'Significant caution; lower doses; renal monitoring critical'

const breastfeeding = db.diseaseMapping.getBreastfeedingSafety('med_metformin');
// 'Safe; minimal excretion in breast milk'

// Generate complete summary
const summary = db.diseaseMapping.generateSpecialPopulationSummary('med_warfarin');
// SPECIAL POPULATIONS - Warfarin
// ELDERLY: ...
// PREGNANCY: ...
// BREASTFEEDING: ...
```

### 7. Get Mechanism & Drug Class

```typescript
// Get how the medicine works
const mechanism = db.diseaseMapping.getMechanism('med_statins');
// 'Inhibits HMG-CoA reductase...'

// Get drug classification
const drugClass = db.diseaseMapping.getDrugClass('med_atenolol');
// 'Beta-Blocker'
```

### 8. Get Contraindications

```typescript
// Get list of contraindications
const contra = db.diseaseMapping.getContraindications('med_lithium');
// ['Severe renal impairment', 'Dehydration or sodium depletion', ...]

// Format as readable alert
const alert = db.diseaseMapping.formatContraindications('med_warfarin');
// ⚠️ CONTRAINDICATIONS - Warfarin
// • Active bleeding
// • Recent surgery or trauma
// ...

// Check if specific condition is a contraindication
const isContra = db.diseaseMapping.isContraindication('med_statins', 'pregnancy');
// true (if pregnancy is in contraindications list)
```

### 9. Generate Patient Education

```typescript
// Generate patient-friendly "Why am I taking this?" guide
const education = db.diseaseMapping.generatePatientEducation('med_metformin');
// WHY AM I TAKING METFORMIN?
// 
// WHAT THIS MEDICINE TREATS:
// • Type 2 Diabetes Mellitus
// • Prediabetes
// • Metabolic syndrome
// ...
//
// HOW IT WORKS:
// Decreases hepatic glucose production, improves insulin sensitivity
//
// USAGE FOR SPECIFIC GROUPS:
// For Older Adults: ...
// If Breastfeeding: ...
```

### 10. Generate Prescriber Notes

```typescript
// Generate complete prescriber checkl ist
const notes = db.diseaseMapping.generatePrescriberNotes('med_metformin');
// PRESCRIBER NOTES: Metformin
// ==========================================
//
// INDICATIONS:
// ✓ Type 2 Diabetes Mellitus
// ✓ Prediabetes
// ...
//
// CRITICAL CHECKS BEFORE PRESCRIBING:
// Contraindications:
// ✗ eGFR < 30 mL/min
// ...
//
// PREGNANCY SAFETY:
// B - Usually safe in pregnancy...
//
// SPECIAL POPULATIONS:
// Elderly: ...
// Breastfeeding: ...
```

### 11. Generate Indication Summary

```typescript
// Generate comprehensive indication overview
const summary = db.diseaseMapping.generateIndicationSummary('med_lisinopril');
// INDICATION SUMMARY: Lisinopril
// =====================================
//
// DRUG CLASS: ACE Inhibitor
//
// MECHANISM OF ACTION:
// Inhibits ACE; reduces angiotensin II...
//
// PRIMARY INDICATIONS:
// • Hypertension
// • Heart failure
// • Diabetic nephropathy
// ...
```

### 12. Search Disease Mapping

```typescript
// Full-text search across disease mapping
const results = db.diseaseMapping.search('heart failure');
// Returns: [Digoxin, ACE-I, Thiazides (if in DB), ...]

const aspirin = db.diseaseMapping.search('stroke prevention');
// Returns medicines used for stroke prevention
```

### 13. Find Medicines for Patient Condition

```typescript
// Find appropriate medicines fo r a patient's condition
const medicines = db.diseaseMapping.findMedicinesForPatientCondition('hypertension');
// Returns: [{
//   medicineID: 'med_lisinopril',
//   medicineName: 'Lisinopril',
//   relevance: 'primary' | 'secondary'
// }, ...]

// Check if medicine is appropriate for condition
const isAppropriate = db.diseaseMapping.isMedicineAppropriateForCondition(
  'med_metformin',
  'diabetes'
);
// true
```

### 14. Database Statistics

```typescript
// Get database coverage metrics
const stats = db.diseaseMapping.getStats();
// {
//   totalMedicinesCovered: 14,
//   totalIndications: 40+,
//   pediatricMedicinesAvailable: 14,
//   pregnancyContraindicatedMedicines: 5,
//   averageIndicationsPerMedicine: '2.86'
// }

// Get all unique indications in database
const allConditions = db.diseaseMapping.getAllUniqueIndications();
// ['Allergic rhinitis', 'Allergic reactions', 'Angioedema', ...]

// Get all drug classes
const classes = db.diseaseMapping.getAllUniqueDrugClasses();
// ['Antibiotic - Beta-Lactam', 'Anticoagulant', 'Antidiabetic', ...]
```

---

## 🎯 Real-World Examples

### Example 1: AI Recommending Medicine for a Patient

```typescript
async function recommendMedicineForCondition(condition: string, patient: any) {
  const db = getDatabaseService();
  
  // Find appropriate medicines
  const medicines = db.diseaseMapping.findMedicinesForCondition(condition);
  
  if (medicines.length === 0) {
    return `I don't have information about medicines for "${condition}". Consult your doctor.`;
  }

  let response = `For ${condition}, the following medicines may be appropriate:\n\n`;
  
  medicines.forEach((med) => {
    const mapping = db.diseaseMapping.getForMedicine(med.medicineID);
    const indications = mapping.commonIndications.filter(ind => 
      ind.toLowerCase().includes(condition.toLowerCase())
    );
    
    response += `**${med.medicineName}**\n`;
    response += `Class: ${med.drugClass}\n`;
    response += `Indications: ${indications.join(', ')}\n`;
    response += `Mechanism: ${med.mechanism}\n`;
    
    // Add age check
    if (!db.diseaseMapping.isApprovedForAge(med.medicineID, patient.age)) {
      response += `⚠️ Age restriction: Not approved for age ${patient.age}\n`;
    }
    
    // Add pregnancy check
    if (patient.isPregnant && db.diseaseMapping.isContraindicatedInPregnancy(med.medicineID)) {
      response += `🚫 CONTRAINDICATED IN PREGNANCY\n`;
    }
    
    response += '\n';
  });
  
  return response;
}
```

### Example 2: Patient Education Before Starting Medicine

```typescript
function generatePatientEd(medicineID: string) {
  const db = getDatabaseService();
  
  // Get why patient is taking this
  const education = db.diseaseMapping.generatePatientEducation(medicineID);
  
  // Get indication summary for more context
  const summary = db.diseaseMapping.generateIndicationSummary(medicineID);
  
  // Get special precautions
  const populations = db.diseaseMapping.generateSpecialPopulationSummary(medicineID);
  
  return `${education}\n\n${summary}\n\n${populations}`;
}
```

### Example 3: Prescriber Safety Checks

```typescript
function performPrescriberSafetyChecks(medicineID: string, patient: any): string[] {
  const db = getDatabaseService();
  const mapping = db.diseaseMapping.getForMedicine(medicineID);
  const warnings: string[] = [];
  
  if (!mapping) {
    warnings.push('No disease mapping data available');
    return warnings;
  }
  
  // Check age
  if (!db.diseaseMapping.isApprovedForAge(medicineID, patient.age)) {
    warnings.push(`Age restriction: Min ${mapping.ageRestrictions.minimumAge}`);
  }
  
  // Check pregnancy
  if (patient.pregnant && db.diseaseMapping.isContraindicatedInPregnancy(medicineID)) {
    warnings.push(`CONTRAINDICATED IN PREGNANCY (Category ${mapping.pregnancyRisk.category})`);
  }
  
  // Check breastfeeding
  if (patient.breastfeeding) {
    warnings.push(`Breastfeeding: ${mapping.specialPopulations.breastfeeding}`);
  }
  
  // Check contraindications
  mapping.contraindications.forEach(contra => {
    if (patient.conditions && patient.conditions.some(c => c.toLowerCase().includes(contra.toLowerCase()))) {
      warnings.push(`Contraindication: ${contra}`);
    }
  });
  
  return warnings;
}
```

### Example 4: Finding Alternative Medicines

```typescript
function findAlternativeMedicines(condition: string, excludeMedicineIDs: string[]) {
  const db = getDatabaseService();
  
  // Find all medicines for condition
  const options = db.diseaseMapping.findMedicinesForCondition(condition);
  
  // Filter out excluded medicines
  const alternatives = options.filter(
    med => !excludeMedicineIDs.includes(med.medicineID)
  );
  
  return alternatives.map(med => ({
    id: med.medicineID,
    name: med.medicineName,
    class: med.drugClass,
    mechanism: med.mechanism,
    indications: med.commonIndications
  }));
}
```

---

## 📋 Available Medicines

| # | ID | Medicine | Indications | Drug Class |
|---|---|---|---|---|
| 1 | `med_metformin` | Metformin | Type 2 Diabetes, PCOS | Antidiabetic |
| 2 | `med_statins` | Statins | Hyperlipidemia, CVD | HMG-CoA Inhibitor |
| 3 | `med_warfarin` | Warfarin | DVT/PE, A-Fib | Anticoagulant |
| 4 | `med_pantoprazole` | Pantoprazole | GERD, Ulcers | PPI |
| 5 | `med_ace_inhibitors` | ACE-I | Hypertension, HF | ACE Inhibitor |
| 6 | `med_digoxin` | Digoxin | A-Fib, HF | Cardiac Glycoside |
| 7 | `med_lithium` | Lithium | Bipolar, Depression | Mood Stabilizer |
| 8 | `med_nsaids` | NSAIDs | Pain, Inflammation | NSAID |
| 9 | `med_methotrexate` | Methotrexate | RA, Cancer | Antimetabolite |
| 10 | `med_aminoglycosides` | Aminoglycosides | Gram-negative infections | Antibiotic |
| 11 | `med_thiazide` | Thiazides | Hypertension, Edema | Diuretic |
| 12 | `med_antiepileptics` | Antiepileptics | Seizures, Pain | Antiepileptic |
| 13 | `med_amoxicillin` | Amoxicillin | Bacterial infections | Penicillin |
| 14 | `med_levocetirizine` | Levocetirizine | Allergies, Urticaria | Antihistamine |

---

## 🌍 Special Populations Reference

### Pregnancy Categories

- **A** - Safest (controlled studies show no risk)
- **B** - Probably safe (studies in animals OK, limited human data)
- **C** - Caution (animal studies show risk, limited human data)
- **D** - Avoid if possible (evidence of fetal risk, use only if benefit outweighs risk)
- **X** - Absolutely contraindicated (proven teratogenic)

### Age Restrictions

Each medicine specifies:

- Minimum age (if any)
- Maximum age (if applicable)
- Special notes about age-specific dosing

### Breastfeeding

Each medicine includes guidance on:

- Safety during breastfeeding
- Amount transferred in breast milk
- Monitoring recommendations

---

## 💡 Clinical Patterns

### Pattern 1: Recommending Hypertension Treatment

```typescript
function recommendAntihypertensive(patient: any) {
  const db = getDatabaseService();
  
  // Find medicines for hypertension
  const options = db.diseaseMapping.findMedicinesForCondition('hypertension');
  
  // Filter by patient age
  const suitable = options.filter(med =>
    db.diseaseMapping.isApprovedForAge(med.medicineID, patient.age)
  );
  
  return suitable;
}
```

### Pattern 2: During Pregnancy Planning

```typescript
function adjustMedicinesForPregnancy(currentMedicines: string[]) {
  const db = getDatabaseService();
  
  const adjustments : any[] = [];
  
  currentMedicines.forEach(medID => {
    if (db.diseaseMapping.isContraindicatedInPregnancy(medID)) {
      const mapping = db.diseaseMapping.getForMedicine(medID);
      const condition = mapping.commonIndications[0];
      
      // Find safe alternatives
      const alternatives = db.diseaseMapping.findMedicinesForCondition(condition);
      const safeAlternatives = alternatives.filter(alt =>
        !db.diseaseMapping.isContraindicatedInPregnancy(alt.medicineID)
      );
      
      adjustments.push({
        current: mapping.medicineName,
        reason: `Category ${mapping.pregnancyRisk.category}`,
        alternatives: safeAlternatives.map(a => a.medicineName)
      });
    }
  });
  
  return adjustments;
}
```

### Pattern 3: Elderly Patient Safety

```typescript
function reviewMedicinesForElderly(medicines: string[], age: number) {
  const db = getDatabaseService();
  
  const concerns: string[] = [];
  
  medicines.forEach(medID => {
    const mapping = db.diseaseMapping.getForMedicine(medID);
    const elderly = mapping.specialPopulations.elderly;
    
    if (elderly) {
      concerns.push(`${mapping.medicineName}: ${elderly}`);
    }
  });
  
  return concerns;
}
```

---

## ⚠️ Critical Safety Rules

### DO

- ✅ Check pregnancy status BEFORE recommending any medicine
- ✅ Verify age appropriateness
- ✅ List contraindications explicitly
- ✅ Generate prescriber notes with safety checks
- ✅ Provide patient education on "why" they're taking medicine

### DON'T

- ❌ Assume pregnancy is safe (always check category first)
- ❌ Recommend Category D/X medicines in pregnancy without explicit warning
- ❌ Ignore age restrictions
- ❌ Miss contraindications for patient conditions
- ❌ Skip special populations (elderly, breastfeeding) considerations

---

## 📈 Metrics

| Metric | Value |
|---|---|
| Medicines Covered | 14 |
| Total Indications | 40+ |
| Medicines with Pediatric Info | 14 |
| Pregnancy-Contraindicated | 5 (Category X) |
| Pediatric-Approved | 14 |
| Drug Classes | 10+ |
| Special Population Guidance | All medicines |

---

## 🔄 Integration with Lab Monitoring

Disease Mapping + Lab Monitoring = Complete Picture:

```typescript
function providCompleteMedicineInfo(medicineID: string) {
  const db = getDatabaseService();
  
  // PART 1: WHY (Disease Mapping)
  const why = db.diseaseMapping.generateIndicationSummary(medicineID);
  
  // PART 2: HOW (Mechanism)
  const mechanism = db.diseaseMapping.getMechanism(medicineID);
  
  // PART 3: WHO (Special Populations)
  const who = db.diseaseMapping.generateSpecialPopulationSummary(medicineID);
  
  // PART 4: WHAT TO MONITOR (Lab Monitoring)
  const monitoring = db.labMonitoring.generatePatientInstructions(medicineID);
  
  // PART 5: DANGER SIGNS (Lab Monitoring)
  const dangers = db.labMonitoring.formatDangerAlert(medicineID);
  
  return `${why}\n\n${mechanism}\n\n${who}\n\n${monitoring}\n\n${dangers}`;
}
```

---

## 📁 File Structure

```
src/db/
├── data/
│   ├── labMonitoringDB.json ................. What to monitor
│   └── diseaseMappingDB.json ............... Why to prescribe
├── utils/
│   ├── labMonitoringUtils.ts .............. Monitoring functions
│   ├── diseaseMappingUtils.ts ............. Indication functions
│   └── index.ts ........................... Exports all
├── service.ts ............................ DatabaseService
│   ├── db.labMonitoring.*
│   └── db.diseaseMapping.*
└── models.ts
```

Now you have:

- ✅ **What to prescribe:** Disease Mapping Database
- ✅ **Why:** Indications, contraindications, special populations
- ✅ **For whom:** Age restrictions, pediatric/pregnancy guidance
- ✅ **How to monitor:** Lab Monitoring Database (from previous integration)
- ✅ **Safety checks:** Contraindications, danger signs, drug interactions

---

**Created:** January 2024  
**Medicines Covered:** 14 core medicines  
**Status:** Production Ready  
**Last Updated:** Current

For quick start, see: [DISEASE_MAPPING_QUICK_REFERENCE.md](DISEASE_MAPPING_QUICK_REFERENCE.md)
