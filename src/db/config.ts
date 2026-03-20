/**
 * Database Configuration and Constants
 */

// ============================================
// Severity Levels
// ============================================

export const INTERACTION_SEVERITY = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MODERATE: 'moderate',
  MILD: 'mild',
} as const;

export const SEVERITY_WEIGHTS = {
  critical: 25,
  high: 15,
  moderate: 8,
  mild: 2,
} as const;

// ============================================
// Prescription Status
// ============================================

export const PRESCRIPTION_STATUS = {
  ACTIVE: 'active',
  COMPLETED: 'completed',
  DISCONTINUED: 'discontinued',
  CANCELLED: 'cancelled',
  PENDING: 'pending',
} as const;

// ============================================
// Risk Levels
// ============================================

export const RISK_LEVELS = {
  CRITICAL: 'critical',
  HIGH: 'high',
  MODERATE: 'moderate',
  LOW: 'low',
  NONE: 'none',
} as const;

export const RISK_SCORE_THRESHOLDS = {
  CRITICAL: 80,
  HIGH: 60,
  MODERATE: 40,
  LOW: 20,
} as const;

// ============================================
// Pregnancy Categories (FDA)
// ============================================

export const PREGNANCY_CATEGORIES = {
  A: 'A', // Adequate, well-controlled studies in pregnant women
  B: 'B', // Animal studies don't show risk; no human studies
  C: 'C', // Animal studies show risk; no human studies available
  D: 'D', // Positive evidence of fetal risk; benefits may warrant use
  X: 'X', // Contraindicated in pregnancy; strong evidence of fetal risk
} as const;

export const PREGNANCY_CATEGORY_INFO = {
  A: { risk: 'minimal', recommendation: 'Generally safe' },
  B: { risk: 'low', recommendation: 'Probably safe' },
  C: { risk: 'unknown', recommendation: 'Use with caution' },
  D: { risk: 'documented', recommendation: 'Weigh benefits vs risks' },
  X: { risk: 'confirmed', recommendation: 'Contraindicated' },
} as const;

// ============================================
// Age Groups
// ============================================

export const AGE_GROUPS = {
  PEDIATRIC: { min: 0, max: 11 },
  ADOLESCENT: { min: 12, max: 17 },
  ADULT: { min: 18, max: 64 },
  GERIATRIC: { min: 65, max: 150 },
} as const;

// ============================================
// Therapeutic Classes
// ============================================

export const THERAPEUTIC_CLASSES = {
  CARDIOVASCULAR: 'C01-C10',
  RESPIRATORY: 'R01-R07',
  GASTROINTESTINAL: 'A01-A16',
  ANTIINFECTIVES: 'J01-J07',
  ENDOCRINE: 'H01-H06',
  SYSTEMIC: 'L01-L04',
  DERMATOLOGICAL: 'D01-D11',
  SENSORY: 'S01-S03',
  MUSCULOSKELETAL: 'M01-M09',
  NERVOUS_SYSTEM: 'N01-N07',
  BLOOD: 'B01-B06',
  ANTINEOPLASTIC: 'L01-L04',
  IMMUNOLOGICAL: 'J06-J07',
  ANTI_ALLERGIC: 'R06',
  RESPIRATORY_AGENTS: 'R03',
} as const;

// ============================================
// Drug Interaction Management
// ============================================

export const INTERACTION_MANAGEMENT = {
  AVOID: 'avoid',
  MONITOR: 'monitor',
  ADJUST_DOSE: 'adjust_dose',
  SEPARATE_TIMING: 'separate_timing',
  NONE: 'none',
} as const;

export const INTERACTION_PROBABILITY = {
  DOCUMENTED: 'documented',
  THEORETICAL: 'theoretical',
  POSSIBLE: 'possible',
  UNKNOWN: 'unknown',
} as const;

export const INTERACTION_REVERSIBILITY = {
  REVERSIBLE: 'reversible',
  IRREVERSIBLE: 'irreversible',
  UNKNOWN: 'unknown',
} as const;

// ============================================
// Renal Function Categories
// ============================================

export const RENAL_FUNCTION = {
  NORMAL: { creatinine: '< 1.2', category: 'normal' },
  MILD_IMPAIRMENT: { creatinine: '1.2-3.0', category: 'mild' },
  MODERATE_IMPAIRMENT: { creatinine: '3.1-6.0', category: 'moderate' },
  SEVERE_IMPAIRMENT: { creatinine: '> 6.0', category: 'severe' },
} as const;

// ============================================
// Hepatic Function Categories
// ============================================

export const HEPATIC_FUNCTION = {
  NORMAL: { bilirubin: '< 1.5', ast: '< 40', category: 'normal' },
  MILD_IMPAIRMENT: { bilirubin: '1.5-3.0', ast: '40-100', category: 'mild' },
  MODERATE_IMPAIRMENT: { bilirubin: '3.1-5.0', ast: '100-300', category: 'moderate' },
  SEVERE_IMPAIRMENT: { bilirubin: '> 5.0', ast: '> 300', category: 'severe' },
} as const;

// ============================================
// Dosage Forms
// ============================================

export const DOSAGE_FORMS = {
  TABLET: 'tablet',
  CAPSULE: 'capsule',
  LIQUID: 'liquid',
  INJECTION: 'injection',
  CREAM: 'cream',
  OINTMENT: 'ointment',
  GEL: 'gel',
  PATCH: 'patch',
  INHALER: 'inhaler',
  DROPS: 'drops',
  POWDER: 'powder',
  SUSPENSION: 'suspension',
} as const;

// ============================================
// Route of Administration
// ============================================

export const ROUTES_OF_ADMINISTRATION = {
  ORAL: 'oral',
  INTRAVENOUS: 'intravenous',
  INTRAMUSCULAR: 'intramuscular',
  SUBCUTANEOUS: 'subcutaneous',
  TOPICAL: 'topical',
  TRANSDERMAL: 'transdermal',
  RECTAL: 'rectal',
  VAGINAL: 'vaginal',
  OPHTHALMIC: 'ophthalmic',
  OTIC: 'otic',
  NASAL: 'nasal',
  INHALATION: 'inhalation',
} as const;

// ============================================
// Frequency of Administration
// ============================================

export const ADMINISTRATION_FREQUENCY = {
  ONCE_DAILY: 'once_daily',
  TWICE_DAILY: 'twice_daily',
  THREE_TIMES_DAILY: 'three_times_daily',
  FOUR_TIMES_DAILY: 'four_times_daily',
  EVERY_6_HOURS: 'every_6_hours',
  EVERY_8_HOURS: 'every_8_hours',
  EVERY_12_HOURS: 'every_12_hours',
  ONCE_WEEKLY: 'once_weekly',
  TWICE_WEEKLY: 'twice_weekly',
  ONCE_MONTHLY: 'once_monthly',
  AS_NEEDED: 'as_needed',
} as const;

// ============================================
// Drug Allergy Severity
// ============================================

export const ALLERGY_SEVERITY = {
  MILD: 'mild', // Rash, itching
  MODERATE: 'moderate', // Swelling, difficulty breathing
  SEVERE: 'severe', // Anaphylaxis, severe reaction
} as const;

// ============================================
// Lactation Safety
// ============================================

export const LACTATION_SAFETY = {
  SAFE: 'safe', // Generally safe
  COMPATIBLE: 'compatible', // Compatible with breastfeeding
  MONITOR: 'monitor', // Monitor infant
  CAUTION: 'caution', // Use with caution
  AVOID: 'avoid', // Avoid or discontinue
  CONTRAINDICATED: 'contraindicated', // Contraindicated
} as const;

// ============================================
// Cache Settings
// ============================================

export const CACHE_CONFIG = {
  INTERACTION_CACHE_TTL: 24 * 60 * 60 * 1000, // 24 hours in milliseconds
  MEDICINE_CACHE_TTL: 7 * 24 * 60 * 60 * 1000, // 7 days
  USER_HISTORY_CACHE_TTL: 60 * 60 * 1000, // 1 hour
  ENABLE_CACHING: true,
} as const;

// ============================================
// Pagination
// ============================================

export const PAGINATION = {
  DEFAULT_PAGE_SIZE: 20,
  MAX_PAGE_SIZE: 100,
  DEFAULT_PAGE: 1,
} as const;

// ============================================
// Query Limits
// ============================================

export const QUERY_LIMITS = {
  MAX_MEDICINE_COMPARISON: 5,
  MAX_INTERACTION_CHECK: 20,
  MAX_HISTORY_DAYS: 365 * 5, // 5 years
  MAX_RESULTS: 1000,
} as const;

// ============================================
// Validation Rules
// ============================================

export const VALIDATION_RULES = {
  MIN_DOSAGE: 0.001,
  MAX_DOSAGE: 10000,
  MIN_FREQUENCY_HOURS: 0.5,
  MAX_FREQUENCY_HOURS: 720,
  MIN_DURATION_DAYS: 1,
  MAX_DURATION_DAYS: 3650, // 10 years
} as const;

// ============================================
// Time Constraints for Drug Interactions
// ============================================

export const INTERACTION_TIME_CONSTRAINTS = {
  IMMEDIATE_HOURS: 0.5, // Interaction occurs within 30 minutes
  ACUTE_HOURS: 24, // Within first day
  SUBACUTE_DAYS: 7, // Within a week
  CHRONIC_DAYS: 30, // Chronic exposure
} as const;

// ============================================
// Common Chronic Conditions
// ============================================

export const CHRONIC_CONDITIONS = {
  HYPERTENSION: 'hypertension',
  DIABETES_TYPE_1: 'diabetes_type_1',
  DIABETES_TYPE_2: 'diabetes_type_2',
  ASTHMA: 'asthma',
  COPD: 'copd',
  CHF: 'congestive_heart_failure',
  CAD: 'coronary_artery_disease',
  STROKE: 'stroke',
  KIDNEY_DISEASE: 'chronic_kidney_disease',
  LIVER_DISEASE: 'chronic_liver_disease',
  THYROID: 'thyroid_disorder',
  ARTHRITIS: 'arthritis',
  DEPRESSION: 'depression',
  ANXIETY: 'anxiety',
  EPILEPSY: 'epilepsy',
  MIGRAINE: 'migraine',
} as const;

// ============================================
// Common Drug Classes
// ============================================

export const DRUG_CLASSES = {
  ACE_INHIBITORS: 'ACE inhibitors',
  BETA_BLOCKERS: 'Beta blockers',
  CALCIUM_CHANNEL_BLOCKERS: 'Calcium channel blockers',
  DIURETICS: 'Diuretics',
  STATINS: 'Statins',
  NSAIDS: 'NSAIDs',
  ANTIBIOTICS: 'Antibiotics',
  ANTICOAGULANTS: 'Anticoagulants',
  ANTIPLATELET: 'Antiplatelet agents',
  ANTIDEPRESSANTS: 'Antidepressants',
  CORTICOSTEROIDS: 'Corticosteroids',
} as const;

// ============================================
// Default Configuration
// ============================================

export const DEFAULT_CONFIG = {
  enableAnalytics: true,
  enableInteractionChecking: true,
  enableRiskAssessment: true,
  enableAllergyTracking: true,
  enablePregnancySafety: true,
  enableAgeSpecificWarnings: true,
  enablePolypharmacyAnalysis: true,
  logOperations: true,
  logErrors: true,
  logWarnings: true,
} as const;

export default {
  INTERACTION_SEVERITY,
  SEVERITY_WEIGHTS,
  PRESCRIPTION_STATUS,
  RISK_LEVELS,
  RISK_SCORE_THRESHOLDS,
  PREGNANCY_CATEGORIES,
  PREGNANCY_CATEGORY_INFO,
  AGE_GROUPS,
  THERAPEUTIC_CLASSES,
  INTERACTION_MANAGEMENT,
  INTERACTION_PROBABILITY,
  INTERACTION_REVERSIBILITY,
  RENAL_FUNCTION,
  HEPATIC_FUNCTION,
  DOSAGE_FORMS,
  ROUTES_OF_ADMINISTRATION,
  ADMINISTRATION_FREQUENCY,
  ALLERGY_SEVERITY,
  LACTATION_SAFETY,
  CACHE_CONFIG,
  PAGINATION,
  QUERY_LIMITS,
  VALIDATION_RULES,
  INTERACTION_TIME_CONSTRAINTS,
  CHRONIC_CONDITIONS,
  DRUG_CLASSES,
  DEFAULT_CONFIG,
};
