/**
 * Dosage Guidelines Utilities
 * Database functions for managing dosage guidelines and validation
 * Ensures prescriptions follow evidence-based dosing and highlights safety warnings
 */

import dosageGuidelinesDB from '../data/dosageGuidelinesDB.json';

export interface DosageRange {
  min: number;
  max: number;
  typical?: string;
  unit: string;
  warning?: string;
  note?: string;
}

export interface DoseWarning {
  warning: string;
  severity: 'info' | 'warning' | 'danger' | 'critical';
}

export interface DosageGuideline {
  medicineID: string;
  medicineName: string;
  unit: string;
  dosageForms: string[];
  adultRange: DosageRange;
  childRange: DosageRange;
  elderlyRange: DosageRange;
  maxDailyDose: {
    value: number;
    unit: string;
    note?: string;
  };
  frequency: {
    typical: string;
    options: string[];
    warning?: string;
  };
  doseWarnings: string[];
  specialInstructions: Record<string, string>;
  [key: string]: unknown;
}

// ============================================
// 1. DOSAGE GUIDELINE RETRIEVAL
// ============================================

/**
 * Get complete dosage guidelines for a medicine
 */
export function getDosageGuidelinesForMedicine(
  medicineID: string
): DosageGuideline | null {
  const guideline = dosageGuidelinesDB.dosageGuidelines.find(
    (d) => d.medicineID === medicineID
  );
  return (guideline as unknown as DosageGuideline) || null;
}

/**
 * Get all available dosage guidelines
 */
export function getAllDosageGuidelines(): DosageGuideline[] {
  return dosageGuidelinesDB.dosageGuidelines as unknown as DosageGuideline[];
}

/**
 * Get dosage guidelines by medicine name
 */
export function getDosageGuidelinesbyName(medicineName: string): DosageGuideline | null {
  const guideline = dosageGuidelinesDB.dosageGuidelines.find(
    (d) => d.medicineName.toLowerCase() === medicineName.toLowerCase()
  );
  return (guideline as unknown as DosageGuideline) || null;
}

// ============================================
// 2. DOSE RANGE RETRIEVAL
// ============================================

/**
 * Get appropriate dose range for patient age group
 */
export function getDoseRangeForAgeGroup(
  medicineID: string,
  ageInYears: number
): DosageRange | null {
  const guideline = getDosageGuidelinesForMedicine(medicineID);
  if (!guideline) return null;

  // Determine age group
  if (ageInYears >= 65) {
    return guideline.elderlyRange;
  } else if (ageInYears < 18) {
    return guideline.childRange;
  } else {
    return guideline.adultRange;
  }
}

/**
 * Get adult dose range
 */
export function getAdultDoseRange(medicineID: string): DosageRange | null {
  const guideline = getDosageGuidelinesForMedicine(medicineID);
  return guideline?.adultRange || null;
}

/**
 * Get pediatric dose range
 */
export function getPediatricDoseRange(medicineID: string): DosageRange | null {
  const guideline = getDosageGuidelinesForMedicine(medicineID);
  return guideline?.childRange || null;
}

/**
 * Get elderly dose range
 */
export function getElderlyDoseRange(medicineID: string): DosageRange | null {
  const guideline = getDosageGuidelinesForMedicine(medicineID);
  return guideline?.elderlyRange || null;
}

/**
 * Get maximum daily dose
 */
export function getMaxDailyDose(medicineID: string): { value: number; unit: string } | null {
  const guideline = getDosageGuidelinesForMedicine(medicineID);
  return guideline?.maxDailyDose ? {
    value: guideline.maxDailyDose.value,
    unit: guideline.maxDailyDose.unit
  } : null;
}

// ============================================
// 3. DOSE VALIDATION
// ============================================

/**
 * Validate if dose is within safe range for patient age
 * Returns: { valid: boolean, message: string, warnings: string[] }
 */
export function validateDoseForAge(
  medicineID: string,
  ageInYears: number,
  proposedDoseMg: number
): {
  valid: boolean;
  message: string;
  warnings: string[];
  recommendations?: string;
} {
  const guideline = getDosageGuidelinesForMedicine(medicineID);
  if (!guideline) {
    return {
      valid: false,
      message: 'No dosage data available',
      warnings: []
    };
  }

  const doseRange = getDoseRangeForAgeGroup(medicineID, ageInYears);
  if (!doseRange) {
    return {
      valid: false,
      message: 'Age group not supported',
      warnings: []
    };
  }

  const warnings: string[] = [];
  let valid = true;

  // Check minimum
  if (proposedDoseMg < doseRange.min) {
    valid = false;
    warnings.push(`⚠️ Dose ${proposedDoseMg}mg is BELOW minimum of ${doseRange.min}mg`);
  }

  // Check maximum
  if (proposedDoseMg > doseRange.max) {
    valid = false;
    warnings.push(`⚠️ Dose ${proposedDoseMg}mg EXCEEDS maximum of ${doseRange.max}mg`);
  }

  // Check absolute max daily dose
  const maxDaily = guideline.maxDailyDose;
  if (proposedDoseMg > maxDaily.value) {
    valid = false;
    warnings.push(`⚠️ Dose exceeds absolute maximum daily dose of ${maxDaily.value}${maxDaily.unit}`);
  }

  // Age-specific warnings
  if (ageInYears >= 65 && doseRange.warning) {
    warnings.push(`⚠️ Elderly caution: ${doseRange.warning}`);
  }

  return {
    valid,
    message: valid ? `Dose ${proposedDoseMg}mg is within safe range` : `Dose validation failed`,
    warnings,
    recommendations: doseRange.typical ? `Typical dose: ${doseRange.typical}` : undefined
  };
}

/**
 * Validate dose exceeds limits
 */
export function isDoseTooHigh(medicineID: string, proposedDoseMg: number): boolean {
  const maxDose = getMaxDailyDose(medicineID);
  return maxDose ? proposedDoseMg > maxDose.value : false;
}

/**
 * Validate dose is too low
 */
export function isDoseTooLow(
  medicineID: string,
  ageInYears: number,
  proposedDoseMg: number
): boolean {
  const doseRange = getDoseRangeForAgeGroup(medicineID, ageInYears);
  return doseRange ? proposedDoseMg < doseRange.min : false;
}

// ============================================
// 4. AGE-SPECIFIC WARNINGS
// ============================================

/**
 * Check if dose is appropriate for elderly (≥65 years)
 */
export function isDoseSafeForElderly(medicineID: string, proposedDoseMg: number): boolean {
  const elderlyRange = getElderlyDoseRange(medicineID);
  if (!elderlyRange) return true; // No data means assume safe
  
  // Ensure min/max are numbers
  const min = Number(elderlyRange.min);
  const max = Number(elderlyRange.max);
  const dose = Number(proposedDoseMg);
  
  if (isNaN(min) || isNaN(max) || isNaN(dose)) return true; // Invalid data
  
  return dose >= min && dose <= max;
}

/**
 * Get elderly-specific warnings
 */
export function getElderlyWarnings(medicineID: string): string[] {
  const guideline = getDosageGuidelinesForMedicine(medicineID);
  if (!guideline) return [];

  const warnings: string[] = [];

  if (guideline.elderlyRange.warning) {
    warnings.push(`⚠️ ELDERLY: ${guideline.elderlyRange.warning}`);
  }

  // Check for dangerous for elderly in dose warnings
  const elderlyDangerWarnings = guideline.doseWarnings.filter(w =>
    w.includes('elderly') || w.includes('Elderly') || w.includes('ELDERLY') || w.includes('age')
  );
  warnings.push(...elderlyDangerWarnings);

  return warnings;
}

/**
 * Check if dose is safe for pediatric use
 */
export function isDoseSafeForPediatric(
  medicineID: string,
  ageInYears: number,
  proposedDoseMg: number
): boolean {
  if (ageInYears >= 18) return true; // Not pediatric

  const childRange = getPediatricDoseRange(medicineID);
  if (!childRange) return false; // Not approved for pediatric

  // Ensure min/max are numbers
  const min = Number(childRange.min);
  const max = Number(childRange.max);
  const dose = Number(proposedDoseMg);
  
  if (isNaN(min) || isNaN(max) || isNaN(dose)) return false; // Invalid data for pediatric is unsafe
  
  return dose >= min && dose <= max;
}

// ============================================
// 5. DOSE WARNING RETRIEVAL
// ============================================

/**
 * Get all dose warnings for a medicine
 */
export function getDoseWarnings(medicineID: string): string[] {
  const guideline = getDosageGuidelinesForMedicine(medicineID);
  return guideline?.doseWarnings || [];
}

/**
 * Get warnings matching specific criteria
 */
export function filterDoseWarnings(
  medicineID: string,
  criteria: 'high' | 'elderly' | 'frequency' | 'twice' | 'all'
): string[] {
  const warnings = getDoseWarnings(medicineID);

  switch (criteria) {
    case 'high':
      return warnings.filter(w =>
        w.includes('too high') || w.includes('exceeds') || w.includes('above') || w.includes('maximum')
      );
    case 'elderly':
      return warnings.filter(w =>
        w.includes('Dangerous for elderly') || w.includes('elderly') || w.includes('Elderly')
      );
    case 'frequency':
      return warnings.filter(w =>
        w.includes('twice daily') || w.includes('once daily') || w.includes('times daily')
      );
    case 'twice':
      return warnings.filter(w =>
        w.includes('NOT recommended twice daily') || w.includes('twice daily')
      );
    case 'all':
    default:
      return warnings;
  }
}

/**
 * Get critical/danger warnings
 */
export function getCriticalDoseWarnings(medicineID: string): string[] {
  const warnings = getDoseWarnings(medicineID);
  return warnings.filter(w =>
    w.includes('CRITICAL') || w.includes('CONTRAINDICATED') || w.includes('FATAL') || 
    w.includes('⚠️') || w.includes('NEVER') || w.includes('absolutely')
  );
}

// ============================================
// 6. FREQUENCY VALIDATION
// ============================================

/**
 * Get recommended frequency
 */
export function getRecommendedFrequency(medicineID: string): string | null {
  const guideline = getDosageGuidelinesForMedicine(medicineID);
  return guideline?.frequency.typical || null;
}

/**
 * Get all frequency options
 */
export function getFrequencyOptions(medicineID: string): string[] {
  const guideline = getDosageGuidelinesForMedicine(medicineID);
  return guideline?.frequency.options || [];
}

/**
 * Check if frequency is recommended
 */
export function isFrequencyRecommended(medicineID: string, frequency: string): boolean {
  const options = getFrequencyOptions(medicineID);
  const normalizedFreq = frequency.toLowerCase().trim();
  
  return options.some(opt => {
    const normalizedOpt = opt.toLowerCase().trim();
    // Check for exact match or if the frequency contains the option (e.g., "Twice daily with meals" contains "twice daily")
    return normalizedOpt === normalizedFreq || normalizedFreq.includes(normalizedOpt) || normalizedOpt.includes(normalizedFreq);
  });
}

/**
 * Get frequency warnings
 */
export function getFrequencyWarnings(medicineID: string): string | null {
  const guideline = getDosageGuidelinesForMedicine(medicineID);
  return guideline?.frequency.warning || null;
}

// ============================================
// 7. PATIENT-SPECIFIC RECOMMENDATIONS
// ============================================

/**
 * Generate dose recommendation for patient profile
 */
export function generateDoseRecommendation(
  medicineID: string,
  patientProfile: {
    age: number;
    weight?: number;
    renalFunction?: string;
    hepaticFunction?: string;
    condition?: string;
  }
): {
  recommendedDose: string;
  warnings: string[];
  contraindicated: boolean;
} {
  const guideline = getDosageGuidelinesForMedicine(medicineID);
  if (!guideline) {
    return {
      recommendedDose: 'No data available',
      warnings: [],
      contraindicated: false
    };
  }

  const doseRange = getDoseRangeForAgeGroup(medicineID, patientProfile.age);
  const warnings: string[] = [];
  const contraindicated = false;

  // Age warnings
  if (patientProfile.age >= 65) {
    warnings.push(...getElderlyWarnings(medicineID));
  }

  // Renal warnings
  if (guideline['renalAdjustment']) {
    warnings.push('⚠️ Adjust dose based on renal function');
  }

  return {
    recommendedDose: doseRange?.typical || `${doseRange?.min}-${doseRange?.max} ${doseRange?.unit}`,
    warnings,
    contraindicated
  };
}

// ============================================
// 8. SPECIAL INSTRUCTIONS
// ============================================

/**
 * Get special administration instructions
 */
export function getSpecialInstructions(medicineID: string): Record<string, string> | null {
  const guideline = getDosageGuidelinesForMedicine(medicineID);
  return guideline?.specialInstructions || null;
}

/**
 * Get timing instructions
 */
export function getTimingInstructions(medicineID: string): string | null {
  const instructions = getSpecialInstructions(medicineID);
  return instructions?.['timing'] || null;
}

/**
 * Get administration tips
 */
export function getAdministrationTips(medicineID: string): string | null {
  const instructions = getSpecialInstructions(medicineID);
  return instructions?.['administration'] || null;
}

/**
 * Get dietary interactions
 */
export function getDietaryInteractions(medicineID: string): string | null {
  const instructions = getSpecialInstructions(medicineID);
  return instructions?.['avoidWith'] || null;
}

// ============================================
// 9. COMPREHENSIVE DOSE REPORT
// ============================================

/**
 * Generate comprehensive dosage report
 */
export function generateDosageReport(
  medicineID: string,
  patientAge: number
): string {
  const guideline = getDosageGuidelinesForMedicine(medicineID);
  if (!guideline) return 'No dosage data available';

  const doseRange = getDoseRangeForAgeGroup(medicineID, patientAge);

  let report = `DOSAGE GUIDELINES: ${guideline.medicineName}
====================================

PATIENT AGE: ${patientAge} years
AGE GROUP: ${patientAge >= 65 ? 'Elderly' : patientAge < 18 ? 'Pediatric' : 'Adult'}

APPROPRIATE DOSE RANGE:
Min: ${doseRange?.min} ${doseRange?.unit}
Max: ${doseRange?.max} ${doseRange?.unit}
Typical: ${doseRange?.typical || 'See above range'}

MAXIMUM DAILY DOSE:
${guideline.maxDailyDose.value} ${guideline.maxDailyDose.unit}
${guideline.maxDailyDose.note ? `Note: ${guideline.maxDailyDose.note}` : ''}

FREQUENCY:
Recommended: ${guideline.frequency.typical}
${guideline.frequency.warning ? `⚠️ ${guideline.frequency.warning}` : ''}

IMPORTANT WARNINGS:`;

  getDoseWarnings(medicineID).forEach(warning => {
    report += `\n${warning}`;
  });

  report += `\n\nSPECIAL INSTRUCTIONS:`;
  const instructions = getSpecialInstructions(medicineID);
  if (instructions) {
    Object.entries(instructions).forEach(([key, value]) => {
      report += `\n• ${key.replace(/_/g, ' ')}: ${value}`;
    });
  }

  return report;
}

/**
 * Generate brief dose alert
 */
export function generateBriefDoseAlert(medicineID: string, dose: number): string {
  const guideline = getDosageGuidelinesForMedicine(medicineID);
  if (!guideline) return '';

  const alerts: string[] = [];

  // Check if too high
  if (dose > guideline.maxDailyDose.value) {
    alerts.push(`⚠️ DOSE TOO HIGH FOR ${guideline.medicineName.toUpperCase()}`);
  }

  // Check frequency warnings
  if (guideline.frequency.warning) {
    alerts.push(`⚠️ ${guideline.frequency.warning}`);
  }

  // Check for elderly danger
  const elderlyWarnings = getElderlyWarnings(medicineID);
  if (elderlyWarnings.length > 0) {
    alerts.push(`⚠️ Dangerous for elderly`);
  }

  return alerts.join('\n');
}

// ============================================
// 10. DATABASE STATISTICS
// ============================================

/**
 * Get dosage database coverage statistics
 */
export function getDosageGuidelinesStats() {
  const guidelines = getAllDosageGuidelines();
  
  return {
    totalMedicinesCovered: guidelines.length,
    medicinesWithWARNINGS: guidelines.filter(g => g.doseWarnings.length > 0).length,
    medicinesWithRenalAdjustment: guidelines.filter(g => g['renalAdjustment']).length,
    medicinesWithPediatricGuidelines: guidelines.filter(g => g.childRange).length,
    medicinesWithElderlySpecificDosing: guidelines.filter(g => g.elderlyRange.warning).length,
    totalDoseWarningsDocumented: guidelines.reduce((sum, g) => sum + g.doseWarnings.length, 0),
    averageWarningsPerMedicine: (
      guidelines.reduce((sum, g) => sum + g.doseWarnings.length, 0) / guidelines.length
    ).toFixed(1)
  };
}
