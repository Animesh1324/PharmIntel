/**
 * AI Analysis Test Utilities
 * Tools for testing the complete prescription analysis flow
 */

import { logger } from '../../utils/logger';
import { analyzePrescription } from './aiAnalysisService';
import { generateMockAnalysisContext } from './contextDataService';
import { generateMockPrescription } from './ocrTestUtils';
import type { PrescriptionAnalysisReport } from './types/analysisTypes';
import type { ExtractedDrug } from './types/ocrTypes';

// Export gatherAnalysisContext for other modules
export { gatherAnalysisContext } from './contextDataService';

/**
 * Test complete analysis flow with mock data
 */
export async function testFullAnalysisFlow(): Promise<void> {
  logger.info('🔬 STARTING FULL PRESCRIPTION ANALYSIS TEST');
  logger.info('═══════════════════════════════════════════════════════');

  try {
    // Step 1: Generate mock prescription extraction
    logger.info('\n📋 Step 1: Mock Prescription Extraction');
    const ocrResult = generateMockPrescription();
    logger.info(`✅ Extracted ${ocrResult.extracted_drugs.length} drugs`);
    ocrResult.extracted_drugs.forEach((drug, i) => {
      logger.info(`   ${i + 1}. ${drug.drug_name_as_written} ${drug.dose} ${drug.frequency}`);
    });

    // Step 2: Gather patient context
    logger.info('\n👤 Step 2: Gathering Patient Context');
    const context = generateMockAnalysisContext(ocrResult.extracted_drugs);
    logger.info(`✅ Patient ID: ${context.patient.patient_id}`);
    logger.info(`   Age: ${context.patient.age_years}, GFR: ${context.patient.renal_gfr}`);
    logger.info(`   Current meds: ${context.current_medications.length}`);
    logger.info(`   History events: ${context.medication_history.length}`);

    // Step 3: Run AI analysis
    logger.info('\n🤖 Step 3: Running AI Analysis (this may take 10-30 seconds)...');
    const startTime = performance.now();
    
    const result = await analyzePrescription(context, undefined, {
      includeRawResponse: false,
    });

    const endTime = performance.now();
    const duration = ((endTime - startTime) / 1000).toFixed(2);

    logger.info(`✅ Analysis completed in ${duration} seconds`);
    logger.info(`   Tokens used: ${result.metadata.tokens_used.total}`);
    logger.info(`   Analysis ID: ${result.metadata.analysis_id}`);

    // Step 4: Display results
    logger.info('\n📊 ANALYSIS RESULTS:');
    logger.info('═══════════════════════════════════════════════════════');
    printAnalysisReport(result.report);

  } catch (error) {
    logger.error('\n❌ ANALYSIS FAILED:');
    logger.error(error instanceof Error ? error.message : String(error));
  }
}

/**
 * Print formatted analysis report
 */
export function printAnalysisReport(report: PrescriptionAnalysisReport): void {
  const { overall_summary } = report;

  // Overall Status
  logger.info(`\n🎯 OVERALL STATUS: ${overall_summary.overall_status}`);
  logger.info(`   Total Drugs: ${overall_summary.total_drugs_extracted}`);
  logger.info(`   Total Flags: ${overall_summary.total_flags_raised}`);
  logger.info(`   Critical: ${overall_summary.critical_flags} | Warning: ${overall_summary.warning_flags}`);

  // Priority Actions
  if (overall_summary.priority_actions.length > 0) {
    logger.info('\n⚠️  PRIORITY ACTIONS:');
    overall_summary.priority_actions.forEach((action, i) => {
      logger.info(`   ${i + 1}. ${action}`);
    });
  }

  // Check 1: Medication History
  logger.info('\n📜 CHECK 1: Medication History Conflicts');
  logger.info(`   Status: ${report.check_1_medication_history_conflicts.status.toUpperCase()}`);
  logger.info(`   ${report.check_1_medication_history_conflicts.summary}`);
  if (report.check_1_medication_history_conflicts.findings.length > 0) {
    report.check_1_medication_history_conflicts.findings.forEach((finding, i) => {
      logger.info(`   ${i + 1}. ${finding.drug_name}: ${finding.conflict_type}`);
      logger.info(`      ${finding.detail}`);
      logger.info(`      Action: ${finding.action_required}`);
    });
  }

  // Check 2: Drug Interactions
  logger.info('\n⚗️  CHECK 2: Drug Interaction Alerts');
  logger.info(`   Status: ${report.check_2_drug_interaction_alerts.status.toUpperCase()}`);
  logger.info(`   ${report.check_2_drug_interaction_alerts.summary}`);
  if (report.check_2_drug_interaction_alerts.findings.length > 0) {
    report.check_2_drug_interaction_alerts.findings.forEach((finding, i) => {
      logger.info(`   ${i + 1}. ${finding.drug_a} + ${finding.drug_b}`);
      logger.info(`      Severity: ${finding.severity.toUpperCase()}`);
      logger.info(`      Effect: ${finding.effect}`);
      logger.info(`      Management: ${finding.management}`);
    });
  }

  // Check 3: Risk Score
  logger.info('\n⚠️  CHECK 3: Risk Assessment');
  logger.info(`   Status: ${report.check_3_risk_score.status.toUpperCase()}`);
  logger.info(`   ${report.check_3_risk_score.summary}`);
  if (report.check_3_risk_score.findings.length > 0) {
    report.check_3_risk_score.findings.forEach((finding, i) => {
      logger.info(`   ${i + 1}. ${finding.drug_name}`);
      logger.info(`      Type: ${finding.risk_type} | Level: ${finding.risk_level.toUpperCase()}`);
      logger.info(`      Score: ${finding.risk_score}/100`);
      logger.info(`      Reason: ${finding.trigger_reason}`);
      logger.info(`      Recommendation: ${finding.recommendation}`);
    });
  }

  // Check 4: Dosage Validation
  logger.info('\n💊 CHECK 4: Dosage Validation');
  logger.info(`   Status: ${report.check_4_dosage_validation.status.toUpperCase()}`);
  logger.info(`   ${report.check_4_dosage_validation.summary}`);
  if (report.check_4_dosage_validation.findings.length > 0) {
    report.check_4_dosage_validation.findings.forEach((finding, i) => {
      logger.info(`   ${i + 1}. ${finding.drug_name}`);
      logger.info(`      Prescribed: ${finding.prescribed_dose} ${finding.prescribed_frequency}`);
      logger.info(`      Standard: ${finding.standard_dose_range}`);
      logger.info(`      Verdict: ${finding.verdict.toUpperCase()}`);
      if (finding.adjustment_reason) {
        logger.info(`      Adjustment: ${finding.adjustment_reason}`);
      }
    });
  }

  // Check 5: Recalls & Safety
  logger.info('\n🚨 CHECK 5: Recall & Safety Alerts');
  logger.info(`   Status: ${report.check_5_recall_and_safety_alerts.status.toUpperCase()}`);
  logger.info(`   ${report.check_5_recall_and_safety_alerts.summary}`);
  if (report.check_5_recall_and_safety_alerts.findings.length > 0) {
    report.check_5_recall_and_safety_alerts.findings.forEach((finding, i) => {
      logger.info(`   ${i + 1}. ${finding.drug_name}`);
      logger.info(`      Alert: ${finding.alert_type.toUpperCase()}`);
      if (finding.recall_class) {
        logger.info(`      Class: ${finding.recall_class}`);
      }
      logger.info(`      Action: ${finding.action_required}`);
    });
  }

  // Check 6: Pricing
  logger.info('\n💰 CHECK 6: Pricing & Alternatives');
  logger.info(`   Status: ${report.check_6_pricing_and_alternatives.status.toUpperCase()}`);
  logger.info(`   ${report.check_6_pricing_and_alternatives.summary}`);
  if (report.check_6_pricing_and_alternatives.findings.length > 0) {
    report.check_6_pricing_and_alternatives.findings.forEach((finding, i) => {
      logger.info(`   ${i + 1}. ${finding.drug_name}`);
      logger.info(`      NADAC: $${finding.nadac_price_usd} | AWP: $${finding.awp_price_usd}`);
      logger.info(`      Shortage: ${finding.is_shortage ? 'YES' : 'No'}`);
      if (finding.cost_saving_note) {
        logger.info(`      Note: ${finding.cost_saving_note}`);
      }
    });
  }

  logger.info('\n═══════════════════════════════════════════════════════');
  logger.info(overall_summary.disclaimer);
}

/**
 * Test analysis with custom extracted drugs
 */
export async function testWithCustomDrugs(drugs: ExtractedDrug[]): Promise<void> {
  logger.info(`\n🧪 Testing analysis with ${drugs.length} custom drugs...`);
  
  const context = generateMockAnalysisContext(drugs);
  const result = await analyzePrescription(context);
  
  printAnalysisReport(result.report);
}

/**
 * Generate sample extracted drugs for testing
 */
export function generateSampleDrugs(): ExtractedDrug[] {
  return [
    {
      drug_name_as_written: 'Aspirin',
      matched_inn_name: 'aspirin',
      matched_drug_id: 101,
      dose: '81mg',
      frequency: 'QD',
      route: 'oral',
      duration: '90 days',
      prescriber_note: 'For cardiovascular protection',
      confidence: 98,
    },
    {
      drug_name_as_written: 'Metformin',
      matched_inn_name: 'metformin',
      matched_drug_id: 102,
      dose: '1000mg',
      frequency: 'BID',
      route: 'oral',
      duration: '90 days',
      prescriber_note: 'Take with meals',
      confidence: 95,
    },
    {
      drug_name_as_written: 'Lisinopril',
      matched_inn_name: 'lisinopril',
      matched_drug_id: 103,
      dose: '20mg',
      frequency: 'QD',
      route: 'oral',
      duration: '90 days',
      prescriber_note: null,
      confidence: 97,
    },
  ];
}

/**
 * Export report to JSON file
 */
export function exportReportToJSON(
  report: PrescriptionAnalysisReport,
  filename: string = 'prescription-analysis-report.json'
): void {
  const json = JSON.stringify(report, null, 2);
  const blob = new Blob([json], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  link.click();
  
  URL.revokeObjectURL(url);
  logger.info(`✅ Report exported to ${filename}`);
}

/**
 * Example usage in browser console:
 * 
 * // Import utilities
 * import { testFullAnalysisFlow, generateSampleDrugs, testWithCustomDrugs } from './aiAnalysisTestUtils';
 * 
 * // Run full test
 * await testFullAnalysisFlow();
 * 
 * // Test with custom drugs
 * const drugs = generateSampleDrugs();
 * await testWithCustomDrugs(drugs);
 */

