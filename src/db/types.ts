/**
 * Database Layer - Common Types and Interfaces
 */

// ============================================
// Generic Types
// ============================================

export type Optional<T> = T | undefined | null;

export type AsyncVoid = Promise<void>;

export type AsyncResult<T> = Promise<T>;

export type Result<T> = {
  success: boolean;
  data?: T;
  error?: string;
  timestamp: string;
};

export type PagedResult<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
  totalPages: number;
};

// ============================================
// Query Types
// ============================================

export type SortOrder = 'asc' | 'desc';

export interface SortBy<T> {
  field: keyof T;
  order: SortOrder;
}

export interface PaginationParams {
  page?: number;
  pageSize?: number;
  sort?: SortBy<Record<string, unknown>>;
}

export type QueryFilter<T> = {
  [K in keyof Partial<T>]: T[K] | { $in: T[K][] } | { $gt: T[K] } | { $lt: T[K] } | { $regex: string };
};

// ============================================
// Medicine Types
// ============================================

export type TherapeuticClassCode = string;

export type DosageForm = 'tablet' | 'capsule' | 'liquid' | 'injection' | 'cream' | 'patch' | 'inhaler';

export type RouteOfAdministration = 'oral' | 'intravenous' | 'intramuscular' | 'topical' | 'transdermal';

export type AdminFrequency = 'once_daily' | 'twice_daily' | 'three_times_daily' | 'as_needed';

export interface MedicinePrice {
  currency: string;
  amount: number;
  lastUpdated: string;
  source?: string;
}

export interface ActiveIngredient {
  name: string;
  strength: number;
  unit: string; // mg, mcg, %, etc.
}

export interface SafetyProfile {
  pregnancyCategory?: string;
  renalImpairment?: string;
  hepaticImpairment?: string;
  pediatricUse?: string;
  geriatricUse?: string;
  knownContraindications?: string[];
}

// ============================================
// Prescription Types
// ============================================

export type PrescriptionStatus = 'active' | 'completed' | 'discontinued' | 'pending';

export interface Dosage {
  quantity: number;
  unit: string;
  frequency: AdminFrequency;
  durationDays?: number;
  instructions?: string;
}

export interface PrescribedMedicine {
  medicineID: string;
  dosage: Dosage;
  route: RouteOfAdministration;
  reason?: string;
  notes?: string;
}

// ============================================
// Interaction Types
// ============================================

export type InteractionSeverity = 'critical' | 'high' | 'moderate' | 'mild';

export type InteractionManagement = 'avoid' | 'monitor' | 'adjust_dose' | 'separate_timing';

export type InteractionProbability = 'documented' | 'theoretical' | 'possible' | 'unknown';

export type InteractionReversibility = 'reversible' | 'irreversible' | 'unknown';

export interface InteractionMechanism {
  pharmacokinetic?: string[];
  pharmacodynamic?: string[];
  mechanism?: string;
  affectedSystems?: string[];
  enzymeSubstrates?: string[];
  enzymeInhibitors?: string[];
  enzymeInducers?: string[];
}

export interface InteractionDetails extends InteractionMechanism {
  onsetInDays?: { min: number; max: number };
  durationInDays?: { min: number; max: number };
  separationTime?: number; // hours
  labMonitoring?: string[];
}

// ============================================
// User Health Types
// ============================================

export type PregnancyStatus = 'none' | 'pregnant' | 'breastfeeding' | 'lactating';

export type RenalFunction = 'normal' | 'mild' | 'moderate' | 'severe';

export type HepaticFunction = 'normal' | 'mild' | 'moderate' | 'severe';

export type SmokingStatus = 'never' | 'former' | 'current';

export type AlcoholConsumption = 'none' | 'light' | 'moderate' | 'heavy';

export interface Allergy {
  allergen: string;
  severity: 'mild' | 'moderate' | 'severe';
  confirmed: boolean;
  reactions?: string[];
}

export interface ChronicCondition {
  condition: string;
  diagnosisDate?: string;
  controlStatus?: 'controlled' | 'uncontrolled' | 'unknown';
  severity?: 'mild' | 'moderate' | 'severe';
}

// ============================================
// Risk Assessment Types
// ============================================

export type RiskLevel = 'critical' | 'high' | 'moderate' | 'low' | 'none';

export interface RiskFlag {
  id: string;
  type: 'interaction' | 'contraindication' | 'allergy' | 'pregnancy' | 'age' | 'renal' | 'hepatic' | 'other';
  severity: RiskLevel;
  description: string;
  medicineIDs?: string[];
  recommendation?: string;
  flaggedAt: string;
  resolved?: boolean;
  resolvedAt?: string;
}

export interface AIRiskProfile {
  pregnancy: { category: string; warnings: string[] };
  lactation: { safe: boolean; warnings: string[] };
  ageGroupSafety: {
    pediatric: string;
    geriatric: string;
  };
  renalImpairment: string;
  hepaticImpairment: string;
}

// ============================================
// Analytics Types
// ============================================

export interface MedicineUsage {
  medicineID: string;
  medicineName: string;
  frequency: number;
  lastPrescribed: string;
}

export interface RecurringPattern {
  pattern: string;
  medicineIDs: string[];
  frequency: number;
  consistency: number; // 0-100
  nextExpectedDate?: string;
}

export interface MedicationTrend {
  month: string;
  medicinesCount: number;
  prescriptionCount: number;
  totalCost?: number;
  trend: 'increasing' | 'decreasing' | 'stable';
}

export interface ComplianceMetrics {
  adherenceRate: number; // 0-100
  missedDoses: number;
  refillPatternConsistency: number; // 0-100
  estimatedComplianceLevel: 'excellent' | 'good' | 'fair' | 'poor';
}

// ============================================
// Cache Types
// ============================================

export interface CacheEntry<T> {
  data: T;
  timestamp: string;
  ttl: number; // milliseconds
}

export interface InteractionCache {
  medicineIDs: string[];
  interactionCount: number;
  criticalCount: number;
  riskScore: number;
  cachedAt: string;
}

// ============================================
// Validation Types
// ============================================

export interface ValidationError {
  field: string;
  message: string;
  code: string;
}

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings?: string[];
}

// ============================================
// History Types
// ============================================

export interface MedicineHistoryEntry {
  medicineID: string;
  medicineName: string;
  frequency: number;
  firstPrescribed?: string;
  lastPrescribed: string;
}

export interface RecurringMedicineInfo {
  medicineID: string;
  medicineName: string;
  frequency: string;
  startDate?: string;
  expectedEndDate?: string;
  indication?: string;
}

// ============================================
// Reporting Types
// ============================================

export interface Report {
  id: string;
  type: string;
  generatedAt: string;
  generatedBy?: string;
  data: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

export interface ComplianceReport extends Report {
  type: 'compliance';
  data: {
    period: string;
    prescriptionCount: number;
    medicinesCount: number;
    complianceRate: number;
    missedDays: number;
    refillHistory: Array<Record<string, unknown>>;
    recommendations: string[];
  };
}

// ============================================
// Error Types
// ============================================

export class DatabaseError extends Error {
  constructor(
    message: string,
    public code: string = 'DB_ERROR',
    public statusCode: number = 500
  ) {
    super(message);
    this.name = 'DatabaseError';
  }
}

export class ValidationDatabaseError extends DatabaseError {
  constructor(message: string, public errors: ValidationError[] = []) {
    super(message, 'VALIDATION_ERROR', 400);
    this.name = 'ValidationDatabaseError';
  }
}

export class NotFoundError extends DatabaseError {
  constructor(resource: string, id: string) {
    super(`${resource} with ID ${id} not found`, 'NOT_FOUND', 404);
    this.name = 'NotFoundError';
  }
}

// ============================================
// Event Types
// ============================================

export type DatabaseEventType =
  | 'medicine_created'
  | 'prescription_created'
  | 'interaction_flagged'
  | 'risk_assessed'
  | 'user_profile_updated'
  | 'allergy_recorded'
  | 'data_validated';

export interface DatabaseEvent {
  id: string;
  type: DatabaseEventType;
  timestamp: string;
  data: Record<string, unknown>;
  metadata?: Record<string, unknown>;
}

// ============================================
// Migration Types
// ============================================

export interface Migration {
  id?: string;
  name: string;
  version: string;
  timestamp?: string;
  description: string;
  up: () => Promise<void>;
  down?: () => Promise<void>;
  applied?: boolean;
}

export interface MigrationResult {
  id: string;
  name?: string;
  version: string;
  status: 'pending' | 'success' | 'failed' | 'completed';
  timestamp?: string;
  executedAt?: string;
  description?: string;
  duration?: number;
  error?: string;
}

// ============================================
// Configuration Types
// ============================================

export interface DatabaseConfig {
  enableCaching: boolean;
  cacheTTL: number;
  maxQueryResults: number;
  logLevel: 'debug' | 'info' | 'warn' | 'error';
  enableValidation: boolean;
  enableAuditLog: boolean;
}
