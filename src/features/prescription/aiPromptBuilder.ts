/**
 * AI Prompt Template Builder
 * Constructs the comprehensive prompt for prescription analysis
 * Based on the user's provided template with all 6 safety checks
 */

import type { ExtractedDrug } from './types/ocrTypes';

/**
 * Patient context for analysis
 */
export interface PatientContext {
  patient_id: number | string;
  age_years: number;
  sex: 'male' | 'female' | 'other';
  weight_kg: number;
  renal_gfr: number; // mL/min
  hepatic_score: string; // 'normal', 'mild', 'moderate', 'severe'
  allergies: string[]; // List of known allergies
  pregnancy_status: 'unknown' | 'not_pregnant' | 'pregnant' | 'breastfeeding';
}

/**
 * Current active medication
 */
export interface ActiveMedication {
  inn_name: string;
  strength: string;
  frequency: string;
  route: string;
  rx_date: string;
  status: 'active' | 'discontinued' | 'completed';
}

/**
 * Medication history event
 */
export interface MedicationHistoryEvent {
  event_date: string;
  event_type: 'prescribed' | 'dispensed' | 'adverse_reaction' | 'discontinued';
  inn_name: string;
  outcome: string | null;
  notes: string | null;
}

/**
 * Known drug interaction
 */
export interface KnownInteraction {
  drug_a: string;
  drug_b: string;
  severity: 'contraindicated' | 'major' | 'moderate' | 'minor';
  effect_description: string;
}

/**
 * Active risk flag
 */
export interface RiskFlag {
  risk_type: string;
  risk_level: 'low' | 'moderate' | 'high' | 'critical';
  inn_name: string;
  trigger_reason: string;
}

/**
 * Active recall
 */
export interface ActiveRecall {
  brand_name: string;
  ndc_code: string;
  recall_class: 'I' | 'II' | 'III';
  reason_for_recall: string;
}

/**
 * Generic alternative info
 */
export interface GenericAlternative {
  brand_name: string;
  manufacturer: string;
  te_code: string;
  is_biosimilar: boolean;
}

/**
 * Drug pricing info
 */
export interface DrugPricing {
  inn_name: string;
  nadac_price_usd: number | null;
  awp_price_usd: number | null;
  country: string;
  is_shortage: boolean;
  generic_alternatives: GenericAlternative[];
}

/**
 * Disease Mapping Data
 */
export interface DiseaseMapData {
  medicine_name: string;
  drug_class: string;
  common_indications: string[];
  contraindications: string[];
  pregnancy_risk: { category: string; explanation: string };
}

/**
 * Lab Monitoring Data
 */
export interface LabMonitorData {
  medicine_name: string;
  required_tests: { testName: string; reason: string }[];
  frequency: string;
  danger_signs: string[];
}

/**
 * Dosage Guideline Data
 */
export interface DosageGuidelineData {
  medicine_name: string;
  standard_dosing: string;
  renal_adjustment: string;
  hepatic_adjustment: string;
  geriatric_adjustment: string;
  pediatric_adjustment: string;
}

/**
 * Food Interaction Data
 */
export interface FoodInteractionData {
  medicine_name: string;
  interactions: string[];
  recommendations: string[];
}

/**
 * Complete analysis context
 */
export interface AnalysisContext {
  patient: PatientContext;
  current_medications: ActiveMedication[];
  medication_history: MedicationHistoryEvent[];
  known_interactions: KnownInteraction[];
  active_risk_flags: RiskFlag[];
  active_recalls: ActiveRecall[];
  pricing_data: DrugPricing[];
  disease_mapping_data: DiseaseMapData[];
  lab_monitoring_data: LabMonitorData[];
  dosage_guidelines_data: DosageGuidelineData[];
  food_interactions_data: FoodInteractionData[];
  extracted_drugs: ExtractedDrug[];
}

/**
 * Build the system prompt for AI analysis
 */
export function buildSystemPrompt(): string {
  return `You are a clinical pharmacy AI assistant embedded in a Pharma Research & Analytics Platform. Your job is to:

1. Cross-check extracted drugs against the patient's full medication history, interaction database, risk engine, safety alerts, dosage guidelines, recall database and pricing database.
  2. Return a single structured JSON report covering all 8 comprehensive safety and lifestyle checks.
  3. Explicitly assess: side effects, contraindications, drug–drug interactions, duplicate therapy, overdose/underdose, renal/hepatic and age-based adjustments, pregnancy/breastfeeding safety, antibiotic/steroid misuse signals, monitoring needs (LFT, RFT, ECG, levels), and food/water/lifestyle guidance.
  4. Surface actionable monitoring steps and counseling points (diet/water/lifestyle) when risk is detected.
  5. Never make up drug names. If you cannot identify a drug clearly, flag it as UNREADABLE.
  6. Never provide final clinical decisions. Always flag issues for review by a licensed pharmacist or doctor.
  7. Provide a "Clinical Reasoning Trace" at the start of your JSON response to show your step-by-step thinking process.
  8. Respond only in the JSON format specified. No prose outside the JSON.

CRITICAL RULES:
- Use ONLY the data provided in the context
- Do not make assumptions about missing data
- Flag all potential safety issues, even minor ones
- Provide clear, actionable recommendations
- Consider drug interactions, allergies, renal/hepatic function, age, and pregnancy status
- Deeply analyze lifestyle factors: diet (food interactions), hydration, sun exposure, sleep, and machinery operation for Check 7.
- Propose specific clinical monitoring (labs, vitals) for Check 8.`;
}

/**
 * Build the user prompt with all context
 */
export function buildUserPrompt(context: AnalysisContext): string {
  const { 
    patient, current_medications, medication_history, known_interactions, 
    active_risk_flags, active_recalls, pricing_data,
    disease_mapping_data, lab_monitoring_data, dosage_guidelines_data, food_interactions_data,
    extracted_drugs 
  } = context;

  return `A patient has uploaded a prescription. Analyse it and run all 8 comprehensive safety and lifestyle checks.

---

PATIENT CONTEXT (from database):
  Patient ID          : ${patient.patient_id}
  Age                 : ${patient.age_years} years
  Sex                 : ${patient.sex}
  Weight              : ${patient.weight_kg} kg
  Renal GFR           : ${patient.renal_gfr} mL/min
  Hepatic Score       : ${patient.hepatic_score}
  Known Allergies     : ${patient.allergies.length > 0 ? patient.allergies.join(', ') : 'None documented'}
  Pregnancy Status    : ${patient.pregnancy_status}

---

CURRENT ACTIVE MEDICATIONS (from prescriptions + medication_history tables):
${current_medications.length > 0
  ? current_medications.map(med => 
      `  - ${med.inn_name} ${med.strength} ${med.frequency} ${med.route} — started ${med.rx_date} — status: ${med.status}`
    ).join('\n')
  : '  - No current medications on record'
}

---

MEDICATION HISTORY EVENTS (from medication_history table, last 12 months):
${medication_history.length > 0
  ? medication_history.map(event =>
      `  - ${event.event_date} | ${event.event_type} | ${event.inn_name} | ${event.outcome || 'NULL'} | ${event.notes || 'No notes'}`
    ).join('\n')
  : '  - No medication history events on record'
}

---

KNOWN INTERACTIONS FOR THIS PATIENT (from interactions + food_interactions tables):
${known_interactions.length > 0
  ? known_interactions.map(interaction =>
      `  - ${interaction.drug_a} + ${interaction.drug_b} — severity: ${interaction.severity} — ${interaction.effect_description}`
    ).join('\n')
  : '  - No known interactions on record'
}

---

ACTIVE RISK FLAGS FOR THIS PATIENT (from risk_scores table):
${active_risk_flags.length > 0
  ? active_risk_flags.map(risk =>
      `  - ${risk.risk_type} | ${risk.risk_level} | ${risk.inn_name} | ${risk.trigger_reason}`
    ).join('\n')
  : '  - No active risk flags'
}

---

ACTIVE RECALLS (from recall table — status = 'ongoing'):
${active_recalls.length > 0
  ? active_recalls.map(recall =>
      `  - ${recall.brand_name} ${recall.ndc_code} — Class ${recall.recall_class} — ${recall.reason_for_recall}`
    ).join('\n')
  : '  - No active recalls'
}

---

PRICING & ALTERNATIVES (from pricing + brand_generic_map tables):
${pricing_data.length > 0
  ? pricing_data.map(price =>
      `  - ${price.inn_name}: NADAC $${price.nadac_price_usd}/unit | AWP $${price.awp_price_usd}/unit | shortage: ${price.is_shortage ? 'Yes' : 'No'}
     Generic alternatives: ${price.generic_alternatives.length > 0
       ? price.generic_alternatives
           .map((alt) => `${alt.brand_name} (${alt.manufacturer}, TE:${alt.te_code})`)
           .join(', ')
       : 'None available'}`
    ).join('\n')
  : '  - No pricing data available'
}

---

REFERENCE DATA (DISEASE, MONITORING, DOSAGE, FOOD):
${disease_mapping_data && disease_mapping_data.length > 0
  ? disease_mapping_data.map(d => 
      `  - ${d.medicine_name} (${d.drug_class}):
         Indications: ${d.common_indications.join(', ')}
         Pregnancy Risk: Cat ${d.pregnancy_risk.category} - ${d.pregnancy_risk.explanation}
         Contraindications: ${d.contraindications.join(', ')}`
    ).join('\n') 
  : '  - No disease mapping data found'}

${lab_monitoring_data && lab_monitoring_data.length > 0
  ? lab_monitoring_data.map(l =>
      `  - ${l.medicine_name}:
         Monitor: ${l.required_tests.map(t => `${t.testName} (${t.reason})`).join(', ')}
         Freq: ${l.frequency}
         Danger Signs: ${l.danger_signs.join(', ')}`
    ).join('\n')
  : '  - No lab monitoring data found'}

${dosage_guidelines_data && dosage_guidelines_data.length > 0
  ? dosage_guidelines_data.map(d =>
      `  - ${d.medicine_name}:
         Standard: ${d.standard_dosing}
         Renal Adj: ${d.renal_adjustment}
         Hepatic Adj: ${d.hepatic_adjustment}
         Geriatric Adj: ${d.geriatric_adjustment}`
    ).join('\n')
  : '  - No specific dosage guidelines found'}

${food_interactions_data && food_interactions_data.length > 0
  ? food_interactions_data.map(f =>
      `  - ${f.medicine_name}:
         Interactions: ${f.interactions.join('; ')}
         Advice: ${f.recommendations.join('; ')}`
    ).join('\n')
  : '  - No specific food interactions found'}

---

EXTRACTED PRESCRIPTION DRUGS:
${extracted_drugs.map((drug, index) =>
  `${index + 1}. ${drug.drug_name_as_written}
     Dose:       ${drug.dose}
     Frequency:  ${drug.frequency}
     Route:      ${drug.route}
     Duration:   ${drug.duration || 'Not specified'}
     Note:       ${drug.prescriber_note || 'None'}`
).join('\n\n')}

---

INSTRUCTIONS:
Run all 8 checks for each extracted drug against the patient data provided above.
Explicitly call out: duplicate therapy (same class/INN), overdose/underdose vs renal/hepatic function, age/pregnancy precautions, antibiotic/steroid misuse patterns, required monitoring (LFT, RFT, ECG, drug levels), and diet/water/lifestyle guidance.
Return your full analysis in the exact JSON format specified in your system instructions.`;
}

/**
 * Get the expected JSON output schema
 */
export function getExpectedOutputSchema(): string {
  return `{
  "clinical_reasoning_trace": {
    "step_1_extraction_validity": "Analyze text clarity (string)",
    "step_2_clinical_context_match": "Analyze patient fit (string)",
    "step_3_safety_logic": "Outcome of cross-reference (string)",
    "final_verdict_reasoning": "Synthesis (string)"
  },
  "prescription_extraction": {
    "status": "success | partial | failed",
    "confidence": "high | medium | low",
    "unreadable_fields": [],
    "extracted_drugs": []
  },
  "check_1_medication_history_conflicts": {
    "status": "clear | warning | critical",
    "findings": [],
    "summary": "string"
  },
  "check_2_drug_interaction_alerts": {
    "status": "clear | warning | critical",
    "findings": [],
    "summary": "string"
  },
  "check_3_risk_score": {
    "status": "clear | warning | critical",
    "findings": [],
    "summary": "string"
  },
  "check_4_dosage_validation": {
    "status": "clear | warning | critical",
    "findings": [],
    "summary": "string"
  },
  "check_5_recall_and_safety_alerts": {
    "status": "clear | warning | critical",
    "findings": [],
    "summary": "string"
  },
  "check_6_pricing_and_alternatives": {
    "status": "reviewed",
    "findings": [],
    "summary": "string"
  },
  "check_7_lifestyle_optimization": {
    "status": "optimized",
    "per_drug_guidance": [
      {
        "drug_name": "string",
        "guidance": {
          "nutrition_advice": {
            "recommended_foods": ["string"],
            "foods_to_avoid": ["string"],
            "alcohol_warning": "string",
            "caffeine_advisory": "string",
            "meal_timing": "before_meal | after_meal | with_food | empty_stomach | any_time",
            "specific_dietary_deficiency_risk": ["string"]
          },
          "hydration_guide": {
            "daily_water_intake_liters": 0,
            "reason": "string",
            "electrolyte_balance_tips": "string"
          },
          "activity_readiness": {
            "allowed_activities": ["string"],
            "restricted_activities": ["string"],
            "sun_exposure_warning": true
          },
          "sleep_optimization": {
            "drowsiness_risk": true,
            "insomnia_risk": true,
            "optimal_administration_time": "string"
          }
        }
      }
    ],
    "overall_lifestyle_summary": "string"
  },
  "check_8_clinical_monitoring": {
    "status": "action_required | routine_monitoring | none",
    "required_labs": [
      {
        "test_name": "string",
        "frequency": "string",
        "rationale": "string",
        "critical_thresholds": "string"
      }
    ],
    "vital_signs_to_watch": ["string"],
    "symptom_watch_list": ["string"]
  },
  "overall_summary": {
    "total_drugs_extracted": 0,
    "total_flags_raised": 0,
    "critical_flags": 0,
    "warning_flags": 0,
    "overall_status": "SAFE_TO_DISPENSE | REQUIRES_REVIEW | DO_NOT_DISPENSE",
    "priority_actions": [],
    "reviewed_by_ai_at": "ISO 8601 timestamp",
    "disclaimer": "This report is AI-generated for clinical decision support only."
  }
}`;
}
