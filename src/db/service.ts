/**
 * Database Service
 * Main service for interacting with the database layer
 * Coordinates between models, utilities, and actual storage
 */

import * as MedicineUtils from './utils/medicineUtils';
import * as UserUtils from './utils/userUtils';
import * as InteractionUtils from './utils/interactionUtils';
import * as QueryUtils from './utils/queryUtils';
import * as LabMonitoringUtils from './utils/labMonitoringUtils';
import * as DiseaseMappingUtils from './utils/diseaseMappingUtils';
import { logger } from '../utils/logger';

/**
 * Database Service - Main interface for all database operations
 */
export class DatabaseService {
  private initialized: boolean = false;

  /**
   * Initialize the database service
   */
  public async initialize(): Promise<void> {
    if (this.initialized) return;

    // Load sample data or connect to actual database
    this.setupSampleData();

    this.initialized = true;
    logger.info('Database Service initialized');
  }

  /**
   * Setup sample/seed data for development
   */
  private setupSampleData(): void {
    // This would load initial data for development/testing
    // In production, this would connect to actual database
  }

  // ============================================
  // MEDICINE OPERATIONS
  // ============================================

  public medicine = {
    getByID: MedicineUtils.getMedicineByID,
    searchByGenericName: MedicineUtils.searchByGenericName,
    searchByBrandName: MedicineUtils.searchByBrandName,
    searchByDrugClass: MedicineUtils.searchByDrugClass,
    searchByTherapeuticUse: MedicineUtils.searchByTherapeuticUse,
    getOTC: MedicineUtils.getOTCMedicines,
    getPrescription: MedicineUtils.getPrescriptionMedicines,
    searchByStrengthAndForm: MedicineUtils.searchByStrengthAndForm,
    getMedicinesByPharmacopia: MedicineUtils.getMedicinesByPharmacopia,
    getPriceComparison: MedicineUtils.getPriceComparison,
    findCheapestSource: MedicineUtils.findCheapestSource,
    calculateSavings: MedicineUtils.calculateSavings,
    checkDrugInteraction: MedicineUtils.checkDrugInteraction,
    checkMultipleDrugInteractions: MedicineUtils.checkMultipleDrugInteractions,
    checkAlcoholInteraction: MedicineUtils.checkAlcoholInteraction,
    checkFoodInteraction: MedicineUtils.checkFoodInteraction,
    getSideEffects: MedicineUtils.getSideEffects,
    getContraindications: MedicineUtils.getContraindications,
    getMedicineUses: MedicineUtils.getMedicineUses,
    checkStrengthAvailability: MedicineUtils.checkStrengthAvailability,
    checkFormAvailability: MedicineUtils.checkFormAvailability,
  };

  // ============================================
  // PRESCRIPTION OPERATIONS
  // ============================================

  public prescription = {
    create: UserUtils.createPrescription,
    getByID: UserUtils.getPrescriptionByID,
    getUserPrescriptions: UserUtils.getUserPrescriptions,
    validate: UserUtils.validatePrescription,
    getHighRisk: UserUtils.getHighRiskPrescriptions,
    getRecent: UserUtils.getRecentPrescriptions,
  };

  // ============================================
  // USER HISTORY OPERATIONS
  // ============================================

  public history = {
    initialize: UserUtils.initializeUserHistory,
    get: UserUtils.getUserHistory,
    addMedicine: UserUtils.addMedicineToHistory,
    addRecurringMedicine: UserUtils.addRecurringMedicine,
    getRecurringMedicines: UserUtils.getRecurringMedicines,
    addFlaggedRisk: UserUtils.addFlaggedRisk,
    resolveRisk: UserUtils.resolveRisk,
    addAllergy: UserUtils.addAllergy,
    addChronicCondition: UserUtils.addChronicCondition,
  };

  // ============================================
  // USER PROFILE OPERATIONS
  // ============================================

  public profile = {
    create: UserUtils.createUserProfile,
    get: UserUtils.getUserProfile,
    update: UserUtils.updateUserHealth,
    getReproductiveStatus: UserUtils.getUserReproductiveStatus,
    getRiskFactors: UserUtils.getUserRiskFactors,
    checkMedicineSafety: UserUtils.checkMedicineSafety,
  };

  // ============================================
  // DRUG INTERACTION OPERATIONS
  // ============================================

  public interaction = {
    createOrUpdate: InteractionUtils.createOrUpdateInteraction,
    get: InteractionUtils.getInteraction,
    getMedicineInteractions: InteractionUtils.getMedicineInteractions,
    getCritical: InteractionUtils.getCriticalInteractions,
    checkMatrix: InteractionUtils.checkInteractionMatrix,
    getBySeverity: InteractionUtils.getInteractionsBySeverity,
    calculateScore: InteractionUtils.calculateInteractionScore,
    getTimeline: InteractionUtils.getInteractionTimeline,
    getManagement: InteractionUtils.getInteractionManagement,
    getClinicalSignificance: InteractionUtils.getInteractionClinicalSignificance,
    cacheCheck: InteractionUtils.cacheInteractionCheck,
    getCachedCheck: InteractionUtils.getCachedInteractionCheck,
    invalidateCache: InteractionUtils.invalidateInteractionCache,
    clearCache: InteractionUtils.clearInteractionCache,
    getMechanism: InteractionUtils.getInteractionMechanism,
    getEnzymeInfo: InteractionUtils.getEnzymeInteractionInfo,
    getLabMonitoring: InteractionUtils.getLabMonitoringRecommendations,
  };

  // ============================================
  // QUERY & ANALYTICS OPERATIONS
  // ============================================

  public query = {
    prescriptions: QueryUtils.queryPrescriptions,
    prescriptionsByDoctor: QueryUtils.getPrescriptionsByDoctor,
    prescriptionsByTimeframe: QueryUtils.getPrescriptionsByTimeframe,
    medicinesSearch: QueryUtils.searchMedicines,
    medicinesByClass: QueryUtils.getMedicinesByTherapeuticClass,
    getGenericAlternatives: QueryUtils.getGenericAlternatives,
    getBrandVariations: QueryUtils.getBrandVariations,
    getMedicationStats: QueryUtils.getMedicationHistoryStats,
    UsageFrequency: QueryUtils.getMedicineUsageFrequency,
    identifyPatterns: QueryUtils.identifyRecurringPatterns,
    getSeasonalPatterns: QueryUtils.getSeasonalPrescriptionPatterns,
    getRiskTimeline: QueryUtils.getRiskTimeline,
    getHighRiskCombinations: QueryUtils.getHighRiskCombinations,
    getContraindications: QueryUtils.getUserContraindications,
    getAgeWarnings: QueryUtils.getAgeSpecificWarnings,
    compareCosts: QueryUtils.compareGenericBrandCosts,
    compareEffectiveness: QueryUtils.compareMedicineEffectiveness,
    compareManufacturers: QueryUtils.compareManufacturers,
    generateCompliance: QueryUtils.generateComplianceReport,
    getPopulationStats: QueryUtils.getPopulationMedicationStats,
    getTherapeuticDistribution: QueryUtils.getTherapeuticClassDistribution,
    analyzePolypharmacy: QueryUtils.analyzePolypharmacy,
    detectTrends: QueryUtils.detectMedicationTrends,
    identifyPatterns_advanced: QueryUtils.identifyHealthPatterns,
    getCostTrends: QueryUtils.getCostTrends,
    validatePrescription: QueryUtils.validatePrescriptionData,
    checkConsistency: QueryUtils.checkDataConsistency,
    detectDuplicates: QueryUtils.detectDuplicatePrescriptions,
  };

  // ============================================
  // LAB MONITORING OPERATIONS
  // ============================================

  public labMonitoring = {
    getForMedicine: LabMonitoringUtils.getLabMonitoringForMedicine,
    getByName: LabMonitoringUtils.getLabMonitoringByName,
    getForMedicines: LabMonitoringUtils.getLabMonitoringForMedicines,
    getAll: LabMonitoringUtils.getMedicinesRequiringMonitoring,
    getRequiredTests: LabMonitoringUtils.getRequiredTests,
    getRequiredTestNames: LabMonitoringUtils.getRequiredTestNames,
    getFrequency: LabMonitoringUtils.getTestFrequency,
    getBaseline: LabMonitoringUtils.getBaselineTests,
    requiresBaseline: LabMonitoringUtils.requiresBaselineTesting,
    getDangerSigns: LabMonitoringUtils.getDangerSigns,
    formatDangerAlert: LabMonitoringUtils.formatDangerSignsAlert,
    getClinicalReason: LabMonitoringUtils.getClinicalReason,
    isHighRisk: LabMonitoringUtils.isHighRiskPatient,
    getHighRiskFactors: LabMonitoringUtils.getPatientHighRiskFactors,
    generateRecommendation: LabMonitoringUtils.generateMonitoringRecommendation,
    getInteractionMonitoring: LabMonitoringUtils.getInteractionMonitoring,
    checkContraindications: LabMonitoringUtils.checkContraindications,
    generatePatientInstructions: LabMonitoringUtils.generatePatientInstructions,
    generatePrescriberChecklist: LabMonitoringUtils.generatePrescriberChecklist,
    getSimilarMonitoring: LabMonitoringUtils.getMedicinesWithSimilarMonitoring,
    getCombinedRequirements: LabMonitoringUtils.getCombinedMonitoringRequirements,
    getStats: LabMonitoringUtils.getMonitoringCoverageStats,
    search: LabMonitoringUtils.searchMonitoring,
  };

  public diseaseMapping = {
    getForMedicine: DiseaseMappingUtils.getDiseaseMappingForMedicine,
    getByName: DiseaseMappingUtils.getDiseaseMappingByName,
    getForMedicines: DiseaseMappingUtils.getDiseaseMappingForMedicines,
    getAll: DiseaseMappingUtils.getAllMedicinesWithIndications,
    getCommonIndications: DiseaseMappingUtils.getCommonIndications,
    getIndicationsList: DiseaseMappingUtils.getIndicationsList,
    getMechanism: DiseaseMappingUtils.getMechanism,
    getDrugClass: DiseaseMappingUtils.getDrugClass,
    findMedicinesForCondition: DiseaseMappingUtils.findMedicinesForCondition,
    findMedicinesForConditionNames: DiseaseMappingUtils.findMedicinesForConditionNames,
    search: DiseaseMappingUtils.searchDiseaseMapping,
    getAgeRestrictions: DiseaseMappingUtils.getAgeRestrictions,
    isApprovedForAge: DiseaseMappingUtils.isApprovedForAge,
    getPediatricUseInfo: DiseaseMappingUtils.getPediatricUseInfo,
    isPediatricApproved: DiseaseMappingUtils.isPediatricApproved,
    getPediatricIndication: DiseaseMappingUtils.getPediatricIndication,
    getPediatricDosage: DiseaseMappingUtils.getPediatricDosage,
    getPregnancyRisk: DiseaseMappingUtils.getPregnancyRisk,
    getPregnancyCategory: DiseaseMappingUtils.getPregnancyCategory,
    isContraindicatedInPregnancy: DiseaseMappingUtils.isContraindicatedInPregnancy,
    getPregnancyRecommendation: DiseaseMappingUtils.getPregnancyRecommendation,
    formatPregnancyAlert: DiseaseMappingUtils.formatPregnancyAlert,
    getSpecialPopulationInfo: DiseaseMappingUtils.getSpecialPopulationInfo,
    getElderlyConsiderations: DiseaseMappingUtils.getElderlyConsiderations,
    getBreastfeedingSafety: DiseaseMappingUtils.getBreastfeedingSafety,
    getPregnantPopulationGuidance: DiseaseMappingUtils.getPregnantPopulationGuidance,
    generateSpecialPopulationSummary: DiseaseMappingUtils.generateSpecialPopulationSummary,
    getContraindications: DiseaseMappingUtils.getContraindicationsFromDiseaseMapping,
    formatContraindications: DiseaseMappingUtils.formatContraindications,
    isContraindication: DiseaseMappingUtils.isContraindication,
    generateIndicationSummary: DiseaseMappingUtils.generateIndicationSummary,
    generatePrescriberNotes: DiseaseMappingUtils.generatePrescriberNotes,
    generatePatientEducation: DiseaseMappingUtils.generatePatientEducation,
    findMedicinesForPatientCondition: DiseaseMappingUtils.findMedicinesForPatientCondition,
    isMedicineAppropriateForCondition: DiseaseMappingUtils.isMedicineAppropriateForCondition,
    getStats: DiseaseMappingUtils.getDiseaseMappingStats,
    getAllUniqueIndications: DiseaseMappingUtils.getAllUniqueIndications,
    getAllUniqueDrugClasses: DiseaseMappingUtils.getAllUniqueDrugClasses,
  };

  // ============================================
  // UTILITY METHODS
  // ============================================

  /**
   * Health check for database connectivity
   */
  public async healthCheck(): Promise<{
    status: 'healthy' | 'degraded' | 'unhealthy';
    message: string;
  }> {
    try {
      if (!this.initialized) {
        return {
          status: 'degraded',
          message: 'Database service not initialized',
        };
      }

      return {
        status: 'healthy',
        message: 'Database service is operational',
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        message: `Database health check failed: ${error}`,
      };
    }
  }

  /**
   * Get database statistics
   */
  public getStats() {
    return {
      initialized: this.initialized,
      timestamp: new Date().toISOString(),
      cacheStatus: {
        interactionCacheActive: true,
      },
    };
  }

  /**
   * Clear all caches
   */
  public clearAllCaches(): void {
    InteractionUtils.clearInteractionCache();
    logger.info('All database caches cleared');
  }

  /**
   * Reset database (development only)
   */
  public async reset(): Promise<void> {
    logger.warn('Database reset called - clearing all data');
    this.clearAllCaches();
    this.initialized = false;
    await this.initialize();
  }
}

// Create singleton instance
let databaseServiceInstance: DatabaseService | null = null;

/**
 * Get or create database service instance
 */
export function getDatabaseService(): DatabaseService {
  if (!databaseServiceInstance) {
    databaseServiceInstance = new DatabaseService();
  }
  return databaseServiceInstance;
}

/**
 * Initialize database service (called once at app startup)
 */
export async function initializeDatabaseService(): Promise<DatabaseService> {
  const service = getDatabaseService();
  await service.initialize();
  return service;
}

export default getDatabaseService;
