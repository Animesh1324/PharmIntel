/**
 * Database Layer - Main Index
 * Centralized exports for all database layer functionality
 */

// Export all models
export * from './models';

// Export database service
export {
  DatabaseService,
  getDatabaseService,
  initializeDatabaseService,
} from './service';

// Export all utilities
export * from './utils';

// Export convenience functions
export {
  getMedicineByID,
  searchByGenericName,
  searchByBrandName,
  searchByDrugClass,
  searchByTherapeuticUse,
  getOTCMedicines,
  getPrescriptionMedicines,
  searchByStrengthAndForm,
  getMedicinesByPharmacopia,
  getPriceComparison,
  findCheapestSource,
  calculateSavings,
  checkDrugInteraction,
  checkMultipleDrugInteractions,
  checkAlcoholInteraction,
  checkFoodInteraction,
  getSideEffects,
  getContraindications,
  getMedicineUses,
  checkStrengthAvailability,
  checkFormAvailability,
} from './utils/medicineUtils';

export {
  createPrescription,
  getPrescriptionByID,
  getUserPrescriptions,
  validatePrescription,
  getHighRiskPrescriptions,
  getRecentPrescriptions,
  initializeUserHistory,
  getUserHistory,
  addMedicineToHistory,
  addRecurringMedicine,
  getRecurringMedicines,
  addFlaggedRisk,
  resolveRisk,
  addAllergy,
  addChronicCondition,
  createUserProfile,
  getUserProfile,
  updateUserHealth,
  getUserReproductiveStatus,
  getUserRiskFactors,
  checkMedicineSafety,
} from './utils/userUtils';

export {
  createOrUpdateInteraction,
  getInteraction,
  getMedicineInteractions,
  getCriticalInteractions,
  checkInteractionMatrix,
  getInteractionsBySeverity,
  calculateInteractionScore,
  getInteractionTimeline,
  getInteractionManagement,
  getInteractionClinicalSignificance,
  cacheInteractionCheck,
  getCachedInteractionCheck,
  invalidateInteractionCache,
  clearInteractionCache,
  getInteractionMechanism,
  getEnzymeInteractionInfo,
  getLabMonitoringRecommendations,
} from './utils/interactionUtils';

export {
  queryPrescriptions,
  getPrescriptionsByDoctor,
  getPrescriptionsByTimeframe,
  searchMedicines as searchMedicinesQuery,
  getMedicinesByTherapeuticClass,
  getGenericAlternatives,
  getBrandVariations,
  getMedicationHistoryStats,
  getMedicineUsageFrequency,
  identifyRecurringPatterns,
  getSeasonalPrescriptionPatterns,
  getRiskTimeline,
  getHighRiskCombinations,
  getUserContraindications,
  getAgeSpecificWarnings,
  compareGenericBrandCosts,
  compareMedicineEffectiveness,
  compareManufacturers,
  generateComplianceReport,
  getPopulationMedicationStats,
  getTherapeuticClassDistribution,
  analyzePolypharmacy,
  detectMedicationTrends,
  identifyHealthPatterns,
  getCostTrends,
  validatePrescriptionData,
  checkDataConsistency,
  detectDuplicatePrescriptions,
} from './utils/queryUtils';
