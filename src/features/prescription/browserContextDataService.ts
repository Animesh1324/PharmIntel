import type { AnalysisContext } from './aiPromptBuilder';
import type { ExtractedDrug } from './types/ocrTypes';

const DEFAULT_PATIENT = {
  age_years: 45,
  sex: 'other' as const,
  weight_kg: 70,
  renal_gfr: 90,
  hepatic_score: 'unknown',
  allergies: [] as string[],
  pregnancy_status: 'unknown' as const,
};

interface BrowserPatientProfile {
  age?: number;
  sex?: string;
  allergies?: string[];
  weight?: number;
}

function mapSex(value?: string): AnalysisContext['patient']['sex'] {
  const normalized = (value || '').toLowerCase();
  if (normalized === 'male' || normalized === 'female') {
    return normalized;
  }
  return 'other';
}

export async function gatherAnalysisContext(
  patientId: number | string,
  extractedDrugs: ExtractedDrug[],
  patientProfile?: BrowserPatientProfile | null
): Promise<AnalysisContext> {
  const profile = patientProfile || {};

  return {
    patient: {
      patient_id: patientId,
      age_years: profile.age ?? DEFAULT_PATIENT.age_years,
      sex: mapSex(profile.sex),
      weight_kg: profile.weight ?? DEFAULT_PATIENT.weight_kg,
      renal_gfr: DEFAULT_PATIENT.renal_gfr,
      hepatic_score: DEFAULT_PATIENT.hepatic_score,
      allergies: Array.isArray(profile.allergies) ? profile.allergies : DEFAULT_PATIENT.allergies,
      pregnancy_status: DEFAULT_PATIENT.pregnancy_status,
    },
    current_medications: [],
    medication_history: [],
    known_interactions: [],
    active_risk_flags: [],
    active_recalls: [],
    pricing_data: [],
    disease_mapping_data: [],
    lab_monitoring_data: [],
    dosage_guidelines_data: [],
    food_interactions_data: [],
    extracted_drugs: extractedDrugs,
  };
}
