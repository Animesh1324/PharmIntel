/**
 * Database Connection Helper
 * Provides a singleton connection to pharma_unified.db using better-sqlite3
 */

import Database from 'better-sqlite3';
import { logger } from '../utils/logger';

let db: Database.Database | null = null;
const statementCache = new Map<string, Database.Statement>();
const MAX_CACHED_STATEMENTS = 250;

function getPreparedStatement(database: Database.Database, sql: string): Database.Statement {
  const cached = statementCache.get(sql);
  if (cached) {
    return cached;
  }

  const stmt = database.prepare(sql);
  if (statementCache.size >= MAX_CACHED_STATEMENTS) {
    const firstKey = statementCache.keys().next().value;
    if (firstKey) {
      statementCache.delete(firstKey);
    }
  }
  statementCache.set(sql, stmt);
  return stmt;
}

/**
 * Get or create database connection
 * Singleton pattern ensures only one connection exists
 */
export function getDatabase(): Database.Database {
  if (!db) {
    try {
      // Database path relative to project root
      const dbPath = './pharma_unified.db';
      
      db = new Database(dbPath, {
        // Read-write mode
        readonly: false,
        // Enable foreign keys
        fileMustExist: true,
        /* eslint-disable @typescript-eslint/no-explicit-any */
      });
      
      // Enable foreign key constraints
      db.pragma('foreign_keys = ON');
      
      // Set busy timeout to 5 seconds
      db.pragma('busy_timeout = 5000');
      
      logger.info('✅ Database connected:', { dbPath });
    } catch (error) {
      logger.error('❌ Database connection failed:', { error });
      throw new Error(
        `Failed to connect to database: ${error instanceof Error ? error.message : 'Unknown error'}`,
        { cause: error }
      );
    }
  }
  
  return db;
}

/**
 * Validate critical schema presence and FK integrity at runtime.
 */
export function verifyCoreSchema(): {
  ok: boolean;
  missingTables: string[];
  foreignKeyViolations: number;
} {
  const requiredTables = [
    'medicine_master',
    'patients',
    'prescriptions',
    'interactions',
    'risk_scores',
    'recalls',
    'pricing',
    'packaging',
    'product_scanner',
    'medication_history',
  ];

  const tableRows = query<{ name: string }>(
    `SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%'`
  );
  const existing = new Set(tableRows.map((row) => row.name));
  const missingTables = requiredTables.filter((table) => !existing.has(table));

  const fkViolations = query<Record<string, unknown>>('PRAGMA foreign_key_check');

  return {
    ok: missingTables.length === 0 && fkViolations.length === 0,
    missingTables,
    foreignKeyViolations: fkViolations.length,
  };
}

/**
 * Close database connection
 * Call this when application shuts down
 */
export function closeDatabase(): void {
  if (db) {
    try {
      statementCache.clear();
      db.close();
      db = null;
      logger.info('✅ Database connection closed');
    } catch (error) {
      logger.error('❌ Error closing database:', { error });
    }
  }
}

/**
 * Execute a query and return all rows
 */
export function query<T = any>(sql: string, params: any[] = []): T[] {
  const database = getDatabase();
  try {
    const stmt = getPreparedStatement(database, sql);
    return stmt.all(...params) as T[];
  } catch (error) {
    logger.error('❌ Query error:', { error, sql, params });
    throw error;
  }
}

/**
 * Execute a query and return first row
 */
export function queryOne<T = any>(sql: string, params: any[] = []): T | null {
  const database = getDatabase();
  try {
    const stmt = getPreparedStatement(database, sql);
    return (stmt.get(...params) as T) || null;
  } catch (error) {
    logger.error('❌ Query error:', { error, sql, params });
    throw error;
  }
}

/**
 * Execute an INSERT/UPDATE/DELETE and return info
 */
export function execute(sql: string, params: any[] = []): Database.RunResult {
  const database = getDatabase();
  try {
    const stmt = getPreparedStatement(database, sql);
    return stmt.run(...params);
  } catch (error) {
    logger.error('❌ Execute error:', { error, sql, params });
    throw error;
  }
}

/**
 * Execute multiple statements in a transaction
 */
export function transaction<T>(callback: () => T): T {
  const database = getDatabase();
  const txn = database.transaction(callback);
  return txn();
}

/**
 * Type definitions for common database entities
 */

export interface Patient {
  patient_id: number;
  external_mrn?: string;
  age_years?: number;
  sex?: string;
  weight_kg?: number;
  height_cm?: number;
  renal_gfr?: number;
  hepatic_score?: string;
  allergies?: string;
  genetic_flags?: string;
  pregnancy_status?: string;
  created_at?: string;
}

export interface Prescription {
  rx_id: number;
  patient_id: number;
  drug_id: number;
  prescriber_npi?: string;
  prescriber_dea?: string;
  rx_number: string;
  rx_date: string;
  dispense_date?: string;
  days_supply: number;
  quantity_dispensed: number;
  refills_authorized?: number;
  refills_remaining?: number;
  sig_instructions: string;
  diagnosis_icd10?: string;
  formulary_status?: string;
  prior_auth_number?: string;
  daw_code?: number;
  ndc_dispensed?: string;
  copay_usd?: number;
  insurance_paid_usd?: number;
  status?: string;
  created_at?: string;
}

export interface MedicationHistory {
  history_id: number;
  patient_id: number;
  rx_id?: number;
  drug_id: number;
  event_type: string;
  event_date: string;
  dose_given?: string;
  administered_by?: string;
  facility_npi?: string;
  indication?: string;
  outcome?: string;
  notes?: string;
  created_at?: string;
}

export interface Interaction {
  interaction_id: number;
  drug_id_a: number;
  drug_id_b?: number;
  interaction_type: string;
  severity: string;
  mechanism?: string;
  effect_description: string;
  management?: string;
  onset?: string;
  documentation?: string;
  cpic_level?: string;
  qt_prolongation?: number;
  source_reference?: string;
  created_at?: string;
}

export interface RiskScore {
  risk_id: number;
  patient_id: number;
  drug_id?: number;
  interaction_id?: number;
  risk_type: string;
  risk_score: number;
  trigger_reason: string;
  recommendation?: string;
  override_allowed?: number;
  override_by?: string;
  override_reason?: string;
  override_date?: string;
  rems_required?: number;
  rems_program_id?: string;
  assessed_at?: string;
  created_at?: string;
}

export interface Recall {
  recall_id: number;
  drug_id: number;
  brand_name?: string;
  ndc_code?: string;
  lot_number?: string;
  recall_number?: string;
  recall_class?: string;
  reason_for_recall?: string;
  fda_announcement_date?: string;
  company_name?: string;
  status?: string;
  voluntary_mandatory?: string;
  distribution_pattern?: string;
  quantity_in_commerce?: string;
  source_url?: string;
  created_at?: string;
}

export interface Pricing {
  price_id: number;
  drug_id: number;
  brand_name?: string;
  ndc_code?: string;
  unit_price_usd?: number;
  package_size?: string;
  package_price_usd?: number;
  wac_price_usd?: number;
  nadac_price_usd?: number;
  awp_price_usd?: number;
  medicaid_ffs_price?: number;
  price_type?: string;
  currency?: string;
  country_code?: string;
  effective_date: string;
  expiry_date?: string;
  pharmacy_chain?: string;
  is_shortage?: number;
  source: string;
  created_at?: string;
}

export interface BrandGenericMap {
  mapping_id: number;
  drug_id: number;
  brand_name: string;
  manufacturer: string;
  nda_anda_number?: string;
  approval_type?: string;
  te_code?: string;
  is_reference_listed?: number;
  is_biosimilar?: number;
  approval_date?: string;
  patent_expiry_date?: string;
  exclusivity_expiry?: string;
  country_code?: string;
  created_at?: string;
}

export interface MedicineMaster {
  drug_id: number;
  rxcui?: string;
  ndc_code?: string;
  drugbank_id?: string;
  inn_name: string;
  usan_name?: string;
  cas_number?: string;
  drug_class: string;
  atc_code?: string;
  dea_schedule?: string;
  is_otc?: number;
  is_biologic?: number;
  route_of_admin?: string;
  dosage_form?: string;
  strength?: string;
  created_at?: string;
  updated_at?: string;
}

/**
 * Helper: Get drug by INN name
 */
export function getDrugByInnName(innName: string): MedicineMaster | null {
  return queryOne<MedicineMaster>(
    'SELECT * FROM medicine_master WHERE LOWER(inn_name) = LOWER(?)',
    [innName]
  );
}

/**
 * Helper: Get drug by ID
 */
export function getDrugById(drugId: number): MedicineMaster | null {
  return queryOne<MedicineMaster>(
    'SELECT * FROM medicine_master WHERE drug_id = ?',
    [drugId]
  );
}

/**
 * Helper: Get patient by ID
 */
export function getPatientById(patientId: number): Patient | null {
  return queryOne<Patient>(
    'SELECT * FROM patients WHERE patient_id = ?',
    [patientId]
  );
}
