# Lab Monitoring Database - Quick Reference

## 10-Second Setup

```typescript
import { getDatabaseService } from '@/db';
const db = getDatabaseService();

// Get monitoring for a medicine
const monitoring = db.labMonitoring.getForMedicine('med_metformin');
```

---

## Common Patterns

### Get Danger Signs

```typescript
const signs = db.labMonitoring.getDangerSigns('med_warfarin');
// ['Unusual bleeding', 'Blood in urine', 'Severe headache', ...]

// Formatted alert
const alert = db.labMonitoring.formatDangerAlert('med_warfarin');
```

### Get Required Tests

```typescript
const tests = db.labMonitoring.getRequiredTestNames('med_metformin');
// ['HbA1c', 'Renal Function', 'Fasting Glucose']

const frequency = db.labMonitoring.getFrequency('med_metformin');
// 'Every 3 months'
```

### Check Baseline Labs

```typescript
if (db.labMonitoring.requiresBaseline('med_statins')) {
  const baseline = db.labMonitoring.getBaseline('med_statins');
  // ['LFT', 'Lipid Panel', 'CK']
}
```

### Assess Patient Risk

```typescript
const isHighRisk = db.labMonitoring.isHighRisk('med_lithium', patientProfile);

if (isHighRisk) {
  const factors = db.labMonitoring.getHighRiskFactors('med_lithium', patientProfile);
}
```

### Generate Patient Instructions

```typescript
const instructions = db.labMonitoring.generatePatientInstructions('med_metformin');
// Full patient-friendly instructions with tests, frequency, danger signs
```

### Generate Prescriber Checklist

```typescript
const checklist = db.labMonitoring.generatePrescriberChecklist('med_lithium');
// Full checklist including baseline tests and high-risk assessment
```

### Check Contraindications

```typescript
const contra = db.labMonitoring.checkContraindications('med_metformin', {
  eGFR: 25,  // Severe renal impairment
  K: 5.8
});

if (contra.contraindicated) {
  console.log(contra.message);
}
```

### Search Database

```typescript
const medicines = db.labMonitoring.search('liver');
// Returns all medicines requiring liver monitoring

const magnesiumMeds = db.labMonitoring.search('magnesium');
```

### Multiple Medicines

```typescript
const combined = db.labMonitoring.getCombinedRequirements([
  'med_warfarin',
  'med_aspirin',  
  'med_metformin'
]);

console.log('All unique tests:', combined.allTests);
console.log('Schedules:', combined.frequencies);
console.log('Interactions:', combined.criticalCombinations);
```

---

## Available Medicines (12)

| ID | Name |
|---|---|
| `med_metformin` | Metformin (Diabetes) |
| `med_statins` | Statins (Cholesterol) |
| `med_warfarin` | Warfarin (Anticoagulant) |
| `med_pantoprazole` | Pantoprazole (PPI) |
| `med_ace_inhibitors` | ACE Inhibitors (Blood Pressure) |
| `med_digoxin` | Digoxin (Heart) |
| `med_lithium` | Lithium (Mood) |
| `med_nsaids` | NSAIDs (Pain) |
| `med_methotrexate` | Methotrexate (Autoimmune) |
| `med_aminoglycosides` | Aminoglycosides (Antibiotics) |
| `med_thiazide` | Thiazide Diuretics (Blood Pressure) |
| `med_antiepileptics` | Antiepileptics (Seizures) |

---

## All Available Methods

```typescript
// Retrieval
db.labMonitoring.getForMedicine(medicineID)
db.labMonitoring.getByName(medicineName)
db.labMonitoring.getForMedicines(medicineIDs[])
db.labMonitoring.getMedicinesRequiringMonitoring()

// Tests
db.labMonitoring.getRequiredTests(medicineID)
db.labMonitoring.getRequiredTestNames(medicineID)
db.labMonitoring.getFrequency(medicineID)
db.labMonitoring.getBaseline(medicineID)
db.labMonitoring.requiresBaseline(medicineID)

// Safety
db.labMonitoring.getDangerSigns(medicineID)
db.labMonitoring.formatDangerAlert(medicineID)
db.labMonitoring.getClinicalReason(medicineID)

// Risk Assessment
db.labMonitoring.isHighRisk(medicineID, patientProfile)
db.labMonitoring.getHighRiskFactors(medicineID, patientProfile)

// Recommendations
db.labMonitoring.generateMonitoringRecommendation(medicineID)
db.labMonitoring.getInteractionMonitoring(medicineID)
db.labMonitoring.checkContraindications(medicineID, labValues)

// Instructions
db.labMonitoring.generatePatientInstructions(medicineID)
db.labMonitoring.generatePrescriberChecklist(medicineID)

// Multiple Medicines
db.labMonitoring.getSimilarMonitoring(medicineID)
db.labMonitoring.getCombinedRequirements(medicineIDs[])

// Stats
db.labMonitoring.getStats()

// Search
db.labMonitoring.search(query)
```

---

## In React Components

```typescript
import { Alert, Badge } from '@/shared';
import { getDatabaseService } from '@/db';

function MedicineWarning({ medicineID }) {
  const db = getDatabaseService();
  const monitoring = db.labMonitoring.getForMedicine(medicineID);

  if (!monitoring) return null;

  return (
    <Alert type="warning" title={`Lab Monitoring: ${monitoring.medicineName}`}>
      <p className="mb-4">{monitoring.clinicalReason}</p>
      
      <div className="mb-4">
        <h4 className="font-bold mb-2">Required Tests ({monitoring.requiredTests.length})</h4>
        <ul>
          {monitoring.requiredTests.map(test => (
            <li key={test.testCode}>
              <Badge>{test.testCode}</Badge> {test.testName}
            </li>
          ))}
        </ul>
      </div>

      <div className="mb-4">
        <h4 className="font-bold mb-2">Schedule: {monitoring.frequency}</h4>
        <p>{monitoring.frequencyDescription}</p>
      </div>

      <div className="bg-red-50 p-3 rounded border border-red-300">
        <h4 className="font-bold text-red-900 mb-2">⚠️ Danger Signs</h4>
        <ul>
          {monitoring.dangerSigns.map(sign => (
            <li key={sign}>{sign}</li>
          ))}
        </ul>
      </div>
    </Alert>
  );
}
```

---

## Error Handling

```typescript
const monitoring = db.labMonitoring.getForMedicine('unknown_id');

if (!monitoring) {
  console.log('No monitoring data available - medicine not in database');
  // Gracefully degrade - don't show monitoring alerts
}

// Or search to check if medicine exists
if (db.labMonitoring.search(searchTerm).length === 0) {
  // Medical not found
}
```

---

## Testing & Development

```typescript
// Get all medicines
const all = db.labMonitoring.getMedicinesRequiringMonitoring();
console.log(`Database covers ${all.length} medicines`);

// Database statistics
const stats = db.labMonitoring.getStats();
console.log(`Total tests documented: ${stats.totalTestSpecifications}`);
console.log(`Total danger signs: ${stats.dangerSignsDocumented}`);
```

---

## Data Files

- **Database**: `src/db/data/labMonitoringDB.json` (13 medicines, 100+ tests, 100+ danger signs)
- **Utilities**: `src/db/utils/labMonitoringUtils.ts` (25+ functions)
- **Integration**: `src/db/service.ts` (labMonitoring namespace)

---

## Rule of Thumb

**✅ USE DATABASE DATA:**

- ✅ "Metformin requires HbA1c and renal function every 3 months"
- ✅ "Watch for muscle pain (lactic acidosis sign)"
- ✅ "Baseline CK needed before starting statin"

**❌ DON'T GUESS:**

- ❌ "This medicine might need monitoring"
- ❌ "Usually doctors order some labs"
- ❌ "You should probably check kidney function"

**If data unavailable:**

- "I don't have specific lab monitoring data for this medicine. Consult your doctor."

---

**Last Updated:** January 2024  
**For Full Guide:** See [LAB_MONITORING_GUIDE.md](LAB_MONITORING_GUIDE.md)
