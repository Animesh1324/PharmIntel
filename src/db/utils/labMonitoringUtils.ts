/**
 * Lab Monitoring Utilities
 * Database functions for managing and retrieving lab monitoring requirements
 * Ensures AI recommendations are backed by actual pharmaceutical data
 */

import labMonitoringDB from '../data/labMonitoringDB.json';

export interface LabTest {
  testName: string;
  testCode: string;
  normalRange: string;
  reason: string;
}

export interface Contraindications {
  eGFRBelow?: number;
  message?: string;
  [key: string]: number | string | undefined;
}

export interface LabMonitoringRecord {
  medicineID: string;
  medicineName: string;
  requiredTests: LabTest[];
  frequency: string;
  frequencyDescription: string;
  clinicalReason: string;
  dangerSigns: string[];
  baselineTesting: boolean;
  baselineTests: string[];
  highRiskGroups?: string[];
  interactionMonitoring?: string[];
  contraindications?: Contraindications;
  drugClass?: string;
}

// ============================================
// 1. LAB MONITORING RETRIEVAL
// ============================================

/**
 * Get lab monitoring requirements for a medicine
 * Returns null if no monitoring data exists
 */
export function getLabMonitoringForMedicine(
  medicineID: string
): LabMonitoringRecord | null {
  const record = labMonitoringDB.labMonitoring.find(
    (m) => m.medicineID === medicineID
  );
  return (record as LabMonitoringRecord) || null;
}

/**
 * Get lab monitoring by medicine name
 */
export function getLabMonitoringByName(
  medicineName: string
): LabMonitoringRecord | null {
  const record = labMonitoringDB.labMonitoring.find(
    (m) =>
      m.medicineName.toLowerCase() === medicineName.toLowerCase() ||
      m.brands?.some(
        (b: string) => b.toLowerCase() === medicineName.toLowerCase()
      )
  );
  return (record as LabMonitoringRecord) || null;
}

/**
 * Get monitoring for multiple medicines
 */
export function getLabMonitoringForMedicines(
  medicineIDs: string[]
): LabMonitoringRecord[] {
  return medicineIDs
    .map((id) => getLabMonitoringForMedicine(id))
    .filter((record): record is LabMonitoringRecord => record !== null);
}

/**
 * Get all medicines that require lab monitoring
 */
export function getMedicinesRequiringMonitoring(): LabMonitoringRecord[] {
  return labMonitoringDB.labMonitoring as LabMonitoringRecord[];
}

// ============================================
// 2. LAB TEST REQUIREMENTS
// ============================================

/**
 * Get list of required tests for a medicine
 */
export function getRequiredTests(medicineID: string): LabTest[] {
  const record = getLabMonitoringForMedicine(medicineID);
  return record?.requiredTests || [];
}

/**
 * Get required tests as simple string array
 */
export function getRequiredTestNames(medicineID: string): string[] {
  const tests = getRequiredTests(medicineID);
  return tests.map((t) => t.testName);
}

/**
 * Get test frequency
 */
export function getTestFrequency(medicineID: string): string | null {
  const record = getLabMonitoringForMedicine(medicineID);
  return record?.frequencyDescription || null;
}

/**
 * Get baseline tests required before starting medicine
 */
export function getBaselineTests(medicineID: string): string[] {
  const record = getLabMonitoringForMedicine(medicineID);
  if (record?.baselineTesting) {
    return record.baselineTests || [];
  }
  return [];
}

/**
 * Check if baseline testing is required
 */
export function requiresBaselineTesting(medicineID: string): boolean {
  const record = getLabMonitoringForMedicine(medicineID);
  return record?.baselineTesting || false;
}

// ============================================
// 3. DANGER SIGNS & SAFETY ALERTS
// ============================================

/**
 * Get danger signs for a medicine requiring monitoring
 */
export function getDangerSigns(medicineID: string): string[] {
  const record = getLabMonitoringForMedicine(medicineID);
  return record?.dangerSigns || [];
}

/**
 * Get danger signs as formatted alert string
 */
export function formatDangerSignsAlert(medicineID: string): string {
  const signs = getDangerSigns(medicineID);
  if (signs.length === 0) return '';

  return `⚠️ DANGER SIGNS - Seek immediate care if experiencing:\n${signs
    .map((s) => `  • ${s}`)
    .join('\n')}`;
}

/**
 * Get clinical reason for monitoring
 */
export function getClinicalReason(medicineID: string): string | null {
  const record = getLabMonitoringForMedicine(medicineID);
  return record?.clinicalReason || null;
}

// ============================================
// 4. PATIENT RISK ASSESSMENT
// ============================================

/**
 * Check if patient is in high-risk group for medicine
 */
export function isHighRiskPatient(
  medicineID: string,
  patientProfile: {
    age?: number;
    gender?: string;
    chronicConditions?: string[];
    renalFunction?: string;
    hepaticFunction?: string;
    pregnancyStatus?: string;
  }
): boolean {
  const record = getLabMonitoringForMedicine(medicineID);
  if (!record?.highRiskGroups) return false;

  const riskFactors = record.highRiskGroups.map((r) => r.toLowerCase());

  // Check age
  if (patientProfile.age) {
    if (patientProfile.age > 70 && riskFactors.includes('age > 70')) {
      return true;
    }
    if (patientProfile.age < 18 && riskFactors.includes('pediatric')) {
      return true;
    }
  }

  // Check gender
  if (patientProfile.gender && riskFactors.includes(patientProfile.gender)) {
    return true;
  }

  // Check conditions
  if (patientProfile.chronicConditions) {
    for (const condition of patientProfile.chronicConditions) {
      if (
        riskFactors.some((r) => r.includes(condition.toLowerCase()))
      ) {
        return true;
      }
    }
  }

  // Check renal/hepatic function
  if (patientProfile.renalFunction === 'impaired') {
    if (
      riskFactors.includes('renal impairment') ||
      riskFactors.includes('kidney disease')
    ) {
      return true;
    }
  }

  if (patientProfile.hepaticFunction === 'impaired') {
    if (riskFactors.includes('liver disease')) {
      return true;
    }
  }

  return false;
}

/**
 * Get high-risk factors for a patient with a medicine
 */
export function getPatientHighRiskFactors(
  medicineID: string,
  patientProfile: {
    age?: number;
    gender?: string;
    chronicConditions?: string[];
    renalFunction?: string;
    hepaticFunction?: string;
  }
): string[] {
  const record = getLabMonitoringForMedicine(medicineID);
  if (!record?.highRiskGroups) return [];

  const applicableFactors: string[] = [];

  // Check age
  if (patientProfile.age) {
    if (patientProfile.age > 70) {
      applicableFactors.push(`Age ${patientProfile.age} (> 70)`);
    }
  }

  // Check gender
  if (patientProfile.gender) {
    applicableFactors.push(patientProfile.gender);
  }

  // Check conditions
  if (patientProfile.chronicConditions) {
    applicableFactors.push(...patientProfile.chronicConditions);
  }

  // Check renal/hepatic
  if (patientProfile.renalFunction === 'impaired') {
    applicableFactors.push('Renal impairment');
  }
  if (patientProfile.hepaticFunction === 'impaired') {
    applicableFactors.push('Hepatic impairment');
  }

  return applicableFactors.filter((f) =>
    record.highRiskGroups!.some((r) =>
      r.toLowerCase().includes(f.toLowerCase())
    )
  );
}

// ============================================
// 5. MONITORING RECOMMENDATIONS
// ============================================

/**
 * Generate monitoring recommendation for prescriber
 */
export function generateMonitoringRecommendation(
  medicineID: string
): string | null {
  const record = getLabMonitoringForMedicine(medicineID);
  if (!record) return null;

  let recommendation = `MONITORING REQUIRED: ${record.medicineName}\n`;
  recommendation += `\nReason: ${record.clinicalReason}\n`;
  recommendation += `\nRequired Tests:\n`;
  record.requiredTests.forEach((test) => {
    recommendation += `  • ${test.testName} (${test.testCode})\n`;
    recommendation += `    Normal: ${test.normalRange}\n`;
    recommendation += `    Why: ${test.reason}\n`;
  });
  recommendation += `\nTest Frequency: ${record.frequencyDescription}\n`;

  if (record.baselineTesting && record.baselineTests.length > 0) {
    recommendation += `\nBaseline Tests Required:\n`;
    record.baselineTests.forEach((test) => {
      recommendation += `  • ${test}\n`;
    });
  }

  recommendation += `\n⚠️ DANGER SIGNS:\n`;
  record.dangerSigns.forEach((sign) => {
    recommendation += `  • ${sign}\n`;
  });

  return recommendation;
}

/**
 * Get interaction-related monitoring
 */
export function getInteractionMonitoring(medicineID: string): string[] {
  const record = getLabMonitoringForMedicine(medicineID);
  return record?.interactionMonitoring || [];
}

// ============================================
// 6. CONTRAINDICATION CHECKING
// ============================================

/**
 * Check if medicine is contraindicated based on lab values
 */
export function checkContraindications(
  medicineID: string,
  labValues: Record<string, number>
): {
  contraindicated: boolean;
  reason?: string;
  message?: string;
} {
  const record = getLabMonitoringForMedicine(medicineID);
  if (!record?.contraindications) {
    return { contraindicated: false };
  }

  const contra = record.contraindications;

  // Check eGFR
  if (contra['eGFRBelow'] && labValues['eGFR']) {
    if (labValues['eGFR'] < contra['eGFRBelow']) {
      return {
        contraindicated: true,
        reason: `eGFR ${labValues['eGFR']} below threshold`,
        message: contra['message'],
      };
    }
  }

  // Check other thresholds
  for (const [key, threshold] of Object.entries(contra)) {
    if (key === 'message' || typeof threshold !== 'number') continue;
    if (labValues[key] && labValues[key] < threshold) {
      return {
        contraindicated: true,
        reason: `${key} below safe level`,
        message: contra['message'],
      };
    }
  }

  return { contraindicated: false };
}

// ============================================
// 7. PRESCRIBING INSTRUCTIONS GENERATION
// ============================================

/**
 * Generate patient-friendly monitoring instructions
 */
export function generatePatientInstructions(
  medicineID: string
): string | null {
  const record = getLabMonitoringForMedicine(medicineID);
  if (!record) return null;

  let instructions = `IMPORTANT: Lab Monitoring Required for ${record.medicineName}\n`;
  instructions += `=${'='.repeat(50)}\n\n`;

  instructions += `Your doctor is prescribing ${record.medicineName}.\n`;
  instructions += `${record.clinicalReason}\n\n`;

  instructions += `WHAT TESTS YOU NEED:\n`;
  instructions += `Frequency: ${record.frequencyDescription}\n\n`;
  record.requiredTests.forEach((test) => {
    instructions += `• ${test.testName}\n`;
  });

  instructions += `\nWHEN TO SEEK EMERGENCY CARE:\n`;
  record.dangerSigns.forEach((sign) => {
    instructions += `⚠️ ${sign}\n`;
  });

  instructions += `\nIMPORTANT: Do not miss your lab appointments.\n`;
  instructions += `Your test results help your doctor keep you safe.\n`;

  return instructions;
}

/**
 * Generate prescriber checklist
 */
export function generatePrescriberChecklist(
  medicineID: string
): string | null {
  const record = getLabMonitoringForMedicine(medicineID);
  if (!record) return null;

  let checklist = `PRESCRIBING CHECKLIST: ${record.medicineName}\n`;
  checklist += `${'='.repeat(50)}\n\n`;

  checklist += `☐ Baseline Labs (before starting):\n`;
  record.baselineTests?.forEach((test) => {
    checklist += `  ☐ ${test}\n`;
  });

  checklist += `\n☐ Assess for high-risk factors:\n`;
  record.highRiskGroups?.forEach((factor) => {
    checklist += `  ☐ ${factor}\n`;
  });

  checklist += `\n☐ Patient education provided on:\n`;
  checklist += `  ☐ Monitoring frequency: ${record.frequencyDescription}\n`;
  checklist += `  ☐ Danger signs to watch for\n`;
  checklist += `  ☐ Importance of medication compliance\n`;
  checklist += `  ☐ Potential drug interactions\n`;

  checklist += `\n☐ Monitoring plan documented\n`;

  return checklist;
}

// ============================================
// 8. DRUG INTERACTION MONITORING
// ============================================

/**
 * Get medicines that require similar monitoring
 */
export function getMedicinesWithSimilarMonitoring(
  medicineID: string
): LabMonitoringRecord[] {
  const record = getLabMonitoringForMedicine(medicineID);
  if (!record) return [];

  const testCodes = new Set(record.requiredTests.map((t) => t.testCode));

  return labMonitoringDB.labMonitoring.filter(
    (m) =>
      m.medicineID !== medicineID &&
      m.requiredTests.some((t) => testCodes.has(t.testCode))
  ) as LabMonitoringRecord[];
}

/**
 * Get combined monitoring requirements for multiple medicines
 */
export function getCombinedMonitoringRequirements(
  medicineIDs: string[]
): {
  allTests: Set<string>;
  frequencies: string[];
  criticalCombinations: string[];
} {
  const allTests = new Set<string>();
  const frequencies = new Set<string>();
  const criticalCombinations: string[] = [];

  const records = getLabMonitoringForMedicines(medicineIDs);

  records.forEach((record) => {
    record.requiredTests.forEach((test) => {
      allTests.add(test.testName);
    });
    frequencies.add(record.frequencyDescription);

    // Check for critical interactions
    record.interactionMonitoring?.forEach((interaction) => {
      if (
        medicineIDs.some((id) => {
          const recOther = getLabMonitoringForMedicine(id);
          return recOther?.interactionMonitoring?.some((i) =>
            i.toLowerCase().includes(interaction.toLowerCase())
          );
        })
      ) {
        criticalCombinations.push(interaction);
      }
    });
  });

  return {
    allTests,
    frequencies: Array.from(frequencies),
    criticalCombinations: [...new Set(criticalCombinations)],
  };
}

// ============================================
// 9. DATABASE STATISTICS
// ============================================

/**
 * Get monitoring coverage statistics
 */
export function getMonitoringCoverageStats() {
  const totalMedicinesMonitored = labMonitoringDB.labMonitoring.length;
  const medicinesRequiringBaseline = labMonitoringDB.labMonitoring.filter(
    (m) => m.baselineTesting
  ).length;

  const allTests = new Set<string>();
  labMonitoringDB.labMonitoring.forEach((record) => {
    record.requiredTests.forEach((test) => {
      allTests.add(test.testCode);
    });
  });

  const dangerSignsCount = labMonitoringDB.labMonitoring.reduce(
    (sum, m) => sum + m.dangerSigns.length,
    0
  );

  return {
    totalMedicinesMonitored,
    medicinesRequiringBaseline,
    uniqueTests: allTests.size,
    totalTestSpecifications: labMonitoringDB.labMonitoring.reduce(
      (sum, m) => sum + m.requiredTests.length,
      0
    ),
    dangerSignsDocumented: dangerSignsCount,
  };
}

/**
 * Search monitoring database
 */
export function searchMonitoring(query: string): LabMonitoringRecord[] {
  const lowerQuery = query.toLowerCase();
  return labMonitoringDB.labMonitoring.filter(
    (record) =>
      record.medicineName.toLowerCase().includes(lowerQuery) ||
      record.brands?.some((b: string) =>
        b.toLowerCase().includes(lowerQuery)
      ) ||
      record.requiredTests.some(
        (test) =>
          test.testName.toLowerCase().includes(lowerQuery) ||
          test.testCode.toLowerCase().includes(lowerQuery)
      ) ||
      record.clinicalReason.toLowerCase().includes(lowerQuery)
  ) as LabMonitoringRecord[];
}

export default {
  getLabMonitoringForMedicine,
  getLabMonitoringByName,
  getLabMonitoringForMedicines,
  getMedicinesRequiringMonitoring,
  getRequiredTests,
  getRequiredTestNames,
  getTestFrequency,
  getBaselineTests,
  requiresBaselineTesting,
  getDangerSigns,
  formatDangerSignsAlert,
  getClinicalReason,
  isHighRiskPatient,
  getPatientHighRiskFactors,
  generateMonitoringRecommendation,
  getInteractionMonitoring,
  checkContraindications,
  generatePatientInstructions,
  generatePrescriberChecklist,
  getMedicinesWithSimilarMonitoring,
  getCombinedMonitoringRequirements,
  getMonitoringCoverageStats,
  searchMonitoring,
};
