import type { PrescriptionAnalysisReport } from './types/analysisTypes';
import type { PrescriptionExtractionResult } from './types/ocrTypes';

interface SavedAnalysisRecord {
  id: string;
  patientId: number | string;
  savedAt: string;
  status: PrescriptionAnalysisReport['overall_summary']['overall_status'];
  extractedCount: number;
  matchedCount: number;
  riskCount: number;
}

const STORAGE_KEY = 'pharmaintel.analysis-writeback.v1';

function canUseStorage(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

function readRecords(): SavedAnalysisRecord[] {
  if (!canUseStorage()) {
    return [];
  }
  const raw = window.localStorage.getItem(STORAGE_KEY);
  return raw ? (JSON.parse(raw) as SavedAnalysisRecord[]) : [];
}

function writeRecords(records: SavedAnalysisRecord[]): void {
  if (!canUseStorage()) {
    return;
  }
  window.localStorage.setItem(STORAGE_KEY, JSON.stringify(records));
}

export async function saveAnalysisResults(
  patientId: number | string,
  analysisReport: PrescriptionAnalysisReport,
  ocrResult: PrescriptionExtractionResult
): Promise<{ savedPrescriptions: number; savedRisks: number }> {
  const savedPrescriptions = ocrResult.extracted_drugs.filter((drug) => Boolean(drug.matched_drug_id)).length;
  const savedRisks = analysisReport.check_3_risk_score.findings.length;

  const next: SavedAnalysisRecord = {
    id: `analysis-${Date.now()}`,
    patientId,
    savedAt: new Date().toISOString(),
    status: analysisReport.overall_summary.overall_status,
    extractedCount: ocrResult.extracted_drugs.length,
    matchedCount: savedPrescriptions,
    riskCount: savedRisks,
  };

  const current = readRecords();
  current.unshift(next);
  writeRecords(current.slice(0, 100));

  return { savedPrescriptions, savedRisks };
}

export async function approvePrescription(_prescriptionId: number, _approvedBy: string): Promise<void> {
  return;
}

export async function rejectPrescription(
  _prescriptionId: number,
  _rejectedBy: string,
  _reason: string
): Promise<void> {
  return;
}
