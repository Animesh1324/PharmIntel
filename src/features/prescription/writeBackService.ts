/**
 * Write-Back Service
 * Saves AI analysis results to database
 */

import { logger } from '../../utils/logger';
import { execute, transaction, queryOne } from '../../db/database';
import type { PrescriptionAnalysisReport } from './types/analysisTypes';
import type { PrescriptionExtractionResult } from './types/ocrTypes';

const AI_PRESCRIBER_NPI = '9999999999';

/**
 * Save complete analysis results to database
 */
export async function saveAnalysisResults(
  patientId: number | string,
  analysisReport: PrescriptionAnalysisReport,
  ocrResult: PrescriptionExtractionResult
): Promise<{ savedPrescriptions: number; savedRisks: number }> {
  
  let savedPrescriptions = 0;
  let savedRisks = 0;

  transaction(() => {
    // 1. Save each extracted drug as a prescription
    for (const drug of ocrResult.extracted_drugs) {
      if (!drug.matched_drug_id) continue;

      try {
        const result = execute(
          `INSERT INTO prescriptions 
           (patient_id, drug_id, prescriber_npi, rx_number, rx_date, sig_instructions, 
            days_supply, quantity_dispensed, status)
           VALUES (?, ?, ?, ?, date('now'), ?, ?, ?, 'on-hold')`,
          [
            patientId,
            drug.matched_drug_id,
            AI_PRESCRIBER_NPI,
            `RX-${Date.now()}-${drug.matched_drug_id}`,
            `${drug.dose} ${drug.frequency} ${drug.route}`,
            30, // Default 30 days supply
            30, // Default 30 quantity
          ]
        );

        if (result.changes > 0) {
          savedPrescriptions++;

          // Log to medication history
          execute(
            `INSERT INTO medication_history
             (patient_id, rx_id, drug_id, event_type, event_date, notes)
             VALUES (?, ?, ?, 'prescribed', datetime('now'), ?)`,
            [
              patientId,
              result.lastInsertRowid,
              drug.matched_drug_id,
              'AI-extracted from prescription image'
            ]
          );
        }
      } catch (error) {
        logger.error(`Failed to save prescription for drug ${drug.drug_name_as_written}:`, {
          error,
          drugName: drug.drug_name_as_written,
          matchedDrugId: drug.matched_drug_id,
        });
      }
    }

    // 2. Log AI analysis event
    try {
      execute(
        `INSERT INTO medication_history
         (patient_id, drug_id, event_type, event_date, notes)
         VALUES (?, NULL, 'dispensed', datetime('now'), ?)`,
        [
          patientId,
          `AI prescription analysis completed. Status: ${analysisReport.overall_summary.overall_status}. ` +
          `Total flags: ${analysisReport.overall_summary.total_flags_raised} ` +
          `(Critical: ${analysisReport.overall_summary.critical_flags}, Warning: ${analysisReport.overall_summary.warning_flags})`
        ]
      );
    } catch (error) {
      logger.error('Failed to log AI analysis event:', { error });
    }

    // 3. Insert risk findings from Check 3
    for (const finding of analysisReport.check_3_risk_score.findings) {
      const drugId = getDrugIdByName(finding.drug_name);
      if (!drugId) continue;

      try {
        const result = execute(
          `INSERT INTO risk_scores
           (patient_id, drug_id, risk_type, risk_score, 
            trigger_reason, recommendation, rems_required, override_allowed, assessed_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))`,
          [
            patientId,
            drugId,
            finding.risk_type,
            finding.risk_score,
            finding.trigger_reason,
            finding.recommendation,
            finding.rems_required ? 1 : 0,
            finding.override_allowed ? 1 : 0,
          ]
        );

        if (result.changes > 0) {
          savedRisks++;
        }
      } catch (error) {
        logger.error(`Failed to save risk for ${finding.drug_name}:`, {
          error,
          drugName: finding.drug_name,
          riskType: finding.risk_type,
        });
      }
    }

    // 4. Record audit trail
    try {
      execute(
        `INSERT INTO audit_log
         (table_name, record_id, action, changed_by, changed_at, new_values)
         VALUES ('prescriptions', NULL, 'ai_prescription_analysis', 
                 'prescription_ai', datetime('now'), ?)`,
        [JSON.stringify({
          patient_id: patientId,
          drugs_analyzed: ocrResult.extracted_drugs.length,
          drugs_matched: ocrResult.extracted_drugs.filter(d => d.matched_drug_id).length,
          overall_status: analysisReport.overall_summary.overall_status,
          total_flags: analysisReport.overall_summary.total_flags_raised,
          critical_flags: analysisReport.overall_summary.critical_flags,
          warning_flags: analysisReport.overall_summary.warning_flags,
          priority_actions: analysisReport.overall_summary.priority_actions.length,
          timestamp: analysisReport.overall_summary.reviewed_by_ai_at,
        })]
      );
    } catch (error) {
      logger.error('Failed to record audit trail:', { error });
    }
  });

  return { savedPrescriptions, savedRisks };
}

/**
 * Helper: Get drug ID by INN name
 */
function getDrugIdByName(innName: string): number | null {
  const result = queryOne<{ drug_id: number }>(
    'SELECT drug_id FROM medicine_master WHERE LOWER(inn_name) = LOWER(?)',
    [innName]
  );
  return result?.drug_id || null;
}

/**
 * Update prescription status after approval
 */
export async function approvePrescription(
  prescriptionId: number,
  approvedBy: string
): Promise<void> {
  execute(
    `UPDATE prescriptions 
     SET status = 'filled'
     WHERE rx_id = ?`,
    [prescriptionId]
  );

  // Log approval event
  const prescription = queryOne<{ patient_id: number; drug_id: number }>(
    'SELECT patient_id, drug_id FROM prescriptions WHERE rx_id = ?',
    [prescriptionId]
  );

  if (prescription) {
    execute(
      `INSERT INTO medication_history
       (patient_id, rx_id, drug_id, event_type, event_date, administered_by, notes)
       VALUES (?, ?, ?, 'dispensed', datetime('now'), ?, ?)`,
      [
        prescription.patient_id,
        prescriptionId,
        prescription.drug_id,
        approvedBy,
        'Prescription approved after AI analysis review'
      ]
    );
  }
}

/**
 * Reject prescription with reason
 */
export async function rejectPrescription(
  prescriptionId: number,
  rejectedBy: string,
  reason: string
): Promise<void> {
  execute(
    `UPDATE prescriptions 
     SET status = 'cancelled'
     WHERE rx_id = ?`,
    [prescriptionId]
  );

  // Log rejection event
  const prescription = queryOne<{ patient_id: number; drug_id: number }>(
    'SELECT patient_id, drug_id FROM prescriptions WHERE rx_id = ?',
    [prescriptionId]
  );

  if (prescription) {
    execute(
      `INSERT INTO medication_history
       (patient_id, rx_id, drug_id, event_type, event_date, administered_by, notes)
       VALUES (?, ?, ?, 'discontinued', datetime('now'), ?, ?)`,
      [
        prescription.patient_id,
        prescriptionId,
        prescription.drug_id,
        rejectedBy,
        `Prescription rejected: ${reason}`
      ]
    );
  }
}

/**
 * Create audit_log table if it doesn't exist
 */
export function ensureAuditLogTable(): void {
  try {
    execute(`
      CREATE TABLE IF NOT EXISTS audit_log (
        audit_id INTEGER PRIMARY KEY AUTOINCREMENT,
        table_name TEXT NOT NULL,
        record_id INTEGER,
        action TEXT NOT NULL,
        changed_by TEXT NOT NULL,
        changed_at TEXT NOT NULL,
        old_values TEXT,
        new_values TEXT,
        created_at TEXT DEFAULT (datetime('now'))
      )
    `);
  } catch (error) {
    logger.error('Failed to create audit_log table:', { error });
  }
}

// Ensure audit_log table exists on module load
ensureAuditLogTable();
