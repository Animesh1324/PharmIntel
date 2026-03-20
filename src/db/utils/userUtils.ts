/**
 * Database Utilities - Prescription & User Management
 * Functions for managing prescriptions, user history, and risk tracking
 */

import type { Prescription, UserPrescriptionHistory, UserProfile, AIRiskProfile } from '../models';
import type { RecurringMedicine, FlaggedRisk } from '../models/UserHistory';

// In-memory storage (replace with actual database)
const prescriptionStore: Map<string, Prescription> = new Map();
const userHistoryStore: Map<string, UserPrescriptionHistory> = new Map();
const userProfileStore: Map<string, UserProfile> = new Map();

// ============================================
// 1. PRESCRIPTION MANAGEMENT
// ============================================

/**
 * Create a new prescription record
 */
export function createPrescription(prescription: Prescription): void {
  prescriptionStore.set(prescription.id, { ...prescription });
}

/**
 * Get prescription by ID
 */
export function getPrescriptionByID(prescriptionID: string): Prescription | undefined {
  return prescriptionStore.get(prescriptionID);
}

/**
 * Get all prescriptions for a user
 */
export function getUserPrescriptions(userID: string): Prescription[] {
  return Array.from(prescriptionStore.values()).filter(
    (p) => p.userID === userID
  );
}

/**
 * Update prescription validation status
 */
export function validatePrescription(prescriptionID: string, validated: boolean): void {
  const prescription = prescriptionStore.get(prescriptionID);
  if (prescription) {
    prescription.isValidated = validated;
    prescription.validatedAt = new Date().toISOString();
    prescriptionStore.set(prescriptionID, prescription);
  }
}

/**
 * Get high-risk prescriptions (critical severity interactions)
 */
export function getHighRiskPrescriptions(): Prescription[] {
  return Array.from(prescriptionStore.values()).filter(
    (p) => p.aiAnalysis.riskLevel === 'critical'
  );
}

/**
 * Get recent prescriptions (last N days)
 */
export function getRecentPrescriptions(userID: string, days: number = 30): Prescription[] {
  const cutoffDate = new Date();
  cutoffDate.setDate(cutoffDate.getDate() - days);

  return getUserPrescriptions(userID).filter(
    (p) => new Date(p.created) >= cutoffDate
  );
}

// ============================================
// 2. USER HISTORY MANAGEMENT
// ============================================

/**
 * Create or initialize user history
 */
export function initializeUserHistory(userID: string): UserPrescriptionHistory {
  if (!userHistoryStore.has(userID)) {
    const newHistory: UserPrescriptionHistory = {
      userId: userID,
      totalPrescriptions: 0,
      prescriptionIDs: [],
      recurringMedicines: [],
      medicineHistory: [],
      flaggedRisks: [],
      resolvedRisks: [],
      knownAllergies: [],
      suspectedAllergies: [],
      chronicConditions: [],
      uniqueMedicinesCount: 0,
      lastPrescriptionDate: '',
      firstPrescriptionDate: '',
      created: new Date().toISOString(),
      lastUpdated: new Date().toISOString(),
    };
    userHistoryStore.set(userID, newHistory);
  }

  return userHistoryStore.get(userID)!;
}

/**
 * Get user's prescription history
 */
export function getUserHistory(userID: string): UserPrescriptionHistory | undefined {
  return userHistoryStore.get(userID);
}

/**
 * Add medicine to user's history
 */
export function addMedicineToHistory(
  userID: string,
  medicineID: string,
  medicineName: string
): void {
  const history = initializeUserHistory(userID);

  const existing = history.medicineHistory.find(
    (m) => m.medicineID === medicineID
  );

  if (existing) {
    existing.frequency += 1;
    existing.lastPrescribed = new Date().toISOString();
  } else {
    history.medicineHistory.push({
      medicineID,
      medicineName,
      frequency: 1,
      lastPrescribed: new Date().toISOString(),
    });
  }

  history.uniqueMedicinesCount = history.medicineHistory.length;
  history.lastUpdated = new Date().toISOString();
  userHistoryStore.set(userID, history);
}

/**
 * Track recurring medicine
 */
export function addRecurringMedicine(
  userID: string,
  recurring: RecurringMedicine
): void {
  const history = initializeUserHistory(userID);
  history.recurringMedicines.push(recurring);
  history.lastUpdated = new Date().toISOString();
  userHistoryStore.set(userID, history);
}

/**
 * Get user's recurring medicines
 */
export function getRecurringMedicines(userID: string) {
  const history = getUserHistory(userID);
  return history?.recurringMedicines || [];
}

/**
 * Add flagged risk to user history
 */
export function addFlaggedRisk(userID: string, risk: FlaggedRisk): void {
  const history = initializeUserHistory(userID);
  history.flaggedRisks.push(risk);
  history.lastUpdated = new Date().toISOString();
  userHistoryStore.set(userID, history);
}

/**
 * Resolve a flagged risk
 */
export function resolveRisk(userID: string, riskIndex: number): void {
  const history = getUserHistory(userID);
  if (history && history.flaggedRisks[riskIndex]) {
    const resolvedRisk = history.flaggedRisks.splice(riskIndex, 1)[0];
    if (resolvedRisk) {
      history.resolvedRisks.push(resolvedRisk);
      history.lastUpdated = new Date().toISOString();
      userHistoryStore.set(userID, history);
    }
  }
}

/**
 * Add allergy to user profile
 */
export function addAllergy(userID: string, allergen: string, confirmed: boolean = false): void {
  const history = initializeUserHistory(userID);

  if (confirmed) {
    if (!history.knownAllergies.includes(allergen)) {
      history.knownAllergies.push(allergen);
    }
  } else {
    if (!history.suspectedAllergies.includes(allergen)) {
      history.suspectedAllergies.push(allergen);
    }
  }

  history.lastUpdated = new Date().toISOString();
  userHistoryStore.set(userID, history);
}

/**
 * Add chronic condition
 */
export function addChronicCondition(userID: string, condition: string): void {
  const history = initializeUserHistory(userID);

  if (!history.chronicConditions.includes(condition)) {
    history.chronicConditions.push(condition);
  }

  history.lastUpdated = new Date().toISOString();
  userHistoryStore.set(userID, history);
}

// ============================================
// 3. USER PROFILE MANAGEMENT
// ============================================

/**
 * Create user profile
 */
export function createUserProfile(profile: UserProfile): void {
  userProfileStore.set(profile.id, { ...profile });
}

/**
 * Get user profile
 */
export function getUserProfile(userID: string): UserProfile | undefined {
  return userProfileStore.get(userID);
}

/**
 * Update user health information
 */
export function updateUserHealth(userID: string, healthData: Partial<UserProfile>): void {
  const existingProfile = getUserProfile(userID);

  if (existingProfile) {
    const updatedProfile = { ...existingProfile, ...healthData };
    updatedProfile.lastUpdated = new Date().toISOString();
    userProfileStore.set(userID, updatedProfile);
  }
}

/**
 * Check if user is pregnant or lactating
 */
export function getUserReproductiveStatus(userID: string) {
  const profile = getUserProfile(userID);
  if (!profile) return null;

  return {
    isPregnant: profile.pregnancyStatus === 'pregnant',
    isLactating: profile.pregnancyStatus === 'lactating',
    pregnancyWeek: profile.pregnancyWeek,
  };
}

/**
 * Get user's health risk factors
 */
export function getUserRiskFactors(userID: string) {
  const profile = getUserProfile(userID);
  if (!profile) return [];

  const riskFactors = [];

  if (profile.chronicConditions.length > 0) {
    riskFactors.push(...profile.chronicConditions.map((c) => c.condition));
  }

  if (profile.allergies.length > 0) {
    riskFactors.push(...profile.allergies);
  }

  if (profile.pregnancyStatus === 'pregnant') {
    riskFactors.push('Pregnancy');
  }

  if (profile.pregnancyStatus === 'lactating') {
    riskFactors.push('Lactation');
  }

  if (profile.smokingStatus === 'current') {
    riskFactors.push('Smoking');
  }

  if (profile.alcoholConsumption === 'heavy') {
    riskFactors.push('Heavy alcohol use');
  }

  return riskFactors;
}

// ============================================
// 4. RISK MONITORING UTILITIES
// ============================================

/**
 * Check medicine safety for user
 */
export function checkMedicineSafety(
  userID: string,
  _medicineID: string,
  riskProfile: AIRiskProfile
): { safe: boolean; warnings: string[] } {
  const profile = getUserProfile(userID);
  const warnings: string[] = [];

  if (!profile) {
    return { safe: true, warnings };
  }

  // Pregnancy check
  if (profile.pregnancyStatus === 'pregnant') {
    if (riskProfile.pregnancy.category === 'X') {
      warnings.push('CONTRAINDICATED IN PREGNANCY - Category X');
    } else if (riskProfile.pregnancy.category === 'D') {
      warnings.push('WARNING: Category D - Risk of fetal harm');
    } else if (riskProfile.pregnancy.category === 'C') {
      warnings.push('CAUTION: Limited human data available');
    }
  }

  // Lactation check
  if (profile.pregnancyStatus === 'lactating' && !riskProfile.lactation.safe) {
    warnings.push('WARNING: Not safe during breastfeeding');
  }

  // Age-specific checks
  if (profile.dateOfBirth) {
    const age = new Date().getFullYear() - new Date(profile.dateOfBirth).getFullYear();

    if (age < 12 && riskProfile.ageGroupSafety.pediatric !== 'safe') {
      warnings.push(`WARNING: ${riskProfile.ageGroupSafety.pediatric} for pediatric use`);
    }

    if (age > 65 && riskProfile.ageGroupSafety.geriatric !== 'safe') {
      warnings.push(`WARNING: ${riskProfile.ageGroupSafety.geriatric} for geriatric use`);
    }
  }

  // Condition checks
  if (profile.chronicConditions.some((c) => c.condition.toLowerCase().includes('kidney'))) {
    if (riskProfile.renalImpairment === 'contraindicated') {
      warnings.push('CONTRAINDICATED - Kidney disease present');
    } else if (riskProfile.renalImpairment === 'avoid') {
      warnings.push('WARNING: Avoid in kidney disease');
    }
  }

  return {
    safe: warnings.length === 0 || !warnings.some((w) => w.includes('CONTRAINDICATED')),
    warnings,
  };
}

export default {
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
};
