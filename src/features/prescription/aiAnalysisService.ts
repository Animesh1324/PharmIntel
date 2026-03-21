/**
 * Prescription AI Analysis Service
 * Performs comprehensive 8-check safety analysis on prescriptions
 * 
 * Features:
 * - Medication history conflict detection
 * - Drug interaction checking
 * - Risk scoring
 * - Dosage validation
 * - Recall and safety alerts
 * - Pricing and alternatives
 */

import { openaiProxy } from '../../services/openaiProxy';
import { cachedAPICall, generateCacheKey } from '../../services/apiCache';
import { v4 as uuidv4 } from 'uuid';
import {
  buildSystemPrompt,
  buildUserPrompt,
  getExpectedOutputSchema,
  type AnalysisContext
} from './aiPromptBuilder';
import { enhanceAnalysisWithExternalAPIs } from './analysisEnhancer';
import type {
  PrescriptionAnalysisReport,
  AnalysisResult,
  AnalysisOptions,
  AnalysisError
} from './types/analysisTypes';

const DEFAULT_OPTIONS: AnalysisOptions = {
  includeRawResponse: false,
  maxTokens: 4000,
  temperature: 0.2, // Low temperature for consistent medical analysis
  skipChecks: [],
};

/**
 * Prescription AI Analysis Service
 * Now uses secure backend proxy instead of client-side API key
 */
export class PrescriptionAIAnalysisService {
  private options: AnalysisOptions;

  constructor(_apiKey: string, options: AnalysisOptions = {}) {
    // No longer initializing OpenAI client - using proxy instead
    // apiKey parameter kept for backwards compatibility but not used
    this.options = { ...DEFAULT_OPTIONS, ...options };
  }

  /**
   * Analyze prescription with all 8 safety/lifestyle checks
   */
  async analyzePrescription(
    context: AnalysisContext,
    options?: AnalysisOptions
  ): Promise<AnalysisResult> {
    const analysisId = uuidv4();
    const startTime = Date.now();
    const opts = { ...this.options, ...options };

    try {
      // Build prompts
      const systemPrompt = buildSystemPrompt();
      const userPrompt = buildUserPrompt(context);
      const schema = getExpectedOutputSchema();

      // Add schema to user prompt
      const fullUserPrompt = `${userPrompt}

---

REQUIRED JSON OUTPUT FORMAT:
${schema}

IMPORTANT: Return ONLY the JSON object. Do not include any explanatory text before or after the JSON.`;

      const cacheKey = generateCacheKey(
        'prescription-ai',
        'analyze',
        context.patient.patient_id,
        context.extracted_drugs.map((drug) => `${drug.drug_name_as_written}:${drug.dose}:${drug.frequency}`).join('|')
      );

      // Call OpenAI via secure proxy with short-lived cache for repeated requests
/* eslint-disable @typescript-eslint/no-explicit-any */
      const response = await cachedAPICall(
        cacheKey,
        async () => openaiProxy.createChatCompletion({
          model: 'gpt-4o',
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: fullUserPrompt },
          ],
          max_tokens: opts.maxTokens,
          temperature: opts.temperature,
        }) as any,
        { ttl: 30 * 60 * 1000 }
      );

      const endTime = Date.now();
      const content = response.choices[0]?.message?.content;

      if (!content) {
        throw {
          code: 'API_ERROR',
          message: 'Empty response from OpenAI API',
        } as AnalysisError;
      }

      // Parse JSON response
      let report: PrescriptionAnalysisReport;
      try {
        report = this.parseJsonContent(content) as PrescriptionAnalysisReport;
      } catch (error) {
        throw {
          code: 'PARSE_ERROR',
          message: 'Failed to parse AI response as JSON',
          details: { content, error },
        } as AnalysisError;
      }

      // Normalize and validate report structure
      report = this.ensureOptionalSections(report);
      this.validateReport(report);

      // Enhance with external APIs (FDA, RxNorm, DailyMed) - Check 5 & 2
      try {
        const enhancement = await enhanceAnalysisWithExternalAPIs(report);
        report = enhancement.report;
      } catch (e) {
        console.warn('External API enhancement skipped due to error:', e);
        // Continue with unenhanced report rather than failing
      }

      // Deterministic safety guards before returning (Checks 1 & 4 + final status calc)
      report = applyDeterministicSafetyGuards(report, context);

      // Build result
      const result: AnalysisResult = {
        report,
        metadata: {
          analysis_id: analysisId,
          started_at: new Date(startTime).toISOString(),
          completed_at: new Date(endTime).toISOString(),
          duration_ms: endTime - startTime,
          model_used: 'gpt-4o',
          tokens_used: {
            prompt: response.usage?.prompt_tokens || 0,
            completion: response.usage?.completion_tokens || 0,
            total: response.usage?.total_tokens || 0,
          },
        },
      };

      if (opts.includeRawResponse) {
        result.raw_response = content;
      }

      return result;

    } catch (error) {
      if ((error as AnalysisError).code) {
        throw error;
      }

      // Handle API errors
      const err = error as Error;
      throw {
        code: 'API_ERROR',
        message: `OpenAI API error: ${err.message || 'Unknown error'}`,
        details: error,
      } as AnalysisError;
    }
  }

  /**
   * Ensure optional deep checks exist to avoid UI crashes when model omits them
   */
  private ensureOptionalSections(report: PrescriptionAnalysisReport): PrescriptionAnalysisReport {
    const defaultLifestyle = {
      status: 'optimized',
      per_drug_guidance: [],
      overall_lifestyle_summary: ''
    } as PrescriptionAnalysisReport['check_7_lifestyle_optimization'];

    const defaultMonitoring = {
      status: 'none',
      required_labs: [],
      vital_signs_to_watch: [],
      symptom_watch_list: []
    } as PrescriptionAnalysisReport['check_8_clinical_monitoring'];

    return {
      ...report,
      check_7_lifestyle_optimization: report.check_7_lifestyle_optimization || defaultLifestyle,
      check_8_clinical_monitoring: report.check_8_clinical_monitoring || defaultMonitoring,
    };
  }

  /**
   * Validate report structure
   */
  private validateReport(report: PrescriptionAnalysisReport): void {
    const requiredKeys = [
      'prescription_extraction',
      'check_1_medication_history_conflicts',
      'check_2_drug_interaction_alerts',
      'check_3_risk_score',
      'check_4_dosage_validation',
      'check_5_recall_and_safety_alerts',
      'check_6_pricing_and_alternatives',
      'check_7_lifestyle_optimization',
      'check_8_clinical_monitoring',
      'overall_summary',
    ];

    const missingKeys = requiredKeys.filter(key => !(key in report));

    if (missingKeys.length > 0) {
      throw {
        code: 'VALIDATION_ERROR',
        message: `Report missing required keys: ${missingKeys.join(', ')}`,
        details: { missingKeys, report },
      } as AnalysisError;
    }

    // Validate overall_status
    const validStatuses = ['SAFE_TO_DISPENSE', 'REQUIRES_REVIEW', 'DO_NOT_DISPENSE'];
    if (!validStatuses.includes(report.overall_summary.overall_status)) {
      throw {
        code: 'VALIDATION_ERROR',
        message: `Invalid overall_status: ${report.overall_summary.overall_status}`,
        details: { validStatuses, actual: report.overall_summary.overall_status },
      } as AnalysisError;
    }
  }

  /**
   * Best-effort JSON parsing including fenced markdown blocks
   */
  private parseJsonContent(content: string): unknown {
    const trimmed = content.trim();
    const fenceMatch = trimmed.match(/```json\s*([\s\S]*?)\s*```/i);
    const payload = fenceMatch ? fenceMatch[1] : trimmed;
    if (!payload) {
      throw new Error('Empty JSON payload');
    }
    return JSON.parse(payload);
  }
}

/**
 * Factory function to create analysis service
 */
export function createAnalysisService(
  apiKey?: string,
  options?: AnalysisOptions
): PrescriptionAIAnalysisService {
  const key = apiKey || import.meta.env['VITE_OPENAI_API_KEY'] || 'proxy-mode';

  return new PrescriptionAIAnalysisService(key, options);
}

/**
 * Convenience function for one-off analysis
 */
export async function analyzePrescription(
  context: AnalysisContext,
  apiKey?: string,
  options?: AnalysisOptions
): Promise<AnalysisResult> {
  const service = createAnalysisService(apiKey, options);
  return service.analyzePrescription(context, options);
}

/**
 * Determine overall status based on findings
 * (Fallback logic if AI doesn't provide correct status)
 */
export function determineOverallStatus(report: PrescriptionAnalysisReport): 
  'SAFE_TO_DISPENSE' | 'REQUIRES_REVIEW' | 'DO_NOT_DISPENSE' {
  
  const checks = [
    report.check_1_medication_history_conflicts,
    report.check_2_drug_interaction_alerts,
    report.check_3_risk_score,
    report.check_4_dosage_validation,
    report.check_5_recall_and_safety_alerts,
  ];

  // DO_NOT_DISPENSE conditions
  const hasCritical = checks.some(check => check.status === 'critical');
  
  // Check for specific critical conditions
  const hasContraindication = report.check_2_drug_interaction_alerts.findings.some(
    f => f.severity === 'contraindicated'
  );
  
  const hasClassIRecall = report.check_5_recall_and_safety_alerts.findings.some(
    f => f.recall_class === 'Class I'
  );
  
  const hasAllergyMatch = report.check_1_medication_history_conflicts.findings.some(
    f => f.conflict_type === 'allergy_match'
  );

  if (hasCritical || hasContraindication || hasClassIRecall || hasAllergyMatch) {
    return 'DO_NOT_DISPENSE';
  }

  // REQUIRES_REVIEW conditions
  const hasWarning = checks.some(check => check.status === 'warning');
  
  const hasMajorInteraction = report.check_2_drug_interaction_alerts.findings.some(
    f => f.severity === 'major'
  );
  
  const hasHighRisk = report.check_3_risk_score.findings.some(
    f => f.risk_level === 'high' || f.risk_level === 'critical'
  );
  
  const hasOverdose = report.check_4_dosage_validation.findings.some(
    f => f.verdict === 'overdose' || f.verdict === 'requires_adjustment'
  );

  const hasMonitoringActions = report.check_8_clinical_monitoring?.status === 'action_required';

  if (hasWarning || hasMajorInteraction || hasHighRisk || hasOverdose || hasMonitoringActions) {
    return 'REQUIRES_REVIEW';
  }

  // SAFE_TO_DISPENSE
  return 'SAFE_TO_DISPENSE';
}

/**
 * Count flags by severity
 */
export function countFlags(report: PrescriptionAnalysisReport): {
  total: number;
  critical: number;
  warning: number;
} {
  let total = 0;
  let critical = 0;
  let warning = 0;

  const checks = [
    report.check_1_medication_history_conflicts,
    report.check_2_drug_interaction_alerts,
    report.check_3_risk_score,
    report.check_4_dosage_validation,
    report.check_5_recall_and_safety_alerts,
  ];

  checks.forEach(check => {
    const findingsCount = check.findings?.length || 0;
    total += findingsCount;
    
    if (check.status === 'critical') {
      critical += findingsCount;
    } else if (check.status === 'warning') {
      warning += findingsCount;
    }
  });

  return { total, critical, warning };
}

/**
 * Deterministic pre-checks for duplicate therapy and dose anomalies
 * Runs before returning the AI report so we always surface critical structural risks.
 */
function applyDeterministicSafetyGuards(
  report: PrescriptionAnalysisReport,
  context: AnalysisContext
): PrescriptionAnalysisReport {
  const normalizedExistingConflicts = new Set(
    report.check_1_medication_history_conflicts.findings.map(
      (f) => `${f.conflict_type}:${normalizeDrugName(f.drug_name)}`
    )
  );

  const duplicateFindings: typeof report.check_1_medication_history_conflicts.findings = [];
  const doseFindings: typeof report.check_4_dosage_validation.findings = [];

  const extractedByDrug = groupExtractedByDrug(report.prescription_extraction.extracted_drugs);

  // Duplicate therapy: same drug repeated in extraction or overlapping with active meds
  for (const [drugKey, entries] of extractedByDrug.entries()) {
    const primaryEntry = entries[0];
    if (!primaryEntry) continue;
    if (entries.length > 1 || isActiveMedAlreadyPresent(drugKey, context)) {
      if (!normalizedExistingConflicts.has(`duplicate:${drugKey}`)) {
        duplicateFindings.push({
          drug_name: primaryEntry.drug_name_as_written,
          conflict_type: 'duplicate',
          detail: entries.length > 1
            ? 'Same drug appears multiple times in the prescription'
            : 'Drug already active in current medication list',
          prior_event_date: null,
          prior_outcome: null,
          action_required: 'Hold dispensing, clarify single regimen with prescriber',
        });
      }
    }
  }

  // Dose anomalies: conflicting dose/frequency entries or very high aggregate daily dose
  for (const [_drugKey, entries] of extractedByDrug.entries()) {
    if (entries.length < 1) continue;
    const primaryEntry = entries[0];
    if (!primaryEntry) continue;

    const perDayDoses = entries
      .map((entry) => ({
        doseMg: parseDoseToMg(entry.dose),
        freqPerDay: parseFrequencyPerDay(entry.frequency),
        rawDose: entry.dose,
        rawFreq: entry.frequency,
        name: entry.drug_name_as_written,
      }))
      .filter((d) => d.doseMg !== null && d.freqPerDay !== null);

    const aggregateMgPerDay = perDayDoses.reduce((sum, d) => sum + (d.doseMg ?? 0) * (d.freqPerDay ?? 0), 0);
    const hasConflictingInstructions = new Set(entries.map((e) => `${(e.dose || '').toLowerCase()}|${(e.frequency || '').toLowerCase()}`)).size > 1;

    const exceedsGenericGuardrail = aggregateMgPerDay > 4000; // generic safeguard

    if (hasConflictingInstructions || exceedsGenericGuardrail) {
      doseFindings.push({
        drug_name: primaryEntry.drug_name_as_written,
        prescribed_dose: entries.map((e) => e.dose).join(' / '),
        prescribed_frequency: entries.map((e) => e.frequency).join(' / '),
        standard_dose_range: 'Unknown — requires pharmacist verification',
        max_daily_dose: exceedsGenericGuardrail ? `${aggregateMgPerDay} mg/day (calculated)` : 'Not provided',
        patient_adjusted_dose: '',
        adjustment_reason: hasConflictingInstructions
          ? 'Conflicting doses/frequencies detected for the same drug'
          : 'Aggregate daily dose exceeds conservative guardrail (4000 mg/day)',
        evidence_level: 'C',
        verdict: exceedsGenericGuardrail ? 'overdose' : 'requires_adjustment',
      });
    }
  }

  const enhancedCheck1 = {
    ...report.check_1_medication_history_conflicts,
    findings: [...report.check_1_medication_history_conflicts.findings, ...duplicateFindings],
    status: escalateStatus(report.check_1_medication_history_conflicts.status, duplicateFindings.length ? 'warning' : 'clear'),
  };

  const enhancedCheck4 = {
    ...report.check_4_dosage_validation,
    findings: [...report.check_4_dosage_validation.findings, ...doseFindings],
    status: escalateStatus(report.check_4_dosage_validation.status, determineDoseStatus(doseFindings)),
  };

  const enhancedReport: PrescriptionAnalysisReport = {
    ...report,
    check_1_medication_history_conflicts: enhancedCheck1,
    check_4_dosage_validation: enhancedCheck4,
  };

  // Recompute severity counters and overall status
  const { total, critical, warning } = countFlags(enhancedReport);
  enhancedReport.overall_summary.total_flags_raised = total;
  enhancedReport.overall_summary.critical_flags = critical;
  enhancedReport.overall_summary.warning_flags = warning;
  enhancedReport.overall_summary.overall_status = determineOverallStatus(enhancedReport);

  // Keep priority actions consistent
  if (duplicateFindings.length || doseFindings.length) {
    const extras: string[] = [];
    if (duplicateFindings.length) {
      extras.push('Duplicate therapy detected — confirm a single regimen before dispensing.');
    }
    if (doseFindings.length) {
      extras.push('Dose/frequency conflict detected — pharmacist review required.');
    }
    enhancedReport.overall_summary.priority_actions = Array.from(
      new Set([...(enhancedReport.overall_summary.priority_actions || []), ...extras])
    );
  }

  return enhancedReport;
}

function normalizeDrugName(name: string | null | undefined): string {
  return (name || '').trim().toLowerCase();
}

function groupExtractedByDrug(
  extracted: PrescriptionAnalysisReport['prescription_extraction']['extracted_drugs']
): Map<string, typeof extracted> {
  const map = new Map<string, typeof extracted>();
  extracted.forEach((entry) => {
    const key = normalizeDrugName(entry.matched_inn_name || entry.drug_name_as_written);
    if (!map.has(key)) {
      map.set(key, []);
    }
    map.get(key)!.push(entry);
  });
  return map;
}

function isActiveMedAlreadyPresent(drugKey: string, context: AnalysisContext): boolean {
  return context.current_medications.some(
    (med) => normalizeDrugName(med.inn_name) === drugKey && med.status === 'active'
  );
}

function parseDoseToMg(dose: string | null | undefined): number | null {
  if (!dose) return null;
  const match = dose.toLowerCase().match(/([0-9]+\.?[0-9]*)\s*(mcg|mg|g)/);
  if (!match) return null;
  const valuePart = match[1];
  const unit = match[2];
  if (!valuePart || !unit) return null;
  const value = parseFloat(valuePart);
  if (Number.isNaN(value)) return null;
  if (unit === 'g') return value * 1000;
  if (unit === 'mg') return value;
  if (unit === 'mcg') return value / 1000;
  return null;
}

function parseFrequencyPerDay(freq: string | null | undefined): number | null {
  if (!freq) return null;
  const cleaned = freq.toLowerCase();
  const map: Record<string, number> = {
    od: 1,
    qd: 1,
    daily: 1,
    once: 1,
    bid: 2,
    'b.i.d': 2,
    tid: 3,
    't.i.d': 3,
    qid: 4,
    q4h: 6,
    q6h: 4,
    q8h: 3,
    q12h: 2,
    q24h: 1,
    hs: 1,
    qhs: 1,
  };

  if (map[cleaned] !== undefined) {
    return map[cleaned];
  }

  const numericPerDay = cleaned.match(/(\d+)x\/?day/);
  if (numericPerDay) {
    const valuePart = numericPerDay[1];
    return valuePart ? parseInt(valuePart, 10) : null;
  }

  return null;
}

function escalateStatus(
  current: 'clear' | 'warning' | 'critical',
  incoming: 'clear' | 'warning' | 'critical'
): 'clear' | 'warning' | 'critical' {
  if (current === 'critical' || incoming === 'critical') return 'critical';
  if (current === 'warning' || incoming === 'warning') return 'warning';
  return 'clear';
}

function determineDoseStatus(
  newFindings: PrescriptionAnalysisReport['check_4_dosage_validation']['findings']
): 'clear' | 'warning' | 'critical' {
  if (newFindings.some((f) => f.verdict === 'overdose')) return 'critical';
  if (newFindings.length) return 'warning';
  return 'clear';
}
