# Database Layer - AushadhiAI

## Overview

The database layer provides a comprehensive system for managing pharmaceutical data, user information, prescriptions, and drug interactions. It's designed to support AushadhiAI's core features: medicine search, interaction checking, personalized recommendations, and health analytics.

## Architecture

### Directory Structure

```
src/db/
├── models/                 # TypeScript data models
│   ├── index.ts           # Main model exports
│   ├── medicine.ts        # Medicine data models
│   ├── prescription.ts    # Prescription & history models
│   ├── interaction.ts     # Drug interaction models
│   ├── user.ts            # User profile & preferences models
│   └── analytics.ts       # Analytics & reporting models
├── utils/                  # Database utility functions
│   ├── index.ts           # Utility exports
│   ├── medicineUtils.ts   # Medicine querying & management
│   ├── userUtils.ts       # User data & prescription management
│   ├── interactionUtils.ts# Interaction checking & caching
│   └── queryUtils.ts      # Complex queries & aggregations
├── service.ts             # Main database service
└── index.ts               # Layer exports
```

## Core Models

### Medicine

Complete pharmaceutical product information including:

- Generic name, brand names, manufacturer
- Therapeutic classification
- Dosage forms and strengths
- Pricing and availability
- Safety profiles (pregnancy, age-specific, renal/hepatic)
- Side effects and contraindications

### Prescription

User prescription records containing:

- Medicines prescribed
- Dosage and frequency
- Prescriber information
- AI risk analysis
- Interaction flags
- Validation status

### DrugInteraction

Detailed interaction information:

- Severity level (critical, high, moderate, mild)
- Clinical mechanism
- Onset and duration
- Management recommendations
- Lab monitoring requirements

### UserProfile

User health and demographic data:

- Age, gender, weight, height
- Chronic conditions
- Allergies (known and suspected)
- Pregnancy/lactation status
- Smoking and alcohol use
- Renal/hepatic function

### UserPrescriptionHistory

Aggregated user medication data:

- Medication history
- Recurring prescriptions
- Flagged risks
- Usage patterns

## Service API

### Using DatabaseService

```typescript
import { initializeDatabaseService } from '@/db';

// Initialize at app startup
const db = await initializeDatabaseService();

// Access services via namespaced methods
const medicine = await db.medicine.getByID('med_123');
const prescriptions = db.prescription.getUserPrescriptions('user_456');
const interactions = db.interaction.checkMatrix(['med_1', 'med_2', 'med_3']);
```

### Medicine Operations

```typescript
// Search medicines
const results = db.medicine.search({
  name: 'Aspirin',
  therapeuticClass: 'NSAIDs'
});

// Get medicine details
const medicine = db.medicine.getByID('aspirin_500mg');

// Check interactions
const interactions = db.medicine.checkDrugInteractions('aspirin_500mg', [
  'warfarin_5mg',
  'metformin_1000mg'
]);

// Get contraindications
const contraindications = db.medicine.getContraindications('warfarin_5mg', {
  conditions: ['liver_disease'],
  allergies: ['sulfonamides']
});

// Get pregnancy category
const pregnancyInfo = db.medicine.getPregnancyCategory('warfarin_5mg');

// Compare similar medicines
const comparison = db.medicine.compare('aspirin_500mg', [
  'ibuprofen_400mg',
  'naproxen_500mg'
]);
```

### Prescription Management

```typescript
// Create prescription
db.prescription.create({
  id: 'rx_789',
  userID: 'user_456',
  medicines: [...],
  prescribedDate: new Date(),
  // ... other fields
});

// Get user prescriptions
const userRx = db.prescription.getUserPrescriptions('user_456');

// Validate prescription
db.prescription.validate('rx_789', true);

// Get high-risk prescriptions
const highRisk = db.prescription.getHighRisk();
```

### User History & Profile

```typescript
// Initialize user history
const history = db.history.initialize('user_456');

// Add medicine to history
db.history.addMedicine('user_456', 'aspirin_500mg', 'Aspirin');

// Add chronic condition
db.history.addChronicCondition('user_456', 'Type 2 Diabetes');

// Add allergy
db.history.addAllergy('user_456', 'Penicillin', true); // true = confirmed

// Get user profile
const profile = db.profile.get('user_456');

// Check medicine safety for user
const safety = db.profile.checkMedicineSafety('user_456', 'warfarin_5mg', {
  pregnancy: { category: 'X' },
  // ... risk profile
});

// Get user risk factors
const riskFactors = db.profile.getRiskFactors('user_456');
// Result: ['Type 2 Diabetes', 'Penicillin allergy', 'Smoking']
```

### Drug Interaction Analysis

```typescript
// Check interactions between medicines
const interaction = db.interaction.get('aspirin_500mg', 'warfarin_5mg');

// Check matrix of interactions
const allInteractions = db.interaction.checkMatrix([
  'aspirin_500mg',
  'warfarin_5mg',
  'metformin_1000mg'
]);

// Get interactions by severity
const bySeverity = db.interaction.getBySeverity([
  'medicine1',
  'medicine2'
]);
// Result: Map with 'critical', 'high', 'moderate', 'mild' keys

// Calculate interaction risk score
const score = db.interaction.calculateScore([
  'medicine1',
  'medicine2',
  'medicine3'
]); // 0-100

// Get management recommendations
const management = db.interaction.getManagement(interaction);
// Result: { recommendation: '...', action: '...' }

// Get timeline information
const timeline = db.interaction.getTimeline(interaction);
// Result: { onset: '..', duration: '...' }

// Get lab monitoring recommendations
const labMonitoring = db.interaction.getLabMonitoring(interaction);
// Result: ['INR levels', 'Liver function tests', ...]
```

### Analytics & Reporting

```typescript
// Get medication history statistics
const stats = db.query.getMedicationStats('user_456');
// Result: { totalMedicines, totalPrescriptions, mostFrequent... }

// Identify recurring patterns
const patterns = db.query.identifyPatterns('user_456');
// Result: [{ pattern: '...', frequency, consistency... }]

// Analyze polypharmacy
const poly = db.query.analyzePolypharmacy('user_456');
// Result: { totalActiveMedicines, riskLevel, interactionCount... }

// Get high-risk combinations
const riskyCombos = db.query.getHighRiskCombinations('user_456');
// Result: [{ medicines, riskScore, interactions... }]

// Detect medication trends
const trends = db.query.detectTrends('user_456', 6);
// Result: { increasingMedicines, decreasingMedicines... }

// Generate compliance report
const compliance = db.query.generateCompliance('user_456');
// Result: { complianceRate, missedDays, recommendations... }
```

## Utility Functions

### medicineUtils.ts

- `createMedicine()` - Add new medicine to database
- `getMedicineByID()` - Retrieve medicine details
- `searchMedicines()` - Full-text search
- `getMedicineSubstitutes()` - Get therapeutic alternatives
- `checkMedicineDrugInteractions()` - Check specific interactions
- `getMedicineNutrientInteractions()` - Nutrient interactions
- `getMedicineFoodInteractions()` - Food interactions

### userUtils.ts

- `createPrescription()` - Record prescription
- `initializeUserHistory()` - Create user profile history
- `addMedicineToHistory()` - Track medicine usage
- `addRecurringMedicine()` - Mark medicines as recurring
- `addAllergy()` - Record allergies
- `checkMedicineSafety()` - Validate medicine for user
- `getUserRiskFactors()` - Get health risk factors

### interactionUtils.ts

- `createOrUpdateInteraction()` - Store interaction data
- `checkInteractionMatrix()` - Check multiple pairs
- `getInteractionsBySeverity()` - Group by severity
- `calculateInteractionScore()` - Get risk score
- `cacheInteractionCheck()` - Cache results
- `getCachedInteractionCheck()` - Retrieve cached results
- `getLabMonitoringRecommendations()` - Lab tests needed

### queryUtils.ts

- `queryPrescriptions()` - Filter prescriptions
- `getMedicationHistoryStats()` - Usage statistics
- `identifyRecurringPatterns()` - Pattern detection
- `analyzePolypharmacy()` - Polypharmacy analysis
- `detectMedicationTrends()` - Trend detection
- `generateComplianceReport()` - Adherence reporting
- `validatePrescriptionData()` - Data validation

## Usage Examples

### Example 1: Check Medicine Safety for User

```typescript
import { getDatabaseService } from '@/db';

const db = getDatabaseService();

async function checkMedicationsForUser(userID: string, newMedicines: string[]) {
  // Get user profile to assess safety
  const profile = db.profile.get(userID);
  
  const safetyReport = [];
  
  for (const medicineID of newMedicines) {
    // Check for contraindications
    const contraindications = db.medicine.getContraindications(medicineID, {
      conditions: profile.chronicConditions.map(c => c.condition),
      allergies: profile.allergies
    });
    
    // Check pregnancy safety if applicable
    let pregnancyWarnings = [];
    if (profile.pregnancyStatus === 'pregnant') {
      const pregnancyInfo = db.medicine.getPregnancyCategory(medicineID);
      if (pregnancyInfo.category === 'X' || pregnancyInfo.category === 'D') {
        pregnancyWarnings.push(pregnancyInfo.warning);
      }
    }
    
    safetyReport.push({
      medicineID,
      safe: contraindications.length === 0 && pregnancyWarnings.length === 0,
      contraindications,
      pregnancyWarnings
    });
  }
  
  return safetyReport;
}
```

### Example 2: Comprehensive Interaction Check

```typescript
async function comprehensiveInteractionCheck(userID: string, prescribedMedicines: string[]) {
  const db = getDatabaseService();
  
  // Initialize user history if needed
  db.history.initialize(userID);
  
  // Check all interactions
  const allInteractions = db.interaction.checkMatrix(prescribedMedicines);
  const riskScore = db.interaction.calculateScore(prescribedMedicines);
  
  // Get critical interactions
  const criticalInteractions = allInteractions.filter(i => i.severity === 'critical');
  
  // Get user's risk factors
  const userRiskFactors = db.profile.getRiskFactors(userID);
  
  return {
    totalMedicines: prescribedMedicines.length,
    interactionCount: allInteractions.length,
    criticalInteractionCount: criticalInteractions.length,
    overallRiskScore: riskScore,
    userRiskFactors,
    interactions: allInteractions.map(i => ({
      medicines: [i.medicine1ID, i.medicine2ID],
      severity: i.severity,
      management: db.interaction.getManagement(i),
      labMonitoring: db.interaction.getLabMonitoring(i)
    }))
  };
}
```

### Example 3: Patient Medication Analysis

```typescript
async function analyzeMedicationRegimen(userID: string) {
  const db = getDatabaseService();
  
  // Get all prescriptions
  const prescriptions = db.prescription.getUserPrescriptions(userID);
  
  // Analyze polypharmacy
  const polypharmacyAnalysis = db.query.analyzePolypharmacy(userID);
  
  // Get medication trends
  const trends = db.query.detectTrends(userID, 6); // Last 6 months
  
  // Identify recurring patterns
  const patterns = db.query.identifyPatterns(userID);
  
  // Get medication history stats
  const stats = db.query.getMedicationStats(userID);
  
  // Generate compliance report
  const compliance = db.query.generateCompliance(userID);
  
  return {
    polypharmacy: polypharmacyAnalysis,
    trends,
    patterns,
    statistics: stats,
    compliance
  };
}
```

## Performance Considerations

### Caching Strategy

- Interaction checks are cached for 24 hours
- Cache automatically invalidates when interaction data is updated
- Use `clearInteractionCache()` to manually clear caches

### Optimization Tips

1. **Batch operations** - Check multiple interactions at once with `checkInteractionMatrix()`
2. **Use caching** - Leverage interaction cache for repeated checks
3. **Filter early** - Use specific queries rather than full scans
4. **Lazy load** - Load user details only when needed

### Scaling Considerations

- Current implementation uses in-memory storage
- For production, integrate with actual database (Firebase, SQL, etc.)
- Implement pagination for large result sets
- Consider sharding user data by region

## Error Handling

```typescript
import { getDatabaseService } from '@/db';

try {
  const db = getDatabaseService();
  const prescriptions = db.prescription.getUserPrescriptions(userID);
  
  if (!prescriptions || prescriptions.length === 0) {
    console.warn(`No prescriptions found for user ${userID}`);
  }
} catch (error) {
  console.error('Database operation failed:', error);
  // Provide user-friendly error message
}
```

## Best Practices

1. **Always validate user input** - Use `validatePrescriptionData()` before storing
2. **Check consistency** - Use `checkDataConsistency()` after bulk operations
3. **Handle null cases** - Always check if profile/history exists before use
4. **Monitor polypharmacy** - Regularly call `analyzePolypharmacy()`
5. **Track risk trends** - Use `getRiskTimeline()` for monitoring
6. **Cache wisely** - Use cached results for repeated operations
7. **Log important operations** - Especially high-risk actions

## Future Enhancements

- [ ] Real database integration (Firebase, PostgreSQL)
- [ ] Advanced query optimization
- [ ] Full-text search indexing
- [ ] Time-series data for trends
- [ ] Audit logging for compliance
- [ ] Data encryption at rest
- [ ] API rate limiting
- [ ] GraphQL schema generation

## Support & Troubleshooting

### Common Issues

**Q: How do I add a new medicine to the database?**

```typescript
db.medicine.create({
  id: 'new_med_123',
  genericName: 'Aspirin',
  brandNames: ['Bayer', 'Bufferin'],
  // ... other properties
});
```

**Q: How do I track medicine for a user?**

```typescript
db.history.initialize(userID);
db.history.addMedicine(userID, medicineID, medicineName);
```

**Q: How do I check if a medicine is safe during pregnancy?**

```typescript
const pregnancyInfo = db.medicine.getPregnancyCategory(medicineID);
if (pregnancyInfo.category === 'X') {
  // Contraindicated in pregnancy
}
```

---

**Last Updated:** 2024
**Version:** 1.0
**Maintained By:** AushadhiAI Development Team
