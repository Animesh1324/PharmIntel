/**
 * AI Analysis Response Types
 * Defines the structure for the 6-check prescription analysis report
 */

/**
 * Check 1: Medication History Conflicts
 */
export interface MedicationHistoryConflict {
  drug_name: string;
  conflict_type: 'duplicate' | 'prior_adverse_reaction' | 'recently_discontinued' | 'allergy_match';
  detail: string;
  prior_event_date: string | null;
  prior_outcome: string | null;
  action_required: string;
}

export interface Check1MedicationHistoryConflicts {
  status: 'clear' | 'warning' | 'critical';
  findings: MedicationHistoryConflict[];
  summary: string;
}

/**
 * Check 2: Drug Interaction Alerts
 */
export interface DrugInteractionAlert {
  drug_a: string;
  drug_b: string;
  severity: 'contraindicated' | 'major' | 'moderate' | 'minor';
  mechanism: string;
  effect: string;
  management: string;
  qt_prolongation_risk: boolean;
  source: string;
}

export interface Check2DrugInteractionAlerts {
  status: 'clear' | 'warning' | 'critical';
  findings: DrugInteractionAlert[];
  summary: string;
}

/**
 * Check 3: Risk Score
 */
export interface RiskScoreFinding {
  drug_name: string;
  risk_type: 'beers-criteria' | 'renal-dosing' | 'hepatic-dosing' | 'narrow-ti-polydrug' | 'contraindication' | 'rems-required' | 'duplicate-therapy';
  risk_level: 'low' | 'moderate' | 'high' | 'critical';
  risk_score: number; // 0-100
  trigger_reason: string;
  recommendation: string;
  rems_required: boolean;
  override_allowed: boolean;
}

export interface Check3RiskScore {
  status: 'clear' | 'warning' | 'critical';
  findings: RiskScoreFinding[];
  summary: string;
}

/**
 * Check 4: Dosage Validation
 */
export interface DosageValidationFinding {
  drug_name: string;
  prescribed_dose: string;
  prescribed_frequency: string;
  standard_dose_range: string;
  max_daily_dose: string;
  patient_adjusted_dose: string;
  adjustment_reason: string | null;
  evidence_level: 'A' | 'B' | 'C';
  verdict: 'correct' | 'underdose' | 'overdose' | 'requires_adjustment';
}

export interface Check4DosageValidation {
  status: 'clear' | 'warning' | 'critical';
  findings: DosageValidationFinding[];
  summary: string;
}

/**
 * Check 5: Recall and Safety Alerts
 */
export interface RecallSafetyAlert {
  drug_name: string;
  alert_type: 'recall' | 'faers_signal' | 'shortage';
  recall_class: 'Class I' | 'Class II' | 'Class III' | null;
  recall_reason: string | null;
  faers_signal_score: number | null;
  adverse_event: string | null;
  meddra_pt_code: string | null;
  is_shortage: boolean;
  action_required: string;
}

export interface Check5RecallSafetyAlerts {
  status: 'clear' | 'warning' | 'critical';
  findings: RecallSafetyAlert[];
  summary: string;
}

/**
 * Check 6: Pricing and Alternatives
 */
export interface GenericAlternative {
  brand_name: string;
  manufacturer: string;
  te_code: string; // Therapeutic equivalence code
  is_biosimilar: boolean;
}

export interface PricingAlternativeFinding {
  drug_name: string;
  nadac_price_usd: number;
  awp_price_usd: number;
  country: 'US' | 'IN';
  is_shortage: boolean;
  generic_available: boolean;
  generic_alternatives: GenericAlternative[];
  cost_saving_note: string | null;
}

export interface Check6PricingAlternatives {
  status: 'reviewed';
  findings: PricingAlternativeFinding[];
  summary: string;
}

export interface MonitoringRecommendations {
  tests: string[];
  followups: string[];
  counseling: string[];
  hydrationTips?: string[];
  lifestyleTips?: string[];
}

/**
 * Overall Summary
 */
export interface OverallSummary {
  total_drugs_extracted: number;
  total_flags_raised: number;
  critical_flags: number;
  warning_flags: number;
  overall_status: 'SAFE_TO_DISPENSE' | 'REQUIRES_REVIEW' | 'DO_NOT_DISPENSE';
  priority_actions: string[];
  reviewed_by_ai_at: string; // ISO 8601 timestamp
  disclaimer: string;
}

/**
 * Complete Prescription Analysis Report
 */
export interface PrescriptionAnalysisReport {
  prescription_extraction: {
    status: 'success' | 'partial' | 'failed';
    confidence: 'high' | 'medium' | 'low';
    unreadable_fields: string[];
    extracted_drugs: Array<{
      drug_name_as_written: string;
      matched_inn_name: string | null;
      matched_drug_id: number | null;
      dose: string;
      frequency: string;
      route: string;
      duration: string | null;
      prescriber_note: string | null;
    }>;
  };
  check_1_medication_history_conflicts: Check1MedicationHistoryConflicts;
  check_2_drug_interaction_alerts: Check2DrugInteractionAlerts;
  check_3_risk_score: Check3RiskScore;
  check_4_dosage_validation: Check4DosageValidation;
  check_5_recall_and_safety_alerts: Check5RecallSafetyAlerts;
  check_6_pricing_and_alternatives: Check6PricingAlternatives;
  diet_precaution_engine?: {
    per_medicine: Array<{
      medicine: string;
      drugId?: string;
      guidance: {
        foodAdvisory: string;
        alcoholWarning: string;
        milkInteraction: string;
        citrusInteraction: string;
        spicyFoodWarning: string;
        caffeineWarning: string;
        fastingWarning: string;
        recommendedFoods: string[];
        avoidFoods: string[];
        hydrationAdvice: string;
        mealTiming: string;
        lifestylePrecautions: string[];
      };
    }>;
    aggregated: {
      avoidFoods: string[];
      recommendedFoods: string[];
      lifestylePrecautions: string[];
      mealTiming: string[];
      hydrationAdvice?: string[];
      summary: string;
    };
  };
  monitoring_recommendations?: MonitoringRecommendations;
  overall_summary: OverallSummary;
}

/**
 * Analysis request options
 */
export interface AnalysisOptions {
  /** Include detailed raw analysis in response */
  includeRawResponse?: boolean;
  
  /** Maximum tokens for AI response */
  maxTokens?: number;
  
  /** Temperature (0-1, lower = more deterministic) */
  temperature?: number;
  
  /** Skip specific checks (for testing) */
  skipChecks?: Array<1 | 2 | 3 | 4 | 5 | 6>;
}

/**
 * Analysis result with metadata
 */
export interface AnalysisResult {
  /** The structured analysis report */
  report: PrescriptionAnalysisReport;
  
  /** Analysis metadata */
  metadata: {
    analysis_id: string;
    started_at: string;
    completed_at: string;
    duration_ms: number;
    model_used: string;
    tokens_used: {
      prompt: number;
      completion: number;
      total: number;
    };
  };
  
  /** Raw AI response (if includeRawResponse = true) */
  raw_response?: string;
}

/**
 * Analysis error
 */
export interface AnalysisError {
  code: 'INVALID_INPUT' | 'API_ERROR' | 'PARSE_ERROR' | 'VALIDATION_ERROR';
  message: string;
  details?: unknown;
}
