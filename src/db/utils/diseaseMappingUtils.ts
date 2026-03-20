/**
 * Disease Mapping Utilities
 * Database functions for managing disease indications and usage restrictions
 * Provides context for WHY medicines are prescribed
 */

import diseaseMappingDB from '../data/diseaseMappingDB.json';

export interface DiseaseMapping {
  medicineID: string;
  medicineName: string;
  drugClass: string;
  commonIndications: string[];
  mechanism: string;
  ageRestrictions: {
    minimumAge: number | string | null;
    maximumAge: number | null;
    notes: string;
  };
  pediatricUse: {
    approved: boolean;
    minimumAge: number | string;
    indication: string;
    dosage: string;
  };
  pregnancyRisk: {
    category: string;
    explanation: string;
    recommendation: string;
  };
  contraindications: string[];
  specialPopulations: {
    elderly: string;
    pregnant: string;
    breastfeeding: string;
  };
  brands?: string[];
}

// ============================================
// 1. DISEASE MAPPING RETRIEVAL
// ============================================

/**
 * Get disease mapping for a medicine by ID
 */
export function getDiseaseMappingForMedicine(
  medicineID: string
): DiseaseMapping | null {
  const record = diseaseMappingDB.diseaseMappings.find(
    (m) => m.medicineID === medicineID
  );
  return record || null;
}

/**
 * Get disease mapping by medicine name
 */
export function getDiseaseMappingByName(
  medicineName: string
): DiseaseMapping | null {
  const record = diseaseMappingDB.diseaseMappings.find(
    (m) =>
      m.medicineName.toLowerCase() === medicineName.toLowerCase() ||
      (m.brands && m.brands.some((b) => b.toLowerCase() === medicineName.toLowerCase()))
  );
  return record || null;
}

/**
 * Get disease mappings for multiple medicines
 */
export function getDiseaseMappingForMedicines(
  medicineIDs: string[]
): DiseaseMapping[] {
  return medicineIDs
    .map((id) => getDiseaseMappingForMedicine(id))
    .filter((m) => m !== null) as DiseaseMapping[];
}

/**
 * Get all medicines with available disease mappings
 */
export function getAllMedicinesWithIndications(): DiseaseMapping[] {
  return diseaseMappingDB.diseaseMappings;
}

// ============================================
// 2. COMMON INDICATIONS RETRIEVAL
// ============================================

/**
 * Get common indications for a medicine
 */
export function getCommonIndications(medicineID: string): string[] {
  const mapping = getDiseaseMappingForMedicine(medicineID);
  return mapping?.commonIndications || [];
}

/**
 * Get indication names as CSV string
 */
export function getIndicationsList(medicineID: string): string {
  const indications = getCommonIndications(medicineID);
  return indications.join(', ');
}

/**
 * Get mechanism of action
 */
export function getMechanism(medicineID: string): string | null {
  const mapping = getDiseaseMappingForMedicine(medicineID);
  return mapping?.mechanism || null;
}

/**
 * Get drug class/category
 */
export function getDrugClass(medicineID: string): string | null {
  const mapping = getDiseaseMappingForMedicine(medicineID);
  return mapping?.drugClass || null;
}

// ============================================
// 3. SEARCH BY INDICATION
// ============================================

/**
 * Find all medicines for a specific condition
 * Searches across all indications
 */
export function findMedicinesForCondition(condition: string): DiseaseMapping[] {
  const searchTerm = condition.toLowerCase();
  return diseaseMappingDB.diseaseMappings.filter((med) =>
    med.commonIndications.some((indication) =>
      indication.toLowerCase().includes(searchTerm)
    )
  );
}

/**
 * Find medicines by indication - returns just the medicine names
 */
export function findMedicinesForConditionNames(condition: string): string[] {
  const medicines = findMedicinesForCondition(condition);
  return medicines.map((m) => m.medicineName);
}

/**
 * Search full text in disease mapping
 */
export function searchDiseaseMapping(query: string): DiseaseMapping[] {
  const searchTerm = query.toLowerCase();
  return diseaseMappingDB.diseaseMappings.filter((med) => {
    return (
      med.medicineName.toLowerCase().includes(searchTerm) ||
      med.drugClass.toLowerCase().includes(searchTerm) ||
      med.commonIndications.some((ind) => ind.toLowerCase().includes(searchTerm)) ||
      med.contraindications.some((contra) => contra.toLowerCase().includes(searchTerm)) ||
      (med.brands && med.brands.some((b) => b.toLowerCase().includes(searchTerm)))
    );
  });
}

// ============================================
// 4. AGE RESTRICTIONS & PEDIATRIC USE
// ============================================

/**
 * Get age restrictions for a medicine
 */
export function getAgeRestrictions(medicineID: string) {
  const mapping = getDiseaseMappingForMedicine(medicineID);
  return mapping?.ageRestrictions || null;
}

/**
 * Check if medicine is approved for a specific age
 */
export function isApprovedForAge(medicineID: string, ageInYears: number): boolean {
  const mapping = getDiseaseMappingForMedicine(medicineID);
  if (!mapping) return false;

  const restrictions = mapping.ageRestrictions;
  
  // Check minimum age
  if (typeof restrictions.minimumAge === 'number' && ageInYears < restrictions.minimumAge) {
    return false;
  }

  // Check maximum age
  if (restrictions.maximumAge !== null && ageInYears > restrictions.maximumAge) {
    return false;
  }

  return true;
}

/**
 * Get pediatric use information
 */
export function getPediatricUseInfo(medicineID: string) {
  const mapping = getDiseaseMappingForMedicine(medicineID);
  return mapping?.pediatricUse || null;
}

/**
 * Check if medicine has pediatric approval
 */
export function isPediatricApproved(medicineID: string): boolean {
  const pedInfo = getPediatricUseInfo(medicineID);
  return pedInfo?.approved || false;
}

/**
 * Get pediatric indication
 */
export function getPediatricIndication(medicineID: string): string | null {
  const pedInfo = getPediatricUseInfo(medicineID);
  return pedInfo?.indication || null;
}

/**
 * Get pediatric dosage information
 */
export function getPediatricDosage(medicineID: string): string | null {
  const pedInfo = getPediatricUseInfo(medicineID);
  return pedInfo?.dosage || null;
}

// ============================================
// 5. PREGNANCY RISK ASSESSMENT
// ============================================

/**
 * Get pregnancy risk information
 */
export function getPregnancyRisk(medicineID: string) {
  const mapping = getDiseaseMappingForMedicine(medicineID);
  return mapping?.pregnancyRisk || null;
}

/**
 * Get FDA pregnancy category
 */
export function getPregnancyCategory(medicineID: string): string | null {
  const risk = getPregnancyRisk(medicineID);
  return risk?.category || null;
}

/**
 * Check if medicine is contraindicated in pregnancy
 */
export function isContraindicatedInPregnancy(medicineID: string): boolean {
  const category = getPregnancyCategory(medicineID);
  // Category D and X are contraindicated
  return (category === 'D' || category === 'X' || category?.includes('X') || category?.includes('D')) ?? false;
}

/**
 * Get pregnancy safety recommendation
 */
export function getPregnancyRecommendation(medicineID: string): string | null {
  const risk = getPregnancyRisk(medicineID);
  return risk?.recommendation || null;
}

/**
 * Generate pregnancy safety alert
 */
export function formatPregnancyAlert(medicineID: string): string {
  const mapping = getDiseaseMappingForMedicine(medicineID);
  if (!mapping) return '';

  const risk = mapping.pregnancyRisk;
  const alert = `⚠️ PREGNANCY SAFETY: ${mapping.medicineName}
Category: ${risk.category}
${risk.explanation}
Recommendation: ${risk.recommendation}`;

  return alert;
}

// ============================================
// 6. SPECIAL POPULATIONS
// ============================================

/**
 * Get special population information
 */
export function getSpecialPopulationInfo(medicineID: string) {
  const mapping = getDiseaseMappingForMedicine(medicineID);
  return mapping?.specialPopulations || null;
}

/**
 * Get elderly population guidance
 */
export function getElderlyConsiderations(medicineID: string): string | null {
  const info = getSpecialPopulationInfo(medicineID);
  return info?.elderly || null;
}

/**
 * Get breastfeeding safety information
 */
export function getBreastfeedingSafety(medicineID: string): string | null {
  const info = getSpecialPopulationInfo(medicineID);
  return info?.breastfeeding || null;
}

/**
 * Get pregnant population guidance (separate from pregnancy risk)
 */
export function getPregnantPopulationGuidance(medicineID: string): string | null {
  const info = getSpecialPopulationInfo(medicineID);
  return info?.pregnant || null;
}

/**
 * Generate special population summary
 */
export function generateSpecialPopulationSummary(medicineID: string): string {
  const mapping = getDiseaseMappingForMedicine(medicineID);
  if (!mapping) return '';

  const sp = mapping.specialPopulations;
  return `SPECIAL POPULATIONS - ${mapping.medicineName}
=====================================

ELDERLY:
${sp.elderly}

PREGNANCY:
${sp.pregnant}

BREASTFEEDING:
${sp.breastfeeding}`;
}

// ============================================
// 7. CONTRAINDICATIONS
// ============================================

/**
 * Get contraindications for a medicine from disease mapping
 */
export function getContraindicationsFromDiseaseMapping(medicineID: string): string[] {
  const mapping = getDiseaseMappingForMedicine(medicineID);
  return mapping?.contraindications || [];
}

/**
 * Format contraindications as readable text
 */
export function formatContraindications(medicineID: string): string {
  const mapping = getDiseaseMappingForMedicine(medicineID);
  if (!mapping) return '';

  const items = mapping.contraindications.map((c) => `• ${c}`).join('\n');
  return `⚠️ CONTRAINDICATIONS - ${mapping.medicineName}
====================================
${items}`;
}

/**
 * Check if a condition is a contraindication
 */
export function isContraindication(medicineID: string, condition: string): boolean {
  const contraindications = getContraindicationsFromDiseaseMapping(medicineID);
  return contraindications.some((c: string) =>
    c.toLowerCase().includes(condition.toLowerCase())
  );
}

// ============================================
// 8. RECOMMENDATION GENERATION
// ============================================

/**
 * Generate comprehensive indication summary
 */
export function generateIndicationSummary(medicineID: string): string {
  const mapping = getDiseaseMappingForMedicine(medicineID);
  if (!mapping) return 'No indication data available';

  let summary = `INDICATION SUMMARY: ${mapping.medicineName}
=====================================

DRUG CLASS: ${mapping.drugClass}

MECHANISM OF ACTION:
${mapping.mechanism}

PRIMARY INDICATIONS:
${mapping.commonIndications.map((ind) => `• ${ind}`).join('\n')}`;

  // Add age information
  if (mapping.ageRestrictions.minimumAge || mapping.ageRestrictions.maximumAge) {
    summary += `\n\nAGE RESTRICTIONS:
${mapping.ageRestrictions.notes}`;
  }

  // Add pediatric info if applicable
  if (mapping.pediatricUse.approved) {
    summary += `\n\nPEDIATRIC USE:
Minimum Age: ${mapping.pediatricUse.minimumAge}
Indication: ${mapping.pediatricUse.indication}
Dosage: ${mapping.pediatricUse.dosage}`;
  }

  return summary;
}

/**
 * Generate prescriber notes with all key information
 */
export function generatePrescriberNotes(medicineID: string): string {
  const mapping = getDiseaseMappingForMedicine(medicineID);
  if (!mapping) return '';

  let notes = `PRESCRIBER NOTES: ${mapping.medicineName}
==========================================

INDICATIONS:
${mapping.commonIndications.map((ind) => `✓ ${ind}`).join('\n')}

MECHANISM:
${mapping.mechanism}

CRITICAL CHECKS BEFORE PRESCRIBING:
Contraindications:
${mapping.contraindications.map((c) => `✗ ${c}`).join('\n')}

PREGNANCY SAFETY:
${mapping.pregnancyRisk.category} - ${mapping.pregnancyRisk.explanation}
Action: ${mapping.pregnancyRisk.recommendation}

SPECIAL POPULATIONS:
Elderly: ${mapping.specialPopulations.elderly}
Breastfeeding: ${mapping.specialPopulations.breastfeeding}

AGE RESTRICTIONS:
${mapping.ageRestrictions.notes}`;

  if (mapping.brands && mapping.brands.length > 0) {
    notes += `\n\nAVAILABLE BRANDS:
${mapping.brands.map((b) => `• ${b}`).join('\n')}`;
  }

  return notes;
}

/**
 * Generate patient education on why this medicine is prescribed
 */
export function generatePatientEducation(medicineID: string): string {
  const mapping = getDiseaseMappingForMedicine(medicineID);
  if (!mapping) return '';

  const education = `WHY AM I TAKING ${mapping.medicineName.toUpperCase()}?
${mapping.medicineName.split('').map(() => '=').join('')}

WHAT THIS MEDICINE TREATS:
${mapping.commonIndications.map((ind) => `• ${ind}`).join('\n')}

HOW IT WORKS:
${mapping.mechanism}

USAGE FOR SPECIFIC GROUPS:
${mapping.specialPopulations.elderly ? `For Older Adults:\n${mapping.specialPopulations.elderly}\n` : ''}
${mapping.specialPopulations.breastfeeding ? `If Breastfeeding:\n${mapping.specialPopulations.breastfeeding}\n` : ''}
${mapping.specialPopulations.pregnant ? `If Pregnant:\n${mapping.specialPopulations.pregnant}` : ''}`;

  return education;
}

// ============================================
// 9. INDICATION MATCHING
// ============================================

/**
 * Find most appropriate medicines for a patient condition
 */
export function findMedicinesForPatientCondition(
  condition: string
): Array<{
  medicineID: string;
  medicineName: string;
  relevance: 'primary' | 'secondary';
}> {
  const medicines = findMedicinesForCondition(condition);
  return medicines.map((med) => ({
    medicineID: med.medicineID,
    medicineName: med.medicineName,
    relevance: med.commonIndications[0]?.toLowerCase() === condition.toLowerCase()
      ? 'primary'
      : 'secondary',
  }));
}

/**
 * Check if a medicine is appropriate for a patient
 */
export function isMedicineAppropriateForCondition(
  medicineID: string,
  condition: string
): boolean {
  const mapping = getDiseaseMappingForMedicine(medicineID);
  if (!mapping) return false;

  return mapping.commonIndications.some((ind) =>
    ind.toLowerCase().includes(condition.toLowerCase())
  );
}

// ============================================
// 10. DATABASE STATISTICS
// ============================================

/**
 * Get database coverage statistics
 */
export function getDiseaseMappingStats() {
  const medicines = diseaseMappingDB.diseaseMappings;
  const totalIndications = medicines.reduce(
    (sum, m) => sum + m.commonIndications.length,
    0
  );
  const pediatricMedicines = medicines.filter((m) => m.pediatricUse.approved).length;
  const pregnancyContraindications = medicines.filter((m) =>
    isContraindicatedInPregnancy(m.medicineID)
  ).length;

  return {
    totalMedicinesCovered: medicines.length,
    totalIndications,
    pediatricMedicinesAvailable: pediatricMedicines,
    pregnancyContraindicatedMedicines: pregnancyContraindications,
    averageIndicationsPerMedicine: (totalIndications / medicines.length).toFixed(2),
  };
}

/**
 * Get all unique indications in the database
 */
export function getAllUniqueIndications(): string[] {
  const indications = new Set<string>();
  diseaseMappingDB.diseaseMappings.forEach((med) => {
    med.commonIndications.forEach((ind) => indications.add(ind));
  });
  return Array.from(indications).sort();
}

/**
 * Get all unique drug classes
 */
export function getAllUniqueDrugClasses(): string[] {
  const classes = new Set<string>();
  diseaseMappingDB.diseaseMappings.forEach((med) => {
    classes.add(med.drugClass);
  });
  return Array.from(classes).sort();
}
