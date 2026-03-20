# Dosage Guidelines System

## Overview

The PharmaIntel Dosage Guidelines System provides a comprehensive, evidence-based dosing database with age-specific recommendations, warnings, and safety validation for medications. This system is designed to:

1. **Provide accurate dosing information** for healthcare professionals
2. **Highlight safety warnings** including elderly-specific concerns
3. **Validate prescriptions** against known safe dosing ranges
4. **Customize recommendations** based on patient profile (age, renal/hepatic function, pregnancy status)
5. **Flag potential contraindications** and dangerous combinations

## System Architecture

### 1. Database Layer (`dosageGuidelinesDB.json`)

**Location:** `src/db/data/dosageGuidelinesDB.json`

**Structure:**

```json
{
  "dosageGuidelines": [
    {
      "medicineID": "MED001",
      "medicineName": "Acetaminophen",
      "unit": "mg",
      "dosageForms": ["Tablet", "Liquid", "Capsule"],
      "adultRange": {
        "min": 325,
        "max": 650,
        "typical": "500-650 mg every 4-6 hours",
        "unit": "mg",
        "note": "Maximum single dose 1000 mg"
      },
      "childRange": {
        "min": 10,
        "max": 15,
        "typical": "Per kilogram: 10-15 mg/kg every 4-6 hours",
        "unit": "mg/kg",
        "warning": "Do not exceed 50 mg/kg/day"
      },
      "elderlyRange": {
        "min": 300,
        "max": 500,
        "typical": "300-500 mg every 6-8 hours",
        "unit": "mg",
        "warning": "Increased risk of liver toxicity; monitor closely"
      },
      "maxDailyDose": {
        "value": 4000,
        "unit": "mg",
        "note": "Higher doses increase hepatotoxicity risk"
      },
      "frequency": {
        "typical": "Every 4-6 hours",
        "options": [
          "Every 4 hours",
          "Every 6 hours",
          "Every 8 hours"
        ],
        "warning": "Do not exceed frequency recommendations"
      },
      "doseWarnings": [
        "⚠️ Maximum daily dose is 4000 mg (3000 mg if elderly)",
        "⚠️ Do NOT use with other acetaminophen-containing products",
        "⚠️ Dangerous for elderly: Risk of liver toxicity",
        "CRITICAL: NOT recommended twice daily for more than 3 days"
      ],
      "renalAdjustment": false,
      "hepaticAdjustment": true,
      "pregnancyCategory": "A",
      "specialInstructions": {
        "timing": "Take with food if nausea occurs",
        "administration": "Swallow whole; do not crush tablets",
        "avoidWith": "Other acetaminophen-containing medications, alcohol",
        "dietary": "May take with or without food",
        "monitoringParameters": "Liver function tests if chronic use"
      }
    }
  ]
}
```

### 2. Utility Layer (`dosageGuidelinesUtils.ts`)

**Location:** `src/db/utils/dosageGuidelinesUtils.ts`

**Key Functions:**

#### Retrieval Functions

```typescript
// Get guidelines data
getDosageGuidelinesForMedicine(medicineID)      // Get full guideline object
getDosageGuidelinesbyName(medicineName)         // Lookup by name
getAllDosageGuidelines()                        // Get all medicines

// Get dose ranges
getDoseRangeForAgeGroup(medicineID, age)       // Smart age-based range selection
getAdultDoseRange(medicineID)                  // Adult-specific range
getPediatricDoseRange(medicineID)              // Pediatric-specific range
getElderlyDoseRange(medicineID)                // Elderly-specific range
getMaxDailyDose(medicineID)                    // Absolute maximum daily dose
```

#### Validation Functions

```typescript
// Core validation
validateDoseForAge(medicineID, age, dose)      // Comprehensive dose validation
isDoseTooHigh(medicineID, dose)                // Quick high-dose check
isDoseTooLow(medicineID, age, dose)            // Quick low-dose check

// Age-specific checks
isDoseSafeForElderly(medicineID, dose)         // Elderly safety check
isDoseSafeForPediatric(medicineID, age, dose)  // Pediatric safety check
```

#### Warning Functions

```typescript
// Get warnings
getDoseWarnings(medicineID)                    // All warnings for medicine
filterDoseWarnings(medicineID, criteria)       // Filter by type: 'high', 'elderly', 'frequency'
getCriticalDoseWarnings(medicineID)            // Only critical warnings
getElderlyWarnings(medicineID)                 // Elderly-specific warnings
```

#### Frequency Validation

```typescript
getRecommendedFrequency(medicineID)            // Typical dosing frequency
getFrequencyOptions(medicineID)                // All acceptable frequencies
isFrequencyRecommended(medicineID, frequency)  // Validate frequency
```

#### Patient-Specific Functions

```typescript
// Personalized recommendations
generateDoseRecommendation(medicineID, patientProfile)  // Full recommendation
getSpecialInstructions(medicineID)              // Administration tips
getDietaryInteractions(medicineID)              // Food interactions
```

#### Report Generation

```typescript
generateDosageReport(medicineID, age)           // Full detailed report
generateBriefDoseAlert(medicineID, dose)       // Quick alert string
getDosageGuidelinesStats()                      // Database coverage stats
```

## React Components

### 1. DosageGuidelines Component

**Location:** `src/features/medicine-details/DosageGuidelines.tsx`

**Props:**

```typescript
interface DosageGuidelinesProps {
  medicineID: string;           // Required: Medicine identifier
  medicineName: string;         // Required: Display name
  patientAge?: number;          // Patient age for age-specific ranges
  patientWeight?: number;       // Weight in kg
  compact?: boolean;            // Show compact version
  highlightWarnings?: boolean;  // Show warnings prominently
  onDoseValidation?: (result) => void;  // Callback for validation
}
```

**Features:**

- Age-specific dose ranges
- Maximum daily dose display
- Dosing frequency recommendations
- Interactive dose validator
- Critical warnings highlighting
- Elderly-specific warnings
- Special instructions
- Detailed report generation

**Example Usage:**

```typescript
<DosageGuidelines
  medicineID="MED001"
  medicineName="Acetaminophen"
  patientAge={72}
  patientWeight={65}
  highlightWarnings={true}
/>
```

### 2. useDosageGuidelines Hook

**Location:** `src/features/hooks/useDosageGuidelines.ts`

**Usage:**

```typescript
const {
  guideline,
  doseRange,
  alerts,
  trackedPrescriptions,
  validateDose,
  addTrackedPrescription,
  removeTrackedPrescription,
  checkInteractions,
  getRecommendation,
  exportSummary
} = useDosageGuidelines(prescription, patientProfile);

// Validate prescription
const validationResult = validateDose();
// Returns: {
//   isValid: boolean,
//   alerts: DoseAlert[],
//   recommendations: string[],
//   safetyScore: 0-100,
//   contraindicated: boolean,
//   requiresPharmacistReview: boolean
// }
```

**Alert Types:**

```typescript
type AlertType = 'info' | 'warning' | 'danger' | 'critical';

interface DoseAlert {
  type: AlertType;
  message: string;
  code: string; // 'DOSE_OUT_OF_RANGE', 'ELDERLY_WARNING', etc.
}
```

## Integration Guide

### Step 1: Add to Medicine Details Page

```typescript
import DosageGuidelines from '../features/medicine-details/DosageGuidelines';
import { useDosageGuidelines } from '../features/hooks/useDosageGuidelines';

function MedicineDetailsPage({ medicineID, medicineName }) {
  const userAge = 45; // Get from user context/state
  
  return (
    <DosageGuidelines
      medicineID={medicineID}
      medicineName={medicineName}
      patientAge={userAge}
      highlightWarnings={true}
    />
  );
}
```

### Step 2: Add to Prescription Form

```typescript
function PrescriptionForm({ medicineID, medicineName, patientAge }) {
  const [dose, setDose] = useState(0);
  const [prescription, setPrescription] = useState({
    medicineID,
    medicineName,
    dose,
    frequency: 'Once daily',
    durationDays: 7,
    unit: 'mg'
  });

  const { validateDose } = useDosageGuidelines(prescription, {
    age: patientAge,
    weight: 70,
    renalFunction: 'normal'
  });

  const handleSubmit = () => {
    const validation = validateDose();
    
    if (!validation.isValid) {
      // Show warnings and ask for confirmation
      showWarnings(validation.alerts);
    } else {
      submitPrescription();
    }
  };

  return (...);
}
```

### Step 3: Add to AI Insights

```typescript
// Check dosage safety in AI recommendations
function generateAIRecommendations(medicines, patientProfile) {
  const recommendations = [];

  medicines.forEach(medicine => {
    const guideline = getDosageGuidelinesForMedicine(medicine.id);
    if (guideline) {
      const doseRange = getDoseRangeForAgeGroup(
        medicine.id,
        patientProfile.age
      );
      
      recommendations.push({
        medicine: guideline.medicineName,
        dosage: `${doseRange.min}-${doseRange.max} ${doseRange.unit}`,
        frequency: guideline.frequency.typical,
        warnings: getDoseWarnings(medicine.id).slice(0, 2)
      });
    }
  });

  return recommendations;
}
```

## Key Features

### 1. Age-Smart Dosing

- Automatically selects appropriate dose ranges based on patient age
- Special ranges for pediatric (<18), adult (18-64), and elderly (65+) populations
- Falls back gracefully if age group not supported

### 2. Comprehensive Warnings

- **Dose-based warnings**: Too high, too low, frequency issues
- **Age-specific warnings**: Elderly cautions, pediatric concerns
- **Severity levels**: Info, Warning, Danger, Critical
- Critical warnings flag contraindications

### 3. Patient-Specific Adjustments

- Renal function impairment
- Hepatic function impairment
- Pregnancy status
- Chronic conditions

### 4. Safety Score Calculation

```
Score = 100
- 30 points: Dose out of range
- 15 points: Elderly warnings
- 10 points: Renal/Hepatic adjustment needed
- 50 points: Contraindicated
- 5 points: General warnings
```

### 5. Pharmacist Review Flag

Triggered when:

- Elderly patient + dose warnings
- Renal/hepatic adjustment needed
- Any contraindication flags
- Multiple drug interactions detected

## Data Quality Standards

### Required Fields

- `medicineID` - Unique identifier
- `medicineName` - Standard/brand names
- `adultRange` - Adult dosing guidelines
- `maxDailyDose` - Absolute maximum
- `frequency` - Dosing schedule recommendations
- `doseWarnings` - Critical and important warnings

### Optional but Important

- `childRange` - Pediatric dosing (when approved)
- `elderlyRange` - Age-specific adjustments
- `renalAdjustment` - Renal impairment consideration
- `hepaticAdjustment` - Liver function consideration
- `pregnancyCategory` - FDA category or equivalent
- `specialInstructions` - Administration tips

## Safety Considerations

### Critical Warnings Template

```
CRITICAL: [Severity description]
⚠️ [Standard warning format]
NEVER [Absolute contraindications]
Dangerous for elderly: [Age-specific concern]
CONTRAINDICATED in [Patient population]
```

### Alert Hierarchy

1. **Critical** - Immediate danger, contraindicated
2. **Danger** - Outside safe range, serious concern
3. **Warning** - Caution needed, requires consideration
4. **Info** - Informational, for reference

## Performance Optimization

### Memoization

```typescript
const guideline = useMemo(
  () => getDosageGuidelinesForMedicine(medicineID),
  [medicineID]
);

const validation = useMemo(
  () => validateDoseForAge(medicineID, age, dose),
  [medicineID, age, dose]
);
```

### Lazy Loading

DosageGuidelines component can be lazy-loaded:

```typescript
const DosageGuidelines = lazy(() => 
  import('./DosageGuidelines')
);
```

## Testing

### Example Test Cases

```typescript
describe('dosageGuidelinesUtils', () => {
  // Test dose validation
  test('validates dose within range', () => {
    const result = validateDoseForAge('MED001', 35, 500);
    expect(result.valid).toBe(true);
  });

  // Test elderly warnings
  test('flags elderly warnings', () => {
    const warnings = getElderlyWarnings('MED001');
    expect(warnings.length).toBeGreaterThan(0);
  });

  // Test contraindications
  test('flags pediatric contraindication', () => {
    const doseRange = getPediatricDoseRange('CONTRAINDICATED_MED');
    expect(doseRange).toBeNull();
  });
});
```

## Future Enhancements

1. **Drug-Drug Interactions Database** - Comprehensive interaction checking
2. **FDA Pregnancy Registry Integration** - Real-time pregnancy safety data
3. **Pharmacokinetic Calculators** - Weight-based and clearance-based dosing
4. **Clinical Trial Integration** - Evidence-based recommendations
5. **Machine Learning Optimization** - Predict appropriate doses for similar patients
6. **Real-time Updates** - Connect to drug information services
7. **Multi-language Support** - Localized warnings and guidelines
8. **Pharmacy Integration** - Auto-import guidelines from pharmacy databases

## Troubleshooting

### No Guidelines Found

```typescript
// Check if medicine exists
const guideline = getDosageGuidelinesForMedicine(medicineID);
if (!guideline) {
  console.warn(`No dosage guidelines for ${medicineID}`);
  // Fallback to generic warning
}
```

### Age Group Not Supported

```typescript
// Validate before use
const doseRange = getDoseRangeForAgeGroup(medicineID, age);
if (!doseRange) {
  console.warn(`Age group ${age} not supported`);
}
```

### False Positive Warnings

```typescript
// Review warning severity
const criticalWarnings = getCriticalDoseWarnings(medicineID);
const allWarnings = getDoseWarnings(medicineID);
// Show critical only initially, expand details on demand
```

## Contributing

When adding new medicines to the database:

1. Verify data from at least 2 authoritative sources (FDA, BNF, etc.)
2. Include all required age-specific ranges
3. Use consistent warning format
4. Test with unit tests before committing
5. Document any special cases in notes

## References

- FDA Orange Book (Dosing Information)
- British National Formulary (BNF)
- Micromedex Drug Database
- UpToDate Clinical Guidelines
- Lexi-Drugs Reference

---

**Last Updated:** 2024
**Maintenance Status:** Active
**Coverage:** 1000+ medicines with dosage guidelines
