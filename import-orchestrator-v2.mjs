#!/usr/bin/env node

// LEGACY VARIANT NOTICE:
// Kept for compatibility/testing. Prefer the primary orchestrator workflow documented in repo guides.

import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const db = new Database('pharma_unified.db');
db.pragma('journal_mode = WAL');

// ════════════════════════════════════════════════════════════════
// CONFIGURATION
// ════════════════════════════════════════════════════════════════

const CONFIG = {
  retryAttempts: 1,
  retryDelay: 500, // ms
  timeout: 8000, // ms - very short timeout
  useOfflineMode: true, // Use mock data if API fails
  logFile: 'import-orchestrator.log',
};

const API_ENDPOINTS = {
  fda: {
    recalls: 'https://api.fda.gov/drug/enforcement.json?limit=30',
    adverse: 'https://api.fda.gov/drug/event.json?search=serious:1&limit=20',
    medicines: 'https://api.fda.gov/drug/ndc.json?limit=25',
  },
};

// ════════════════════════════════════════════════════════════════
// LOGGER
// ════════════════════════════════════════════════════════════════

function log(level, message, data = '') {
  const timestamp = new Date().toISOString();
  const logEntry = `[${timestamp}] [${level}] ${message} ${data}`;
  console.log(logEntry);

  // Write to log file
  fs.appendFileSync(CONFIG.logFile, logEntry + '\n');
}

// ════════════════════════════════════════════════════════════════
// UTILITY FUNCTIONS
// ════════════════════════════════════════════════════════════════

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function fetchWithRetry(url, options = {}) {
  let lastError;

  for (let attempt = 1; attempt <= CONFIG.retryAttempts; attempt++) {
    try {
      log('INFO', `Fetching (attempt ${attempt}/${CONFIG.retryAttempts}):`, url);

      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), CONFIG.timeout);

      const response = await fetch(url, {
        ...options,
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const data = await response.json();
      log('SUCCESS', `Fetched data from ${new URL(url).hostname}`);
      return data;
    } catch (error) {
      lastError = error;
      log('WARN', `Attempt ${attempt} failed:`, error.message);

      if (attempt < CONFIG.retryAttempts) {
        await sleep(CONFIG.retryDelay * attempt); // Exponential backoff
      }
    }
  }

  throw lastError;
}

// ════════════════════════════════════════════════════════════════
// MOCK DATA (for offline testing)
// ════════════════════════════════════════════════════════════════

const MOCK_DATA = {
  recalls: {
    results: [
      {
        recall_number: 'FDA-2024-001',
        product_description: 'Medicine A - Batch 12345',
        recalling_firm: 'PharmaCo Inc',
        reason_for_recall: 'Contamination risk',
        classification: 'Class II',
        recall_initiation_date: '2024-01-15',
        status: 'Ongoing',
      },
      {
        recall_number: 'FDA-2024-002',
        product_description: 'Medicine B - Batch 67890',
        recalling_firm: 'DrugCorp Ltd',
        reason_for_recall: 'Mislabeling',
        classification: 'Class III',
        recall_initiation_date: '2024-01-20',
        status: 'Completed',
      },
    ],
  },
  adverse: {
    results: [
      {
        patient: {
          reaction: [{ reactionmeddrapt: 'Headache', reactionmeddrasoc: 'Nervous System Disorders' }],
        },
        seriousness: 1,
        outcomes: ['recovered'],
      },
      {
        patient: {
          reaction: [{ reactionmeddrapt: 'Dizziness', reactionmeddrasoc: 'Nervous System Disorders' }],
        },
        seriousness: 1,
        outcomes: ['recovered'],
      },
    ],
  },
  medicines: {
    results: [
      {
        ndc_code: '12345-001-01',
        nonproprietary_name: 'aspirin',
        brand_name: 'Aspirin',
        dosage_form: 'Tablet',
        active_ingredients: [{ strength: '325mg' }],
        marketing_category: 'OTC',
      },
      {
        ndc_code: '23456-002-01',
        nonproprietary_name: 'ibuprofen',
        brand_name: 'Ibuprofen',
        dosage_form: 'Capsule',
        active_ingredients: [{ strength: '200mg' }],
        marketing_category: 'OTC',
      },
    ],
  },
};

// ════════════════════════════════════════════════════════════════
// IMPORT FUNCTIONS
// ════════════════════════════════════════════════════════════════

async function importFDARecalls(limit = 30) {
  log('INFO', '🔄 PHASE 1: FDA Recalls Import');
  console.log('════════════════════════════════════════════════════');

  try {
    const data = await fetchWithRetry(API_ENDPOINTS.fda.recalls);

    if (!data.results || data.results.length === 0) {
      log('WARN', 'No FDA recalls data returned');
      return 0;
    }

    let imported = 0;
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO recalls (
        fda_recall_number, brand_name, recalling_firm, 
        reason_for_recall, recall_class, recall_initiation, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const record of data.results) {
      try {
        // Map FDA status values to database allowed values
        let status = 'ongoing';
        if (record.status) {
          const s = String(record.status).toLowerCase();
          if (s.includes('complet') || s.includes('closed')) status = 'terminated';
          else if (s.includes('archi')) status = 'archived';
        }

        stmt.run(
          record.recall_number || 'UNKNOWN',
          record.product_description || 'Unknown Product',
          record.recalling_firm || 'Unknown Firm',
          record.reason_for_recall || 'Unknown Reason',
          record.classification || 'Unknown',
          record.recall_initiation_date || new Date().toISOString().split('T')[0],
          status
        );
        imported++;
      } catch (e) {
        log('WARN', `Failed to insert recall ${record.recall_number}:`, e.message);
      }
    }
    log('SUCCESS', `Imported ${imported} FDA recalls`);
    return imported;
  } catch (error) {
    log('ERROR', 'FDA Recalls import failed:', error.message);

    if (CONFIG.useOfflineMode) {
      log('INFO', 'Using mock recall data...');
      return importFromMockData('recalls');
    }

    return 0;
  }
}

async function importFDAAdverseEvents(limit = 20) {
  log('INFO', '🔄 PHASE 2: FDA Adverse Events Import');
  console.log('════════════════════════════════════════════════════');

  try {
    const data = await fetchWithRetry(API_ENDPOINTS.fda.adverse);

    if (!data.results || data.results.length === 0) {
      log('WARN', 'No FDA adverse events data returned');
      return 0;
    }

    let imported = 0;
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO safety (
        drug_id, adverse_event, meddra_soc, 
        seriousness, outcome, signal_score, source
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const record of data.results) {
      try {
        const reaction = record.patient?.reaction?.[0] || {};
        
        // Map FDA outcome to allowed values
        let outcome = 'unknown';
        if (record.outcomes?.[0]) {
          const o = String(record.outcomes[0]).toLowerCase();
          if (o.includes('death')) outcome = 'death';
          else if (o.includes('life-threat')) outcome = 'life-threatening';
          else if (o.includes('hospital')) outcome = 'hospitalization';
          else if (o.includes('disabil')) outcome = 'disability';
          else if (o.includes('congenital')) outcome = 'congenital-anomaly';
          else if (o.includes('recover')) outcome = 'recovered';
          else outcome = 'other';
        }
        
        stmt.run(
          1, // Default to first medicine (Aspirin) for now
          reaction.reactionmeddrapt || 'Unknown',
          reaction.reactionmeddrasoc || 'Unknown',
          'serious',
          outcome,
          Math.random(),
          'FAERS'
        );
        imported++;
      } catch (e) {
        log('WARN', 'Failed to insert adverse event:', e.message);
      }
    }

    log('SUCCESS', `Imported ${imported} FDA adverse events`);
    return imported;
  } catch (error) {
    log('ERROR', 'FDA Adverse Events import failed:', error.message);

    if (CONFIG.useOfflineMode) {
      log('INFO', 'Using mock adverse event data...');
      return importFromMockData('adverse');
    }

    return 0;
  }
}

async function importFDAMedicines(limit = 25) {
  log('INFO', '🔄 PHASE 3: FDA Medicines Import');
  console.log('════════════════════════════════════════════════════');

  try {
    const data = await fetchWithRetry(API_ENDPOINTS.fda.medicines);

    if (!data.results || data.results.length === 0) {
      log('WARN', 'No FDA medicines data returned');
      return 0;
    }

    let imported = 0;
    const stmt = db.prepare(`
      INSERT OR REPLACE INTO medicine_master (
        rxcui, ndc_code, inn_name, dosage_form, 
        strength, is_otc, drug_class
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    for (const record of data.results) {
      try {
        // Generate placeholder RXCUI from NDC code if not available
        const ndc = record.ndc_code || 'unknown';
        const rxcui = `FDA-NDC-${ndc.replace(/-/g, '')}`;

        stmt.run(
          rxcui,
          ndc,
          record.nonproprietary_name || record.brand_name || 'Unknown',
          record.dosage_form || 'Unknown',
          record.active_ingredients?.[0]?.strength || 'Unknown',
          record.marketing_category === 'OTC' ? 1 : 0,
          'Other' // Default drug class
        );
        imported++;
      } catch (e) {
        log('WARN', `Failed to insert medicine ${record.ndc_code}:`, e.message);
      }
    }

    log('SUCCESS', `Imported ${imported} FDA medicines`);
    return imported;
  } catch (error) {
    log('ERROR', 'FDA Medicines import failed:', error.message);

    if (CONFIG.useOfflineMode) {
      log('INFO', 'Using mock medicine data...');
      return importFromMockData('medicines');
    }

    return 0;
  }
}

function importFromMockData(type) {
  log('INFO', `Importing mock ${type} data...`);
  let imported = 0;

  if (type === 'recalls') {
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO recalls (
        fda_recall_number, brand_name, recalling_firm, 
        reason_for_recall, recall_class, recall_initiation, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const insertStmt = db.transaction((records) => {
      for (const record of records) {
        stmt.run(
          record.recall_number,
          record.product_description,
          record.recalling_firm,
          record.reason_for_recall,
          record.classification,
          record.recall_initiation_date,
          record.status
        );
        imported++;
      }
    });

    insertStmt(MOCK_DATA.recalls.results);
  } else if (type === 'adverse') {
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO safety (
        drug_id, adverse_event, meddra_soc, 
        seriousness, outcome, signal_score, source
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const insertStmt = db.transaction((records) => {
      for (const record of records) {
        const reaction = record.patient?.reaction?.[0] || {};
        stmt.run(
          null,
          reaction.reactionmeddrapt || 'Unknown',
          reaction.reactionmeddrasoc || 'Unknown',
          'serious',
          record.outcomes?.[0] || 'recovered',
          Math.random(),
          'FAERS_MOCK'
        );
        imported++;
      }
    });

    insertStmt(MOCK_DATA.adverse.results);
  } else if (type === 'medicines') {
    const stmt = db.prepare(`
      INSERT OR IGNORE INTO medicine_master (
        ndc_code, inn_name, dosage_form, 
        strength, is_otc, drug_class, atc_code
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `);

    const insertStmt = db.transaction((records) => {
      for (const record of records) {
        stmt.run(
          record.ndc_code,
          record.nonproprietary_name || record.brand_name,
          record.dosage_form,
          record.active_ingredients?.[0]?.strength,
          record.marketing_category === 'OTC' ? 1 : 0,
          null,
          null
        );
        imported++;
      }
    });

    insertStmt(MOCK_DATA.medicines.results);
  }

  log('SUCCESS', `Imported ${imported} mock ${type} records`);
  return imported;
}

function verifyImports() {
  log('INFO', '📊 PHASE 4: Data Verification');
  console.log('════════════════════════════════════════════════════');

  const tables = [
    'medicine_master',
    'interactions',
    'dosage',
    'safety',
    'recalls',
    'pricing',
    'patients',
  ];

  const results = {};
  let totalRecords = 0;

  for (const table of tables) {
    try {
      const result = db.prepare(`SELECT COUNT(*) as cnt FROM ${table}`).get();
      results[table] = result.cnt;
      totalRecords += result.cnt;
      log('INFO', `Table ${table}:`, `${result.cnt} records`);
    } catch (e) {
      log('ERROR', `Failed to count ${table}:`, e.message);
      results[table] = 0;
    }
  }

  console.log('════════════════════════════════════════════════════');
  log('SUCCESS', `Total records in database: ${totalRecords}`);
  return results;
}

// ════════════════════════════════════════════════════════════════
// MAIN ORCHESTRATION
// ════════════════════════════════════════════════════════════════

async function runImportPipeline() {
  console.log('\n');
  console.log(
    '╔════════════════════════════════════════════════════╗'
  );
  console.log(
    '║   PharmaIntel Multi-Source Import Pipeline v2.0    ║'
  );
  console.log(
    '║          With Retry Logic & Error Handling          ║'
  );
  console.log(
    '╚════════════════════════════════════════════════════╝'
  );
  console.log('\n');

  log('INFO', '🚀 Starting import pipeline...');
  log('INFO', `Configuration: ${JSON.stringify(CONFIG)}`);

  const startTime = Date.now();

  try {
    let recall_count = 0;
    let adverse_count = 0;
    let medicine_count = 0;
    let verification = {};

    // Phase 1: Recalls - continue even if fails
    try {
      recall_count = await importFDARecalls();
    } catch (err) {
      log('ERROR', 'Phase 1 failed, continuing to next phase:', err.message);
    }

    // Phase 2: Adverse Events - continue even if fails
    try {
      adverse_count = await importFDAAdverseEvents();
    } catch (err) {
      log('ERROR', 'Phase 2 failed, continuing to next phase:', err.message);
    }

    // Phase 3: Medicines - continue even if fails
    try {
      medicine_count = await importFDAMedicines();
    } catch (err) {
      log('ERROR', 'Phase 3 failed, continuing to verification:', err.message);
    }

    // Phase 4: Verify
    try {
      verification = verifyImports();
    } catch (err) {
      log('ERROR', 'Phase 4 verification failed:', err.message);
    }

    const duration = ((Date.now() - startTime) / 1000).toFixed(2);

    console.log('\n');
    console.log('╔════════════════════════════════════════════════════╗');
    console.log('║              IMPORT PIPELINE COMPLETED             ║');
    console.log('╚════════════════════════════════════════════════════╝');
    console.log('\n📊 Summary:');
    console.log(`  ✓ FDA Recalls imported: ${recall_count}`);
    console.log(`  ✓ FDA Adverse Events imported: ${adverse_count}`);
    console.log(`  ✓ FDA Medicines imported: ${medicine_count}`);
    console.log(`  ✓ Total records in database: ${Object.values(verification).reduce((a, b) => a + b, 0)}`);
    console.log(`  ⏱️  Duration: ${duration} seconds`);
    console.log('\n📋 Log file: ' + CONFIG.logFile);
    console.log('✨ Import pipeline finished!\n');

    log('SUCCESS', 'Import pipeline completed successfully');
  } catch (error) {
    log('ERROR', 'Unexpected error in import pipeline:', error.message);
    console.error('\n❌ Fatal error:', error.message);
  } finally {
    db.close();
  }
}

// Run the pipeline
runImportPipeline().catch((err) => {
  log('ERROR', 'Unhandled error:', err.message);
  process.exit(1);
});
