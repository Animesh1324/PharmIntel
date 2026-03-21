/**
 * Contextual data service for prescriptions
 * Provides patient, prescriber, and clinical context
 */

/**
 * Context Data Service
 * Gathers patient context and medication data from database for AI analysis
 */

import { query, queryOne, getDrugByInnName } from '../../db/database';
import type {
  AnalysisContext,
  PatientContext,
  ActiveMedication,
  MedicationHistoryEvent,
  KnownInteraction,
  RiskFlag,
  ActiveRecall,
  DrugPricing,
  DiseaseMapData,
  LabMonitorData,
  DosageGuidelineData,
  FoodInteractionData
} from './aiPromptBuilder';
import type { ExtractedDrug } from './types/ocrTypes';

// Import JSON data for enhancement
import diseaseMappingDB from '../../db/data/diseaseMappingDB.json';
import labMonitoringDB from '../../db/data/labMonitoringDB.json';
import dosageGuidelinesDB from '../../db/data/dosageGuidelinesDB.json';
import foodInteractionDB from '../../db/data/foodInteractionDB.json';

const normalize = (value: string | null | undefined) => (value || '').trim().toLowerCase();

interface PatientRow {
  patient_id: number;
  age_years: number | null;
  sex: string | null;
  weight_kg: number | null;
  renal_gfr: number | null;
  hepatic_score: string | null;
  allergies: string | null;
  pregnancy_status: string | null;
}

interface CurrentMedicationRow {
  inn_name: string;
  strength: string | null;
  sig_instructions: string | null;
  route_of_admin: string | null;
  rx_date: string;
  status: string;
}

interface MedicationHistoryRow {
  event_date: string;
  event_type: string;
  inn_name: string;
  outcome: string | null;
  notes: string | null;
}

interface InteractionRow {
  interaction_id: number;
  drug_a: string;
  drug_b: string | null;
  severity: string;
  effect_description: string | null;
  management: string | null;
  qt_prolongation: number | boolean | null;
}

interface RiskRow {
  risk_type: string;
  risk_level: string;
  inn_name: string | null;
  trigger_reason: string;
}

interface RecallRow {
  brand_name: string | null;
  ndc_code: string | null;
  recall_class: string | null;
  reason_for_recall: string | null;
}

interface PricingRow {
  nadac_price_usd: number | null;
  awp_price_usd: number | null;
  country_code: string | null;
  is_shortage: number | boolean | null;
}

interface AlternativeRow {
  brand_name: string;
  manufacturer: string;
  te_code: string | null;
  is_biosimilar: number | boolean | null;
}

// Placeholder reserved for future drug id mapping queries
// type DrugIdRow = { drug_id: number };

/**
 * Gather complete analysis context for a patient
 * This is a template - you'll need to integrate with your actual database
 */
export async function gatherAnalysisContext(
  patientId: number | string,
  extractedDrugs: ExtractedDrug[]
): Promise<AnalysisContext> {
  
  // Gather all required data in parallel
  const [
    patient,
    currentMeds,
    history,
    interactions,
    riskFlags,
    recalls,
    pricing
  ] = await Promise.all([
    getPatientContext(patientId),
    getCurrentMedications(patientId),
    getMedicationHistory(patientId),
    getKnownInteractions(patientId, extractedDrugs),
    getActiveRiskFlags(patientId),
    getActiveRecalls(extractedDrugs),
    getDrugPricing(extractedDrugs),
  ]);

  // Enhance with JSON data
  const diseaseMapping = getDiseaseMappingData(extractedDrugs);
  const labMonitoring = getLabMonitoringData(extractedDrugs);
  const dosageGuidelines = getDosageGuidelinesData(extractedDrugs);
  const foodInteractions = getFoodInteractionsData(extractedDrugs);

  return {
    patient,
    current_medications: currentMeds,
    medication_history: history,
    known_interactions: interactions,
    active_risk_flags: riskFlags,
    active_recalls: recalls,
    pricing_data: pricing,
    disease_mapping_data: diseaseMapping,
    lab_monitoring_data: labMonitoring,
    dosage_guidelines_data: dosageGuidelines,
    food_interactions_data: foodInteractions,
    extracted_drugs: extractedDrugs,
  };
}

/**
 * Get patient demographics and clinical info
 */
async function getPatientContext(patientId: number | string): Promise<PatientContext> {
  const patient = queryOne<PatientRow>(
    `SELECT patient_id, age_years, sex, weight_kg, renal_gfr, 
            hepatic_score, allergies, pregnancy_status
     FROM patients
     WHERE patient_id = ?`,
    [patientId]
  );

  if (!patient) {
    throw new Error(`Patient not found: ${patientId}`);
  }

  const normalizedSex: PatientContext['sex'] = patient.sex === 'male' || patient.sex === 'female'
    ? patient.sex
    : 'other';

  const pregnancyStatus: PatientContext['pregnancy_status'] =
    patient.pregnancy_status === 'not_pregnant' ||
    patient.pregnancy_status === 'pregnant' ||
    patient.pregnancy_status === 'breastfeeding'
      ? patient.pregnancy_status
      : 'unknown';

  // Parse allergies (stored as comma-separated string or JSON)
  let allergies: string[] = [];
  if (patient.allergies) {
    try {
      allergies = JSON.parse(patient.allergies);
    } catch {
      allergies = patient.allergies.split(',').map((a: string) => a.trim()).filter(Boolean);
    }
  }

  return {
    patient_id: patient.patient_id,
    age_years: patient.age_years || 0,
    sex: normalizedSex,
    weight_kg: patient.weight_kg || 0,
    renal_gfr: patient.renal_gfr || 0,
    hepatic_score: patient.hepatic_score || 'unknown',
    allergies,
    pregnancy_status: pregnancyStatus,
  };
}

/**
 * Get patient's current active medications
 */
async function getCurrentMedications(patientId: number | string): Promise<ActiveMedication[]> {
  const meds = query<CurrentMedicationRow>(
    `SELECT p.rx_id, m.inn_name, m.strength, p.sig_instructions,
            m.route_of_admin, p.rx_date, p.status, p.days_supply
     FROM prescriptions p
     JOIN medicine_master m ON p.drug_id = m.drug_id
     WHERE p.patient_id = ?
       AND p.status = 'active'
     ORDER BY p.rx_date DESC`,
    [patientId]
  );

  return meds.map(med => {
    // Parse frequency from sig_instructions (e.g., "Take 1 tablet twice daily")
    let frequency = 'as directed';
    const sig = med.sig_instructions?.toLowerCase() || '';
    if (sig.includes('twice') || sig.includes('bid') || sig.includes('b.i.d')) {
      frequency = 'BID';
    } else if (sig.includes('three times') || sig.includes('tid') || sig.includes('t.i.d')) {
      frequency = 'TID';
    } else if (sig.includes('four times') || sig.includes('qid') || sig.includes('q.i.d')) {
      frequency = 'QID';
    } else if (sig.includes('once daily') || sig.includes('qd') || sig.includes('daily')) {
      frequency = 'QD';
    } else if (sig.includes('every') && sig.includes('hours')) {
      const match = sig.match(/every (\d+) hours/);
      if (match) frequency = `Q${match[1]}H`;
    }

    const rxDate = med.rx_date ?? '';
    const status: ActiveMedication['status'] =
      med.status === 'discontinued' || med.status === 'completed' ? med.status : 'active';

    return {
      inn_name: med.inn_name,
      strength: med.strength || 'unknown',
      frequency,
      route: med.route_of_admin || 'oral',
      rx_date: rxDate,
      status,
    };
  });
}

/**
 * Get disease mapping data from JSON
 */
function getDiseaseMappingData(extractedDrugs: ExtractedDrug[]): DiseaseMapData[] {
  const results: DiseaseMapData[] = [];
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const mappings = (diseaseMappingDB as any).diseaseMappings || [];

  for (const drug of extractedDrugs) {
    const drugName = normalize(drug.drug_name_as_written);
    
    // Simple fuzzy match
    const match = mappings.find((m: any) => 
      drugName.includes(m.medicineName.toLowerCase()) || 
      (m.brands && m.brands.some((b: string) => drugName.includes(b.toLowerCase())))
    );

    if (match) {
      results.push({
        medicine_name: match.medicineName,
        drug_class: match.drugClass,
        common_indications: match.commonIndications,
        contraindications: match.contraindications || [],
        pregnancy_risk: match.pregnancyRisk
      });
    }
  }
  return results;
}

/**
 * Get lab monitoring data from JSON
 */
function getLabMonitoringData(extractedDrugs: ExtractedDrug[]): LabMonitorData[] {
  const results: LabMonitorData[] = [];
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const monitoring = (labMonitoringDB as any).labMonitoring || [];

  for (const drug of extractedDrugs) {
    const drugName = normalize(drug.drug_name_as_written);
    
    const match = monitoring.find((m: any) => 
      drugName.includes(m.medicineName.toLowerCase()) || 
      (m.brands && m.brands.some((b: string) => drugName.includes(b.toLowerCase())))
    );

    if (match) {
      results.push({
        medicine_name: match.medicineName,
        required_tests: match.requiredTests || [],
        frequency: match.frequencyDescription || match.frequency,
        danger_signs: match.dangerSigns || []
      });
    }
  }
  return results;
}

function getDosageGuidelinesData(extractedDrugs: ExtractedDrug[]): DosageGuidelineData[] {
  const results: DosageGuidelineData[] = [];
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const guidelines = (dosageGuidelinesDB as any).dosageGuidelines || [];

  for (const drug of extractedDrugs) {
    const drugName = normalize(drug.drug_name_as_written);
    
    const match = guidelines.find((m: any) => 
      drugName.includes(m.medicineName.toLowerCase()) || 
      m.medicineID.includes(drugName)
    );

    if (match) {
      results.push({
        medicine_name: match.medicineName,
        standard_dosing: `${match.adultRange.typical} ${match.adultRange.unit}`,
        renal_adjustment: Array.isArray(match.doseWarnings) 
          ? match.doseWarnings.find((w: string) => w.includes('renal') || w.includes('eGFR')) || 'Use caution' 
          : 'Check guidelines',
        hepatic_adjustment: 'Check guidelines',
        geriatric_adjustment: match.elderlyRange ? `${match.elderlyRange.typical} ${match.elderlyRange.unit} (${match.elderlyRange.warning})` : 'Use caution'  ,
        pediatric_adjustment: match.childRange ? `${match.childRange.typical} ${match.childRange.unit}` : 'Not recommended'
      });
    }
  }
  return results;
}

function getFoodInteractionsData(extractedDrugs: ExtractedDrug[]): FoodInteractionData[] {
  const results: FoodInteractionData[] = [];
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const interactions = (foodInteractionDB as any) || [];

  for (const drug of extractedDrugs) {
    const drugName = normalize(drug.drug_name_as_written);
    
    // Arrays might be flat or nested depending on JSON structure, handling simple array for now
    const match = interactions.find((m: any) => 
      drugName.includes(normalize((m.drugId || '').replace('drug-', '')))
    );

    if (match) {
      results.push({
        medicine_name: drug.drug_name_as_written,
        interactions: [
            match.alcoholWarning,
            match.milkInteraction,
            match.citrusInteraction,
            match.spicyFoodWarning,
            match.caffeineWarning,
            match.fastingWarning
        ].filter(Boolean),
        recommendations: [
            match.foodAdvisory,
            match.hydrationAdvice,
            match.mealTiming ? `Meal timing: ${match.mealTiming}` : null,
            ...(match.recommendedFoods || []).map((f: string) => `Eat: ${f}`),
            ...(match.avoidFoods || []).map((f: string) => `Avoid: ${f}`),
            ...(match.lifestylePrecautions || [])
        ].filter(Boolean)
      });
    }
  }
  return results;
}
      });
    }
  }
  return results;
}

/**
 * Get dosage guidelines from JSON
 */
function getDosageGuidelinesData(extractedDrugs: ExtractedDrug[]): DosageGuidelineData[] {
  const results: DosageGuidelineData[] = [];
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const guidelines = (dosageGuidelinesDB as any).dosageGuidelines || [];

  for (const drug of extractedDrugs) {
    const drugName = drug.drug_name_as_written.toLowerCase();
    
    const match = guidelines.find((m: any) => 
      drugName.includes(m.medicineName.toLowerCase()) || 
      (m.brands && m.brands.some((b: string) => drugName.includes(b.toLowerCase())))
    );

    if (match) {
      results.push({
        medicine_name: match.medicineName,
        standard_dosing: match.standardDosing || 'Per prescriber',
        renal_adjustment: match.renalAdjustment || 'See manufacturer label',
        hepatic_adjustment: match.hepaticAdjustment || 'See manufacturer label',
        geriatric_adjustment: match.geriatricAdjustment || 'Start low and go slow',
        pediatric_adjustment: match.pediatricAdjustment || 'Weight-based dosing required'
      });
    }
  }
  return results;
}

/**
 * Get food interactions from JSON
 */
function getFoodInteractionsData(extractedDrugs: ExtractedDrug[]): FoodInteractionData[] {
  const results: FoodInteractionData[] = [];
  /* eslint-disable @typescript-eslint/no-explicit-any */
  const interactions = (foodInteractionDB as any).foodInteractions || [];

  for (const drug of extractedDrugs) {
    const drugName = drug.drug_name_as_written.toLowerCase();
    
    const match = interactions.find((m: any) => 
      drugName.includes(m.medicineName.toLowerCase()) || 
      (m.brands && m.brands.some((b: string) => drugName.includes(b.toLowerCase())))
    );

    if (match) {
      results.push({
        medicine_name: match.medicineName,
        interactions: match.interactions || [],
        recommendations: match.recommendations || []
      });
    }
  }
  return results;
}

/**
 * Get medication history events (last 12 months)
 */
async function getMedicationHistory(patientId: number | string): Promise<MedicationHistoryEvent[]> {
  const history = query<MedicationHistoryRow>(
    `SELECT h.event_date, h.event_type, m.inn_name, h.outcome, h.notes
     FROM medication_history h
     JOIN medicine_master m ON h.drug_id = m.drug_id
     WHERE h.patient_id = ?
       AND h.event_date >= date('now', '-12 months')
     ORDER BY h.event_date DESC
     LIMIT 50`,
    [patientId]
  );

  return history.map(h => ({
    event_date: h.event_date,
    event_type: (
      ['prescribed', 'dispensed', 'adverse_reaction', 'discontinued'] as MedicationHistoryEvent['event_type'][]
    ).includes(h.event_type as MedicationHistoryEvent['event_type'])
      ? (h.event_type as MedicationHistoryEvent['event_type'])
      : 'dispensed',
    inn_name: h.inn_name,
    outcome: h.outcome || null,
    notes: h.notes || null,
  }));
}

/**
 * Get known drug interactions for patient's current meds + new drugs
 */
async function getKnownInteractions(
  patientId: number | string,
  extractedDrugs: ExtractedDrug[]
): Promise<KnownInteraction[]> {
  // Get patient's current drug IDs
  const currentDrugIds = query<{ drug_id: number }>(
    `SELECT DISTINCT drug_id FROM prescriptions WHERE patient_id = ? AND status = 'active'`,
    [patientId]
  ).map(r => r.drug_id);

  // Get drug IDs for extracted drugs
  const extractedDrugIds: number[] = [];
  for (const drug of extractedDrugs) {
    if (drug.matched_drug_id) {
      extractedDrugIds.push(drug.matched_drug_id);
    } else if (drug.matched_inn_name) {
      const match = getDrugByInnName(drug.matched_inn_name);
      if (match) extractedDrugIds.push(match.drug_id);
    }
  }

  // Combine all drug IDs
  const allDrugIds = [...new Set([...currentDrugIds, ...extractedDrugIds])];
  
  if (allDrugIds.length === 0) {
    return [];
  }

  // Query interactions (both directions)
  const placeholders = allDrugIds.map(() => '?').join(',');
  const interactions = query<InteractionRow>(
    `SELECT 
       i.interaction_id,
       ma.inn_name as drug_a,
       mb.inn_name as drug_b,
       i.severity,
       i.effect_description,
       i.management,
       i.qt_prolongation
     FROM interactions i
     JOIN medicine_master ma ON i.drug_id_a = ma.drug_id
     LEFT JOIN medicine_master mb ON i.drug_id_b = mb.drug_id
     WHERE (i.drug_id_a IN (${placeholders}) OR i.drug_id_b IN (${placeholders}))
       AND i.severity IN ('major', 'moderate', 'contraindicated')
     ORDER BY 
       CASE i.severity 
         WHEN 'contraindicated' THEN 1
         WHEN 'major' THEN 2
         WHEN 'moderate' THEN 3
         ELSE 4
       END`,
    [...allDrugIds, ...allDrugIds]
  );

  return interactions.map(i => {
    const severity: KnownInteraction['severity'] = (
      ['contraindicated', 'major', 'moderate', 'minor'] as KnownInteraction['severity'][]
    ).includes(i.severity as KnownInteraction['severity'])
      ? (i.severity as KnownInteraction['severity'])
      : 'moderate';

    return {
      drug_a: i.drug_a,
      drug_b: i.drug_b || 'food/condition',
      severity,
      effect_description: i.effect_description || 'See management guidance',
      management: i.management || 'Review management guidance',
      qt_prolongation: Boolean(i.qt_prolongation),
    };
  });
}

/**
 * Get active risk flags for patient
 */
async function getActiveRiskFlags(patientId: number | string): Promise<RiskFlag[]> {
  const risks = query<RiskRow>(
    `SELECT r.risk_type, r.risk_level, m.inn_name, r.trigger_reason, r.risk_score
     FROM risk_scores r
     LEFT JOIN medicine_master m ON r.drug_id = m.drug_id
     WHERE r.patient_id = ?
       AND r.risk_level IN ('high', 'critical')
       AND r.assessed_at >= date('now', '-30 days')
     ORDER BY 
       CASE r.risk_level 
         WHEN 'critical' THEN 1
         WHEN 'high' THEN 2
         ELSE 3
       END,
       r.assessed_at DESC
     LIMIT 20`,
    [patientId]
  );

  return risks.map(r => {
    const riskLevel: RiskFlag['risk_level'] = (
      ['low', 'moderate', 'high', 'critical'] as RiskFlag['risk_level'][]
    ).includes(r.risk_level as RiskFlag['risk_level'])
      ? (r.risk_level as RiskFlag['risk_level'])
      : 'moderate';

    return {
      risk_type: r.risk_type,
      risk_level: riskLevel,
      inn_name: r.inn_name || 'patient-level',
      trigger_reason: r.trigger_reason,
    };
  });
}

/**
 * Get active drug recalls
 */
async function getActiveRecalls(extractedDrugs: ExtractedDrug[]): Promise<ActiveRecall[]> {
  // Get drug IDs for extracted drugs
  const drugIds: number[] = [];
  for (const drug of extractedDrugs) {
    if (drug.matched_drug_id) {
      drugIds.push(drug.matched_drug_id);
    } else if (drug.matched_inn_name) {
      const match = getDrugByInnName(drug.matched_inn_name);
      if (match) drugIds.push(match.drug_id);
    }
  }

  if (drugIds.length === 0) {
    return [];
  }

  const placeholders = drugIds.map(() => '?').join(',');
  
  // Query recalls table (note: table is named 'recalls' not 'recall')
  const recalls = query<RecallRow>(
    `SELECT r.brand_name, r.ndc_code, r.recall_class, r.reason_for_recall, r.status
     FROM recalls r
     WHERE r.drug_id IN (${placeholders})
       AND r.status = 'ongoing'
     ORDER BY 
       CASE r.recall_class 
         WHEN 'Class I' THEN 1
         WHEN 'Class II' THEN 2
         WHEN 'Class III' THEN 3
         ELSE 4
       END
     LIMIT 10`,
    drugIds
  );

  return recalls.map(r => {
    const cleanedClass = (r.recall_class || '').replace(/class/i, '').trim();
    const recallClass: ActiveRecall['recall_class'] =
      cleanedClass === 'I' || cleanedClass === 'II' || cleanedClass === 'III'
        ? (cleanedClass as ActiveRecall['recall_class'])
        : 'II';

    return {
      brand_name: r.brand_name || 'Unknown',
      ndc_code: r.ndc_code || 'N/A',
      recall_class: recallClass,
      reason_for_recall: r.reason_for_recall || 'See FDA announcement',
    };
  });
}

/**
 * Get pricing info for drugs
 */
async function getDrugPricing(extractedDrugs: ExtractedDrug[]): Promise<DrugPricing[]> {
  const pricingResults: DrugPricing[] = [];

  for (const drug of extractedDrugs) {
    let drugId: number | null = null;
    let innName = drug.matched_inn_name || drug.drug_name_as_written;

    if (drug.matched_drug_id) {
      drugId = drug.matched_drug_id;
    } else if (drug.matched_inn_name) {
      const match = getDrugByInnName(drug.matched_inn_name);
      if (match) {
        drugId = match.drug_id;
        innName = match.inn_name;
      }
    }

    if (!drugId) {
      continue; // Skip if drug not found
    }

    // Get latest pricing
    const pricing = queryOne<PricingRow>(
      `SELECT nadac_price_usd, awp_price_usd, country_code, is_shortage
       FROM pricing
       WHERE drug_id = ?
         AND effective_date <= date('now')
         AND (expiry_date IS NULL OR expiry_date >= date('now'))
       ORDER BY effective_date DESC
       LIMIT 1`,
      [drugId]
    );

    // Get generic alternatives
    const alternatives = query<AlternativeRow>(
      `SELECT brand_name, manufacturer, te_code, is_biosimilar
       FROM brand_generic_map
       WHERE drug_id = ?
       ORDER BY is_reference_listed DESC, brand_name
       LIMIT 5`,
      [drugId]
    );

    pricingResults.push({
      inn_name: innName,
      nadac_price_usd: pricing?.nadac_price_usd || null,
      awp_price_usd: pricing?.awp_price_usd || null,
      country: pricing?.country_code || 'US',
      is_shortage: Boolean(pricing?.is_shortage),
      generic_alternatives: alternatives.map(a => ({
        brand_name: a.brand_name,
        manufacturer: a.manufacturer,
        te_code: a.te_code || 'N/A',
        is_biosimilar: Boolean(a.is_biosimilar),
      })),
    });
  }

  return pricingResults;
}

/**
 * Mock data generator for testing
 */
const PATIENT_1_BASE_CONTEXT = {
  patient: {
    patient_id: 1,
    age_years: 72,
    sex: 'male' as const,
    weight_kg: 78.5,
    renal_gfr: 28.0,
    hepatic_score: 'normal',
    allergies: ['penicillin'],
    pregnancy_status: 'unknown' as const,
  },
  current_medications: [
    {
      inn_name: 'warfarin',
      strength: '5 mg tablet',
      frequency: 'QD',
      route: 'oral',
      rx_date: '2024-06-01',
      status: 'active' as const,
    },
    {
      inn_name: 'furosemide',
      strength: '40 mg tablet',
      frequency: 'QD',
      route: 'oral',
      rx_date: '2024-06-04',
      status: 'active' as const,
    },
    {
      inn_name: 'digoxin',
      strength: '0.125 mg tablet',
      frequency: 'QD',
      route: 'oral',
      rx_date: '2024-06-07',
      status: 'active' as const,
    },
    {
      inn_name: 'metoprolol',
      strength: '50 mg tablet',
      frequency: 'BID',
      route: 'oral',
      rx_date: '2024-06-10',
      status: 'active' as const,
    },
  ],
  medication_history: [
    { event_date: '2024-06-11', event_type: 'dispensed' as const, inn_name: 'metoprolol', outcome: null, notes: 'Dispensed by pharmacist' },
    { event_date: '2024-06-10', event_type: 'prescribed' as const, inn_name: 'metoprolol', outcome: null, notes: 'Prescribed by clinician' },
    { event_date: '2024-06-08', event_type: 'dispensed' as const, inn_name: 'digoxin', outcome: null, notes: 'Dispensed by pharmacist' },
    { event_date: '2024-06-07', event_type: 'prescribed' as const, inn_name: 'digoxin', outcome: null, notes: 'Prescribed by clinician' },
    { event_date: '2024-06-05', event_type: 'dispensed' as const, inn_name: 'furosemide', outcome: null, notes: 'Dispensed by pharmacist' },
    { event_date: '2024-06-04', event_type: 'prescribed' as const, inn_name: 'furosemide', outcome: null, notes: 'Prescribed by clinician' },
    { event_date: '2024-06-02', event_type: 'dispensed' as const, inn_name: 'warfarin', outcome: null, notes: 'Dispensed by pharmacist' },
    { event_date: '2024-06-01', event_type: 'prescribed' as const, inn_name: 'warfarin', outcome: null, notes: 'Prescribed by clinician' },
    { event_date: '2022-01-01', event_type: 'adverse_reaction' as const, inn_name: 'warfarin', outcome: 'hospitalized', notes: 'ADR: Haemorrhage' },
  ],
  known_interactions: [
    { drug_a: 'warfarin', drug_b: 'aspirin', severity: 'major' as const, effect_description: 'Increased haemorrhage risk. Management: Monitor INR; minimise duration; use PPI cover.' },
    { drug_a: 'warfarin', drug_b: 'ibuprofen', severity: 'major' as const, effect_description: 'Serious GI bleeding. Management: Avoid combination; use paracetamol for pain.' },
    { drug_a: 'warfarin', drug_b: 'fluconazole', severity: 'major' as const, effect_description: 'Dangerous INR elevation. Management: Reduce warfarin 30-50%; INR daily for first week.' },
    { drug_a: 'warfarin', drug_b: 'clopidogrel', severity: 'major' as const, effect_description: 'Major bleeding (GI, intracranial). Management: Minimise triple therapy duration; PPI mandatory.' },
    { drug_a: 'digoxin', drug_b: 'furosemide', severity: 'major' as const, effect_description: 'Digoxin toxicity (arrhythmias). Management: Monitor K+; supplement; check digoxin level.' },
    { drug_a: 'clozapine', drug_b: 'furosemide', severity: 'major' as const, effect_description: 'Cardiac arrest (case reports). Management: Avoid if possible; use cautiously with monitoring.' },
    { drug_a: 'furosemide', drug_b: 'vancomycin', severity: 'major' as const, effect_description: 'AKI, ototoxicity. Management: Avoid concurrent use; monitor renal function.' },
    { drug_a: 'warfarin', drug_b: 'sertraline', severity: 'moderate' as const, effect_description: 'Modest INR elevation; bleeding. Management: Monitor INR after initiation; adjust if needed.' },
    { drug_a: 'metformin', drug_b: 'furosemide', severity: 'moderate' as const, effect_description: 'Lactic acidosis risk with renal impairment. Management: Monitor renal function; hold metformin if dehydrated.' },
    { drug_a: 'sertraline', drug_b: 'metoprolol', severity: 'moderate' as const, effect_description: 'Bradycardia, hypotension. Management: Monitor HR/BP; reduce metoprolol if symptomatic.' },
    { drug_a: 'escitalopram', drug_b: 'metoprolol', severity: 'moderate' as const, effect_description: 'Bradycardia, QT prolongation. Management: Monitor ECG; reduce metoprolol if needed.' },
    { drug_a: 'warfarin', drug_b: 'omeprazole', severity: 'minor' as const, effect_description: 'Slight INR increase. Management: Routine INR monitoring sufficient.' },
    { drug_a: 'lithium', drug_b: 'metoprolol', severity: 'minor' as const, effect_description: 'Delayed recognition of toxicity. Management: Counsel patient on non-cardiac toxicity symptoms.' },
    { drug_a: 'amlodipine', drug_b: 'metoprolol', severity: 'minor' as const, effect_description: 'Bradycardia, hypotension. Management: Monitor HR/BP; usually well tolerated.' },
    { drug_a: 'warfarin', drug_b: 'grapefruit juice', severity: 'major' as const, effect_description: 'Food interaction: Increased warfarin AUC; elevated INR. Management: Avoid grapefruit and grapefruit juice.' },
    { drug_a: 'warfarin', drug_b: 'vitamin K-rich foods', severity: 'major' as const, effect_description: 'Food interaction: Reduced anticoagulation; lower INR. Management: Maintain consistent dietary vitamin K intake.' },
    { drug_a: 'warfarin', drug_b: 'alcohol', severity: 'major' as const, effect_description: 'Food interaction: Variable INR (acute rise, chronic fall). Management: Avoid alcohol; stable low-to-no intake.' },
    { drug_a: 'warfarin', drug_b: 'cranberry juice', severity: 'moderate' as const, effect_description: 'Food interaction: Increased INR; bleeding risk. Management: Limit consumption; monitor INR.' },
    { drug_a: 'metoprolol', drug_b: 'alcohol', severity: 'moderate' as const, effect_description: 'Food interaction: Excessive BP fall; syncope. Management: Limit alcohol.' },
  ],
  active_risk_flags: [
    { risk_type: 'contraindication', risk_level: 'critical' as const, inn_name: 'warfarin', trigger_reason: 'score=100.0 [NO OVERRIDE] Active Class I FDA Recall D-1234-2024. STOP dispensing immediately; notify prescriber; substitute therapy.' },
    { risk_type: 'contraindication', risk_level: 'critical' as const, inn_name: 'digoxin', trigger_reason: 'score=100.0 [NO OVERRIDE] Active Class I FDA Recall D-6789-2024. STOP dispensing immediately; notify prescriber; substitute therapy.' },
    { risk_type: 'drug-interaction', risk_level: 'high' as const, inn_name: 'warfarin', trigger_reason: 'score=75.0 Major DDI: Increased haemorrhage risk. Monitor INR; minimise duration; use PPI cover.' },
    { risk_type: 'drug-interaction', risk_level: 'high' as const, inn_name: 'warfarin', trigger_reason: 'score=75.0 Major DDI: Serious GI bleeding. Avoid combination; use paracetamol for pain.' },
    { risk_type: 'drug-interaction', risk_level: 'high' as const, inn_name: 'warfarin', trigger_reason: 'score=75.0 Major DDI: Dangerous INR elevation. Reduce warfarin 30-50%; INR daily for first week.' },
    { risk_type: 'drug-interaction', risk_level: 'high' as const, inn_name: 'furosemide', trigger_reason: 'score=75.0 Major DDI: AKI, ototoxicity. Avoid concurrent use; monitor renal function.' },
    { risk_type: 'drug-interaction', risk_level: 'high' as const, inn_name: 'digoxin', trigger_reason: 'score=75.0 Major DDI: Digoxin toxicity (arrhythmias). Monitor K+; supplement; check digoxin level.' },
    { risk_type: 'drug-interaction', risk_level: 'high' as const, inn_name: 'digoxin', trigger_reason: 'score=75.0 Major DDI: Bradycardia, AV block. Reduce digoxin 50%; monitor levels.' },
    { risk_type: 'renal-dosing', risk_level: 'high' as const, inn_name: 'digoxin', trigger_reason: 'score=70.0 Renal alert (GFR=28.0): reduced renal clearance -> digoxin toxicity. Dose adjust per CrCl; consider alternative agent.' },
    { risk_type: 'narrow-ti-polydrug', risk_level: 'high' as const, inn_name: 'warfarin', trigger_reason: 'score=70.0 Narrow TI drug with 5 major interactions. Enhanced monitoring; patient education; clinical pharmacist review.' },
    { risk_type: 'narrow-ti-polydrug', risk_level: 'high' as const, inn_name: 'digoxin', trigger_reason: 'score=70.0 Narrow TI drug with 2 major interactions. Enhanced monitoring; patient education; clinical pharmacist review.' },
    { risk_type: 'beers-criteria', risk_level: 'high' as const, inn_name: 'digoxin', trigger_reason: 'score=65.0 BEERS 2023: narrow TI; impaired renal clearance in elderly -> toxicity. Consider safer alternative.' },
    { risk_type: 'food-interaction', risk_level: 'high' as const, inn_name: 'warfarin', trigger_reason: 'score=60.0 Major food interaction with grapefruit juice. Avoid grapefruit and grapefruit juice.' },
    { risk_type: 'food-interaction', risk_level: 'high' as const, inn_name: 'warfarin', trigger_reason: 'score=60.0 Major food interaction with vitamin K-rich foods. Maintain consistent dietary vitamin K intake.' },
    { risk_type: 'tdm-alert', risk_level: 'high' as const, inn_name: 'warfarin', trigger_reason: 'score=60.0 INR=2.515 abnormal. Review result; adjust dose; repeat level in 48-72h.' },
    { risk_type: 'tdm-alert', risk_level: 'high' as const, inn_name: 'warfarin', trigger_reason: 'score=60.0 INR=3.625 abnormal. Review result; adjust dose; repeat level in 48-72h.' },
    { risk_type: 'tdm-alert', risk_level: 'high' as const, inn_name: 'digoxin', trigger_reason: 'score=60.0 Serum creatinine=1.242 mg/dL abnormal. Review result; adjust dose; repeat level in 48-72h.' },
    { risk_type: 'tdm-alert', risk_level: 'high' as const, inn_name: 'warfarin', trigger_reason: 'score=60.0 Haematocrit=63.075% abnormal. Review result; adjust dose; repeat level in 48-72h.' },
    { risk_type: 'smoking-interaction', risk_level: 'moderate' as const, inn_name: 'warfarin', trigger_reason: 'score=55.0 Heavy smoker: CYP1A2 induction reduces warfarin levels. TDM and cessation counseling; dose likely needs reduction on quitting.' },
    { risk_type: 'monitoring-required', risk_level: 'moderate' as const, inn_name: 'warfarin', trigger_reason: 'score=45.0 TDM drug warfarin: no monitoring record on file. Order appropriate drug level; see monitoring protocol.' },
    { risk_type: 'monitoring-required', risk_level: 'moderate' as const, inn_name: 'digoxin', trigger_reason: 'score=45.0 TDM drug digoxin: no monitoring record on file. Order appropriate drug level; see monitoring protocol.' },
    { risk_type: 'faers-signal', risk_level: 'high' as const, inn_name: 'digoxin', trigger_reason: 'signal=13.4 Digoxin toxicity (MedDRA 10012729), serious life-threatening, geriatric.' },
    { risk_type: 'faers-signal', risk_level: 'high' as const, inn_name: 'warfarin', trigger_reason: 'signal=12.1 Intracranial haemorrhage (MedDRA 10022840), serious outcome death, geriatric.' },
    { risk_type: 'faers-signal', risk_level: 'moderate' as const, inn_name: 'escitalopram', trigger_reason: 'signal=9.3 QTc prolongation (MedDRA 10037696), serious, recovered.' },
    { risk_type: 'faers-signal', risk_level: 'moderate' as const, inn_name: 'vancomycin', trigger_reason: 'signal=8.9 Nephrotoxicity (MedDRA 10029155), serious, hospitalized.' },
    { risk_type: 'dosage-guideline', risk_level: 'high' as const, inn_name: 'digoxin', trigger_reason: 'Adult guidance: 0.0625-0.25 mg QD; renal adjustment required for GFR<30 and low-normal targets recommended.' },
    { risk_type: 'dosage-guideline', risk_level: 'moderate' as const, inn_name: 'warfarin', trigger_reason: 'AF guidance: 5 mg QD typical range 1-10 mg; renal note recommends dose reduction when GFR<30.' },
  ],
  active_recalls: [
    { brand_name: 'Coumadin 5mg Tablets | warfarin', ndc_code: '00003-0895-23', recall_class: 'I' as const, reason_for_recall: 'FDA# D-1234-2024. Superpotency up to 30% above labelled strength.' },
    { brand_name: 'Atorvastatin Calcium 20mg | atorvastatin', ndc_code: '00093-7194-56', recall_class: 'II' as const, reason_for_recall: 'FDA# D-2345-2024. Dissolution failure; tablets fail USP dissolution testing.' },
    { brand_name: 'Amoxicillin 500mg Capsules | amoxicillin', ndc_code: '00029-6008-21', recall_class: 'II' as const, reason_for_recall: 'FDA# D-4567-2024. Mislabelling: 250mg product labelled as 500mg.' },
    { brand_name: 'Digoxin 0.125mg Tablets | digoxin', ndc_code: '00074-4322-04', recall_class: 'I' as const, reason_for_recall: 'FDA# D-6789-2024. Label transposition with double-dose risk.' },
    { brand_name: 'Phenytoin 100mg Capsules | phenytoin', ndc_code: '00071-0362-32', recall_class: 'I' as const, reason_for_recall: 'FDA# D-8901-2024. Superpotency at 120% of labelled strength.' },
    { brand_name: 'Olanzapine 10mg Tablets | olanzapine', ndc_code: '00002-4112-85', recall_class: 'III' as const, reason_for_recall: 'FDA# D-0123-2024. Product exposed to excessive heat during distribution.' },
    { brand_name: 'Tacrolimus 1mg Capsules | tacrolimus', ndc_code: '00469-0617-60', recall_class: 'II' as const, reason_for_recall: 'FDA# D-2346-2024. Incorrect lot expiry date labeling.' },
    { brand_name: 'Escitalopram 10mg Tablets | escitalopram', ndc_code: '00456-2010-01', recall_class: 'II' as const, reason_for_recall: 'FDA# D-4568-2024. Micronisation failure; decreased dissolution and absorption.' },
  ],
  pricing_data: [
    {
      inn_name: 'digoxin',
      nadac_price_usd: 0.4892,
      awp_price_usd: 1.468,
      country: 'US',
      is_shortage: false,
      generic_alternatives: [
        { brand_name: 'Lanoxin', manufacturer: 'Concordia', te_code: 'AB', is_biosimilar: false },
      ],
    },
    {
      inn_name: 'furosemide',
      nadac_price_usd: null,
      awp_price_usd: null,
      country: 'IN',
      is_shortage: false,
      generic_alternatives: [
        { brand_name: 'Lasix 40mg tab', manufacturer: 'Sanofi-Aventis', te_code: 'AB', is_biosimilar: false },
      ],
    },
    {
      inn_name: 'furosemide',
      nadac_price_usd: 0.0157,
      awp_price_usd: 0.047,
      country: 'US',
      is_shortage: false,
      generic_alternatives: [
        { brand_name: 'Lasix', manufacturer: 'Sanofi-Aventis', te_code: 'AB', is_biosimilar: false },
      ],
    },
    {
      inn_name: 'metoprolol',
      nadac_price_usd: 0.0412,
      awp_price_usd: 0.1239,
      country: 'US',
      is_shortage: false,
      generic_alternatives: [
        { brand_name: 'Toprol-XL', manufacturer: 'AstraZeneca', te_code: 'AB', is_biosimilar: false },
      ],
    },
    {
      inn_name: 'warfarin',
      nadac_price_usd: 0.1126,
      awp_price_usd: 0.322,
      country: 'US',
      is_shortage: false,
      generic_alternatives: [
        { brand_name: 'Coumadin', manufacturer: 'Bristol-Myers Squibb', te_code: 'AB', is_biosimilar: false },
        { brand_name: 'Jantoven', manufacturer: 'Upsher-Smith', te_code: 'AB', is_biosimilar: false },
      ],
    },
  ],
};

export function generateMockAnalysisContext(
  extractedDrugs: ExtractedDrug[]
): AnalysisContext {
  return {
    patient: PATIENT_1_BASE_CONTEXT.patient,
    current_medications: PATIENT_1_BASE_CONTEXT.current_medications,
    medication_history: PATIENT_1_BASE_CONTEXT.medication_history,
    known_interactions: PATIENT_1_BASE_CONTEXT.known_interactions,
    active_risk_flags: PATIENT_1_BASE_CONTEXT.active_risk_flags,
    active_recalls: PATIENT_1_BASE_CONTEXT.active_recalls,
    pricing_data: PATIENT_1_BASE_CONTEXT.pricing_data,
    extracted_drugs: extractedDrugs,
  };
}
