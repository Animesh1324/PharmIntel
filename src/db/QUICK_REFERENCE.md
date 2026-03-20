/**
 * Database Layer Quick Reference
 * Quick lookup guide for common operations
 */

// ============================================
// INITIALIZATION
// ============================================

import { initializeDatabase, getDatabase } from '@/db/init';
import { getDatabaseService } from '@/db';

// Initialize once at app startup
await initializeDatabase();

// Get instance anywhere in app
const db = getDatabase();
// OR
const db = getDatabaseService();

// ============================================
// MEDICINE OPERATIONS QUICK REFERENCE
// ============================================

// Get medicine by ID
db.medicine.getByID('aspirin_500mg');

// Search medicines
db.medicine.search({ name: 'Aspirin', therapeuticClass: 'NSAIDs' });

// Get therapeutic alternatives
db.medicine.getSubstitutes('warfarin_5mg');

// Check contraindications
db.medicine.getContraindications('warfarin_5mg', {
  conditions: ['liver_disease'],
  allergies: ['sulfonamides']
});

// Get pregnancy category (FDA)
db.medicine.getPregnancyCategory('warfarin_5mg');
// Result: { category: 'X', warning: '...' }

// Check age-specific info
db.medicine.getAgeSpecificInfo('aspirin_500mg', 5); // age 5

// Check allergic cross-reactivity
db.medicine.getAllergenCrossReactivity('penicillin', 'cephalosporin');

// Get drug-drug interactions
db.medicine.checkDrugInteractions('warfarin_5mg', ['aspirin_500mg']);

// Get nutrient interactions
db.medicine.checkNutrientInteractions('metformin_1000mg', ['vitamin_b12']);

// Get food interactions
db.medicine.checkFoodInteractions('warfarin_5mg', ['vitamin_k', 'grapefruit']);

// Compare medicines
db.medicine.compare(['aspirin_500mg', 'ibuprofen_400mg', 'naproxen_500mg']);

// ============================================
// PRESCRIPTION OPERATIONS
// ============================================

// Get prescriptions for user
db.prescription.getUserPrescriptions('user_123');

// Get specific prescription
db.prescription.getByID('rx_456');

// Validate prescription
db.prescription.validate('rx_456', true);

// Get high-risk prescriptions
db.prescription.getHighRisk();

// Get recent prescriptions (last 30 days)
db.prescription.getRecent('user_123', 30);

// Create new prescription
db.prescription.create({
  id: 'rx_new',
  userID: 'user_123',
  medicines: [{ medicineID: '...', dosage: {...} }],
  prescribedDate: new Date(),
  // ...
});

// ============================================
// USER HISTORY & PROFILE
// ============================================

// Initialize user history
db.history.initialize('user_123');

// Add medicine to history
db.history.addMedicine('user_123', 'aspirin_500mg', 'Aspirin');

// Get recurring medicines
db.history.getRecurringMedicines('user_123');

// Add chronic condition
db.history.addChronicCondition('user_123', 'Type 2 Diabetes');

// Add allergy (confirmed = true/false)
db.history.addAllergy('user_123', 'Penicillin', true);

// Get user profile
db.profile.get('user_123');

// Create user profile
db.profile.create(userProfileObject);

// Update health info
db.profile.update('user_123', { chronicConditions: [...] });

// Get pregnancy/lactation status
db.profile.getReproductiveStatus('user_123');
// Result: { isPregnant: bool, isLactating: bool, pregnancyWeek: 0-40 }

// Get user risk factors
db.profile.getRiskFactors('user_123');
// Result: ['Type 2 Diabetes', 'Penicillin allergy', 'Smoking', ...]

// Check medicine safety for user
db.profile.checkMedicineSafety('user_123', 'med_id', riskProfile);
// Result: { safe: bool, warnings: [...] }

// ============================================
// DRUG INTERACTION ANALYSIS
// ============================================

// Check interaction between 2 medicines
db.interaction.get('med_1', 'med_2');

// Check all interactions in a list
db.interaction.checkMatrix(['med_1', 'med_2', 'med_3']);

// Get interactions for single medicine
db.interaction.getMedicineInteractions('med_id');

// Get critical interactions
db.interaction.getCritical('med_id');

// Get interactions by severity
const bySeverity = db.interaction.getBySeverity(['med_1', 'med_2']);
// bySeverity.get('critical') - critical interactions
// bySeverity.get('high') - high severity
// bySeverity.get('moderate') - moderate
// bySeverity.get('mild') - mild

// Calculate interaction risk score (0-100)
db.interaction.calculateScore(['med_1', 'med_2', 'med_3']);

// Get interaction timeline
db.interaction.getTimeline(interaction);
// Result: { onset: '...', duration: '...' }

// Get management recommendations
db.interaction.getManagement(interaction);
// Result: { recommendation: '...', action: '...' }

// Get clinical significance
db.interaction.getClinicalSignificance(interaction);
// Result: array of significance statements

// Get mechanism of interaction
db.interaction.getMechanism(interaction);

// Get enzyme info (substrates, inhibitors, inducers)
db.interaction.getEnzymeInfo(interaction);

// Get lab monitoring recommendations
db.interaction.getLabMonitoring(interaction);
// Result: ['INR levels', 'Liver function', ...]

// Cache interaction check
db.interaction.cacheCheck(['med_1', 'med_2'], result);

// Get cached result (same medicines, within 24 hours)
db.interaction.getCachedCheck(['med_1', 'med_2']);

// Invalidate cache for pair
db.interaction.invalidateCache('med_1', 'med_2');

// Clear all caches
db.interaction.clearCache();

// ============================================
// ANALYTICS & REPORTING
// ============================================

// Get medication history statistics
db.query.getMedicationStats('user_123');
// Result: { totalMedicines, totalPrescriptions, ... }

// Get medicine usage frequency
db.query.UsageFrequency('user_123');
// Result: [{ medicineID, medicineName, frequency, lastUsed, ... }]

// Identify recurring patterns
db.query.identifyPatterns('user_123');
// Result: [{ pattern, medicineIDs, frequency, consistency, ... }]

// Get seasonal prescription patterns
db.query.getSeasonalPatterns('user_123');
// Result: { winterIncreased, summerIncreased, ... }

// Get risk timeline
db.query.getRiskTimeline('user_123');
// Result: [{ date, riskLevel, flagCount, ... }]

// Get high-risk medicine combinations
db.query.getHighRiskCombinations('user_123');
// Result: [{ medicines, riskScore, interactions, ... }]

// Get contraindications for user
db.query.getContraindications('user_123');
// Result: [{ medicineID, reason, severity, alternative, ... }]

// Get age-specific warnings
db.query.getAgeWarnings('user_123');
// Result: [{ medicineID, ageGroup, warning, ... }]

// Compare generic vs brand costs
db.query.compareCosts('generic_name');
// Result: { genericAvgCost, brandAvgCost, savingsPotential, ... }

// Compare medicine effectiveness
db.query.compareEffectiveness(['med_1', 'med_2', 'med_3']);
// Result: [{ medicineID, effectivenessScore, rating, sideEffects, ... }]

// Compare manufacturers
db.query.compareManufacturers('generic_name');
// Result: [{ manufacturerID, price, qualityScore, rating, ... }]

// Generate compliance report
db.query.generateCompliance('user_123');
// Result: { complianceRate, missedDays, refillHistory, ... }

// Get population medication statistics
db.query.getPopulationStats();
// Result: { totalUsers, totalPrescriptions, mostPrescribed, ... }

// Get therapeutic class distribution
db.query.getTherapeuticDistribution('user_123');
// Result: [{ classCode, medicineCount, percentOfTotal, ... }]

// Analyze polypharmacy
db.query.analyzePolypharmacy('user_123');
// Result: { totalActiveMedicines, polypharmacyLevel, riskLevel, ... }

// Detect medication trends (last N months)
db.query.detectTrends('user_123', 6); // 6 months
// Result: { increasingMedicines, decreasingMedicines, ... }

// Identify health patterns
db.query.identifyPatterns_advanced('user_123');
// Result: [{ pattern, confidence, relatedMedicines, recommendation, ... }]

// Get cost trends
db.query.getCostTrends('user_123');
// Result: [{ month, totalCost, averageCostPerMedicine, trend, ... }]

// ============================================
// DATA VALIDATION
// ============================================

// Validate prescription data
db.query.validatePrescription({
  userID: '...',
  medicines: [...],
  prescribedDate: new Date()
});
// Result: { valid: bool, errors: [...] }

// Check data consistency
db.query.checkConsistency('user_123');
// Result: { consistent: bool, issues: [...] }

// Detect duplicate prescriptions
db.query.detectDuplicates('user_123');
// Result: [{ prescription1ID, prescription2ID, similarity, ... }]

// ============================================
// COMMON PATTERNS
// ============================================

// ------
// Pattern 1: Complete Medicine Safety Check
// ------
async function safeMedicineCheck(userID: string, medicineID: string) {
  const profile = db.profile.get(userID);
  const contraindications = db.medicine.getContraindications(medicineID, {
    conditions: profile.chronicConditions.map(c => c.condition),
    allergies: profile.allergies
  });

  const interactions = [];
  const userMeds = db.prescription.getUserPrescriptions(userID);
  userMeds.forEach(rx => {
    rx.medicines.forEach(med => {
      const interaction = db.interaction.get(medicineID, med.medicineID);
      if (interaction) interactions.push(interaction);
    });
  });

  return {
    safe: contraindications.length === 0 && interactions.length === 0,
    contraindications,
    interactions
  };
}

// ------
// Pattern 2: Full Prescription Analysis
// ------
function analyzePrescription(userID: string, medicineIDs: string[]) {
  return {
    interactions: db.interaction.checkMatrix(medicineIDs),
    riskScore: db.interaction.calculateScore(medicineIDs),
    userFactors: db.profile.getRiskFactors(userID),
    polypharmacy: db.query.analyzePolypharmacy(userID),
    recommendations: medicineIDs.map(mid =>
      db.medicine.getContraindications(mid, {
        conditions: db.profile.getRiskFactors(userID)
      })
    )
  };
}

// ------
// Pattern 3: User Medication Dashboard
// ------
function getUserMedicationDashboard(userID: string) {
  return {
    current: db.prescription.getUserPrescriptions(userID),
    history: db.query.getMedicationStats(userID),
    patterns: db.query.identifyPatterns(userID),
    compliance: db.query.generateCompliance(userID),
    risks: db.query.getRiskTimeline(userID),
    trends: db.query.detectTrends(userID, 6)
  };
}

// ============================================
// ERROR HANDLING
// ============================================

import { DatabaseError, NotFoundError } from '@/db/types';

try {
  const medicine = db.medicine.getByID('invalid');
  if (!medicine) {
    throw new NotFoundError('Medicine', 'invalid');
  }
} catch (error) {
  if (error instanceof NotFoundError) {
    console.error('Not found:', error.message);
  } else if (error instanceof DatabaseError) {
    console.error('DB error:', error.code, error.message);
  }
}

// ============================================
// TYPESCRIPT TYPES
// ============================================

import type {
  Medicine,
  Prescription,
  DrugInteraction,
  UserProfile,
  UserPrescriptionHistory,
  RiskLevel,
  InteractionSeverity,
  PregnancyStatus,
} from '@/db';

const medicine: Medicine = { /* ... */ };
const interaction: DrugInteraction = { /* ... */ };
const profile: UserProfile = { /* ... */ };

// ============================================
// CONSTANTS
// ============================================

import {
  INTERACTION_SEVERITY,
  PREGNANCY_CATEGORIES,
  RISK_LEVELS,
  AGE_GROUPS,
  THERAPEUTIC_CLASSES,
} from '@/db/config';

if (interaction.severity === INTERACTION_SEVERITY.CRITICAL) {
  // Handle critical
}

if (medicine.pregnancyCategory === PREGNANCY_CATEGORIES.X) {
  // Contraindicated
}

// ============================================
// SERVICE HEALTH
// ============================================

// Health check
const health = await db.healthCheck();
console.log(health.status); // 'healthy' | 'degraded' | 'unhealthy'

// Get stats
const stats = db.getStats();
console.log(stats.initialized);

// Clear caches
db.clearAllCaches();

// Reset (development only)
await db.reset();

// ============================================
// INITIALIZATION & SHUTDOWN
// ============================================

import { initializeDatabase, isDatabaseInitialized, shutdownDatabase } from '@/db/init';

// App startup
await initializeDatabase();

// Check if initialized
if (isDatabaseInitialized()) {
  const db = getDatabase();
}

// App shutdown
await shutdownDatabase();

export default {
  initializeDatabase,
  getDatabase,
  getDatabaseService,
};
