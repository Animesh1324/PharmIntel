# Disease Mapping Database - Quick Reference

## 10-Second Setup

```typescript
import { getDatabaseService } from '@/db';
const db = getDatabaseService();

// Get indications for a medicine
const indications = db.diseaseMapping.getCommonIndications('med_metformin');
```

---

## Common Patterns

### Get Medicine Indications

```typescript
const indications = db.diseaseMapping.getCommonIndications('med_statins');
// ['Hyperlipidemia', 'CVD Prevention', 'Atherosclerosis', ...]

const list = db.diseaseMapping.getIndicationsList('med_warfarin');
// 'Atrial fibrillation, DVT/PE, Mechanical heart valves, ...'

const mechanism = db.diseaseMapping.getMechanism('med_metformin');
// 'Decreases hepatic glucose production, improves insulin sensitivity'

const drugClass = db.diseaseMapping.getDrugClass('med_lithium');
// 'Mood Stabilizer'
```

### Find Medicines for a Condition

```typescript
const medicinesForHypertension = db.diseaseMapping.findMedicinesForCondition('hypertension');
// Returns DiseaseMapping[] for all hypertension medicines

const names = db.diseaseMapping.findMedicinesForConditionNames('allergies');
// ['Levocetirizine', ...]

// Check if medicine treats a condition
const treats = db.diseaseMapping.isMedicineAppropriateForCondition('med_metformin', 'diabetes');
// true
```

### Check Age Appropriateness

```typescript
const restrictions = db.diseaseMapping.getAgeRestrictions('med_metformin');
// { minimumAge: 10, maximumAge: null, notes: '...' }

const isOK = db.diseaseMapping.isApprovedForAge('med_amoxicillin', 5);
// true

const isPed = db.diseaseMapping.isPediatricApproved('med_statins');
// true

const pedDosage = db.diseaseMapping.getPediatricDosage('med_pantoprazole');
// 'Weight-based; usually 10-20 mg daily'
```

### Check Pregnancy Safety

```typescript
const category = db.diseaseMapping.getPregnancyCategory('med_warfarin');
// 'X'

const isSafe = !db.diseaseMapping.isContraindicatedInPregnancy('med_metformin');
// true (safe - Category B)

const recommendation = db.diseaseMapping.getPregnancyRecommendation('med_statins');
// 'Contraindicated - use alternative lipid management...'

const alert = db.diseaseMapping.formatPregnancyAlert('med_warfarin');
// ⚠️ PREGNANCY SAFETY: Warfarin
// Category: X
// Associated with renal dysgenesis...
```

### Get Special Population Information

```typescript
const elderlyGuide = db.diseaseMapping.getElderlyConsiderations('med_lithium');
// 'Significant caution; lower doses; renal monitoring critical'

const breastfeedingSafe = db.diseaseMapping.getBreastfeedingSafety('med_amoxicillin');
// 'Safe; minimal transfer'

const pregnantGuide = db.diseaseMapping.getPregnantPopulationGuidance('med_metformin');
// 'Safe; first-line for gestational diabetes'

// Generate complete summary
const summary = db.diseaseMapping.generateSpecialPopulationSummary('med_lithium');
```

### Get Contraindications

```typescript
const contra = db.diseaseMapping.getContraindications('med_lithium');
// ['Severe renal impairment', 'Dehydration or sodium depletion', ...]

const formatted = db.diseaseMapping.formatContraindications('med_warfarin');
// ⚠️ CONTRAINDICATIONS - Warfarin
// • Active bleeding
// • Recent surgery or trauma
// ...

const isContra = db.diseaseMapping.isContraindication('med_statins', 'pregnancy');
// true
```

### Generate Presentations

```typescript
// Patient education - "Why am I taking this?"
const education = db.diseaseMapping.generatePatientEducation('med_metformin');
// WHY AM I TAKING METFORMIN?
// WHAT THIS MEDICINE TREATS: ...

// Indication summary
const summary = db.diseaseMapping.generateIndicationSummary('med_lithium');
// INDICATION SUMMARY: Lithium
// DRUG CLASS: Mood Stabilizer
// MECHANISM: ...

// Prescriber notes with all checks
const notes = db.diseaseMapping.generatePrescriberNotes('med_warfarin');
// PRESCRIBER NOTES: Warfarin
// INDICATIONS: ✓ Atrial fibrillation...
// CONTRAINDICATIONS: ✗ Active bleeding...
```

### Search & Lookup

```typescript
const results = db.diseaseMapping.search('heart failure');
// Returns all medicines related to heart failure

const matching = db.diseaseMapping.findMedicinesForPatientCondition('hypertension');
// Returns with relevance: 'primary' | 'secondary'
```

### Database Statistics

```typescript
const stats = db.diseaseMapping.getStats();
// {
//   totalMedicinesCovered: 14,
//   totalIndications: 40+,
//   pediatricMedicinesAvailable: 14,
//   pregnancyContraindicatedMedicines: 5,
//   averageIndicationsPerMedicine: '2.86'
// }

const allConditions = db.diseaseMapping.getAllUniqueIndications();
// ['Allergic rhinitis', 'Angioedema', 'Astheria', 'Atrial fibrillation', ...]

const classes = db.diseaseMapping.getAllUniqueDrugClasses();
// ['Antibiotic', 'Anticoagulant', 'Antidiabetic', ...]
```

---

## All Available Methods (40+)

### Retrieval (4)

```typescript
db.diseaseMapping.getForMedicine(medicineID)
db.diseaseMapping.getByName(medicineName)
db.diseaseMapping.getForMedicines(medicineIDs[])
db.diseaseMapping.getAll()
```

### Indications (6)

```typescript
db.diseaseMapping.getCommonIndications(medicineID)
db.diseaseMapping.getIndicationsList(medicineID)
db.diseaseMapping.getMechanism(medicineID)
db.diseaseMapping.getDrugClass(medicineID)
db.diseaseMapping.findMedicinesForCondition(condition)
db.diseaseMapping.findMedicinesForConditionNames(condition)
```

### Age & Pediatrics (6)

```typescript
db.diseaseMapping.getAgeRestrictions(medicineID)
db.diseaseMapping.isApprovedForAge(medicineID, age)
db.diseaseMapping.getPediatricUseInfo(medicineID)
db.diseaseMapping.isPediatricApproved(medicineID)
db.diseaseMapping.getPediatricIndication(medicineID)
db.diseaseMapping.getPediatricDosage(medicineID)
```

### Pregnancy (5)

```typescript
db.diseaseMapping.getPregnancyRisk(medicineID)
db.diseaseMapping.getPregnancyCategory(medicineID)
db.diseaseMapping.isContraindicatedInPregnancy(medicineID)
db.diseaseMapping.getPregnancyRecommendation(medicineID)
db.diseaseMapping.formatPregnancyAlert(medicineID)
```

### Special Populations (4)

```typescript
db.diseaseMapping.getSpecialPopulationInfo(medicineID)
db.diseaseMapping.getElderlyConsiderations(medicineID)
db.diseaseMapping.getBreastfeedingSafety(medicineID)
db.diseaseMapping.getPregnantPopulationGuidance(medicineID)
```

### Contraindications (3)

```typescript
db.diseaseMapping.getContraindications(medicineID)
db.diseaseMapping.formatContraindications(medicineID)
db.diseaseMapping.isContraindication(medicineID, condition)
```

### Generation (3)

```typescript
db.diseaseMapping.generatePatientEducation(medicineID)
db.diseaseMapping.generatePrescriberNotes(medicineID)
db.diseaseMapping.generateIndicationSummary(medicineID)
```

### Appropriateness (2)

```typescript
db.diseaseMapping.findMedicinesForPatientCondition(condition)
db.diseaseMapping.isMedicineAppropriateForCondition(medicineID, condition)
```

### Search & Stats (4)

```typescript
db.diseaseMapping.search(query)
db.diseaseMapping.generateSpecialPopulationSummary(medicineID)
db.diseaseMapping.getStats()
db.diseaseMapping.getAllUniqueIndications()
db.diseaseMapping.getAllUniqueDrugClasses()
```

---

## Available Medicines (14)

| Code | Medicine | Key Indication |
|---|---|---|
| `med_metformin` | Metformin | Type 2 Diabetes, PCOS |
| `med_statins` | Statins | Hyperlipidemia |
| `med_warfarin` | Warfarin | DVT/PE, Atrial Fibrillation |
| `med_pantoprazole` | Pantoprazole | GERD |
| `med_ace_inhibitors` | ACE-I | Hypertension |
| `med_digoxin` | Digoxin | Heart Failure |
| `med_lithium` | Lithium | Bipolar Disorder |
| `med_nsaids` | NSAIDs | Pain & Inflammation |
| `med_methotrexate` | Methotrexate | Rheumatoid Arthritis |
| `med_aminoglycosides` | Aminoglycosides | Gram-Negative Infections |
| `med_thiazide` | Thiazides | Hypertension |
| `med_antiepileptics` | Antiepileptics | Seizures |
| `med_amoxicillin` | Amoxicillin | Bacterial Infections |
| `med_levocetirizine` | Levocetirizine | Allergies |

---

## In React Components

```typescript
import { Alert, Badge } from '@/shared';
import { getDatabaseService } from '@/db';

function MedicineCard({ medicineID, patientPregnant, patientAge }) {
  const db = getDatabaseService();
  const mapping = db.diseaseMapping.getForMedicine(medicineID);

  if (!mapping) return null;

  return (
    <div className="medicine-card">
      <h3>{mapping.medicineName}</h3>
      
      <Badge>{mapping.drugClass}</Badge>
      
      <div className="indications">
        <h4>Used For:</h4>
        <ul>
          {mapping.commonIndications.map(ind => (
            <li key={ind}>{ind}</li>
          ))}
        </ul>
      </div>

      {!db.diseaseMapping.isApprovedForAge(medicineID, patientAge) && (
        <Alert type="warning">
          Age restriction: Min {mapping.ageRestrictions.minimumAge}
        </Alert>
      )}

      {patientPregnant && db.diseaseMapping.isContraindicatedInPregnancy(medicineID) && (
        <Alert type="danger">
          {mapping.pregnancyRisk.category} - {mapping.pregnancyRisk.recommendation}
        </Alert>
      )}

      <p className="mechanism">
        <strong>How it works:</strong> {mapping.mechanism}
      </p>
    </div>
  );
}
```

---

## Error Handling

```typescript
const mapping = db.diseaseMapping.getForMedicine('unknown_id');

if (!mapping) {
  console.log('No indication data - medicine not in database');
}

// Or use search to verify
if (db.diseaseMapping.search(searchTerm).length === 0) {
  // Medicine not found
}
```

---

## Data Files

- **Database**: `src/db/data/diseaseMappingDB.json` (14 medicines, 40+ indications)
- **Utilities**: `src/db/utils/diseaseMappingUtils.ts` (40+ functions)
- **Integration**: `src/db/service.ts` (diseaseMapping namespace)

---

## Combined with Lab Monitoring

```typescript
// COMPLETE PRESCRIPTION INFO = Indications + Precautions + Monitoring

function completeMedicineInfo(medicineID: string) {
  const db = getDatabaseService();
  
  // Why prescribe? (Disease Mapping)
  const indications = db.diseaseMapping.getCommonIndications(medicineID);
  
  // Who can take it? (Special populations)
  const special = db.diseaseMapping.generateSpecialPopulationSummary(medicineID);
  
  // What to watch for? (Lab Monitoring)
  const dangers = db.labMonitoring.getDangerSigns(medicineID);
  
  // What tests needed? (Lab Monitoring)
  const tests = db.labMonitoring.getRequiredTests(medicineID);
  
  return { indications, special, dangers, tests };
}
```

---

**Last Updated:** January 2024  
**For Full Guide:** See [DISEASE_MAPPING_GUIDE.md](DISEASE_MAPPING_GUIDE.md)
