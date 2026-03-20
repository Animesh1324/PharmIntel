/**
 * Prescription AI Analysis Service
 * Performs comprehensive 6-check safety analysis on prescriptions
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
   * Analyze prescription with all 6 safety checks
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
        report = JSON.parse(content);
      } catch (error) {
        throw {
          code: 'PARSE_ERROR',
          message: 'Failed to parse AI response as JSON',
          details: { content, error },
        } as AnalysisError;
      }

      // Validate report structure
      this.validateReport(report);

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

  if (hasWarning || hasMajorInteraction || hasHighRisk || hasOverdose) {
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
