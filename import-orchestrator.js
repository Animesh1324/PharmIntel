#!/usr/bin/env node
/**
 * PharmaIntel Data Import Orchestrator
 * Automated multi-source data ingestion pipeline
 */

import fetch from 'node-fetch';
import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';
import PharmaDataIntegration from './pharma-integration.js';

const dbPath = path.join(process.cwd(), 'pharma_unified.db');

class ImportOrchestrator {
  constructor() {
    this.db = new Database(dbPath);
    this.integration = new PharmaDataIntegration();
    this.stats = {
      medicines: 0,
      interactions: 0,
      safety: 0,
      recalls: 0,
      pricing: 0,
      total: 0
    };
  }

  /**
   * Phase 1: Import FDA Recalls
   */
  async importFDARecalls(limit = 50) {
    console.log('\n📋 PHASE 1: FDA Recalls Import');
    console.log('═'.repeat(50));
    
    try {
      console.log(`📥 Fetching FDA recalls (limit: ${limit})...`);
      
      // Fetch from FDA API
      const response = await fetch(
        `https://api.fda.gov/drug/enforcement.json?limit=${limit}`,
        { timeout: 30000 }
      );
      
      if (!response.ok) {
        throw new Error(`FDA API error: ${response.status}`);
      }
      
      const data = await response.json();
      if (!data.results || data.results.length === 0) {
        console.log('   ⚠️  No recalls found');
        return 0;
      }
      
      console.log(`   ✓ Retrieved ${data.results.length} recalls\n`);
      console.log('📝 Processing recalls...');
      
      // Prepare insert statement
      const insertRecall = this.db.prepare(`
        INSERT OR IGNORE INTO recalls 
        (fda_recall_number, brand_name, recalling_firm, reason_for_recall, recall_class, recall_initiation, status)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      
      let importedCount = 0;
      
      data.results.forEach((recall, idx) => {
        try {
          const recallNumber = recall.recall_number || `FDA-${Date.now()}-${idx}`;
          const productDesc = recall.product_description || 'Unknown Product';
          const firmName = recall.recalling_firm || 'Unknown Firm';
          const reason = recall.reason_for_recall || 'Not specified';
          const classification = recall.classification || 'Class III';
          const initiationDate = recall.recall_initiation_date || new Date().toISOString().split('T')[0];
          
          insertRecall.run(
            recallNumber,
            productDesc,
            firmName,
            reason,
            classification,
            initiationDate,
            'ongoing'
          );
          
          importedCount++;
          
          if ((idx + 1) % 10 === 0) {
            process.stdout.write(`   ✓ Processed ${idx + 1} recalls\r`);
          }
        } catch (error) {
          console.warn(`   ⚠️  Skipped recall: ${error.message}`);
        }
      });
      
      console.log(`\n   ✅ Imported ${importedCount} recalls\n`);
      this.stats.recalls += importedCount;
      this.stats.total += importedCount;
      
      return importedCount;
      
    } catch (error) {
      console.error(`   ❌ Error: ${error.message}\n`);
      return 0;
    }
  }

  /**
   * Phase 2: Import FDA Adverse Events (Sample)
   */
  async importFDASafetyData(limit = 30) {
    console.log('📋 PHASE 2: FDA Adverse Events Import');
    console.log('═'.repeat(50));
    
    try {
      console.log(`📥 Fetching FDA adverse events (limit: ${limit})...`);
      
      // Fetch serious adverse events
      const response = await fetch(
        `https://api.fda.gov/drug/event.json?search=serious:1&limit=${limit}`,
        { timeout: 30000 }
      );
      
      if (!response.ok) {
        throw new Error(`FDA API error: ${response.status}`);
      }
      
      const data = await response.json();
      if (!data.results || data.results.length === 0) {
        console.log('   ⚠️  No adverse events found');
        return 0;
      }
      
      console.log(`   ✓ Retrieved ${data.results.length} events\n`);
      console.log('📝 Processing adverse events...');
      
      const insertSafety = this.db.prepare(`
        INSERT OR IGNORE INTO safety 
        (drug_id, adverse_event, meddra_soc, seriousness, outcome, signal_score, source)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      
      let importedCount = 0;
      
      data.results.forEach((event, idx) => {
        try {
          const reaction = event.patient?.reaction?.[0];
          const outcome = event.serious?.[0];
          
          if (!reaction) return; // Skip if no reaction data
          
          const adverseEvent = reaction.reactionmeddrapt?.[0] || 'Unknown Event';
          const soc = reaction.reactionmeddrasoc?.[0] || 'General Disorders';
          
          insertSafety.run(
            null, // drug_id will be NULL - manual matching can happen later
            adverseEvent,
            soc,
            'serious',
            outcome || 'unknown',
            Math.random() * 5, // Placeholder signal score
            'FAERS'
          );
          
          importedCount++;
          
          if ((idx + 1) % 10 === 0) {
            process.stdout.write(`   ✓ Processed ${idx + 1} events\r`);
          }
        } catch (error) {
          // Continue on individual failures
        }
      });
      
      console.log(`\n   ✅ Imported ${importedCount} adverse events\n`);
      this.stats.safety += importedCount;
      this.stats.total += importedCount;
      
      return importedCount;
      
    } catch (error) {
      console.error(`   ❌ Error: ${error.message}\n`);
      return 0;
    }
  }

  /**
   * Phase 3: Import Sample Medicines with FDA Data
   */
  async importFDAMedicines(limit = 20) {
    console.log('📋 PHASE 3: FDA Medicines Import');
    console.log('═'.repeat(50));
    
    try {
      console.log(`📥 Fetching FDA approved medicines (limit: ${limit})...`);
      
      // Fetch from FDA NDC database
      const response = await fetch(
        `https://api.fda.gov/drug/ndc.json?limit=${limit}`,
        { timeout: 30000 }
      );
      
      if (!response.ok) {
        throw new Error(`FDA API error: ${response.status}`);
      }
      
      const data = await response.json();
      if (!data.results || data.results.length === 0) {
        console.log('   ⚠️  No medicines found');
        return 0;
      }
      
      console.log(`   ✓ Retrieved ${data.results.length} medicines\n`);
      console.log('📝 Processing medicines...');
      
      const insertMedicine = this.db.prepare(`
        INSERT OR IGNORE INTO medicine_master 
        (rxcui, ndc_code, inn_name, drug_class, is_otc, route_of_admin, dosage_form, strength)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      
      let importedCount = 0;
      
      data.results.forEach((med, idx) => {
        try {
          const ndc = med.ndc_code || null;
          const innName = med.nonproprietary_name || med.brand_name || 'Unknown';
          const brandName = med.brand_name || null;
          const dosageForm = med.dosage_form || 'tablet';
          const strength = med.active_ingredients?.[0]?.strength || 'Unknown';
          const isOTC = med.marketing_category === 'OTC' ? 1 : 0;
          
          if (ndc && innName) {
            insertMedicine.run(
              `FDA-${ndc}`, // Use NDC-based RXCUI placeholder
              ndc,
              innName,
              'Drug', // Will be populated later
              isOTC,
              'oral', // Default route
              dosageForm,
              strength
            );
            
            importedCount++;
          }
          
          if ((idx + 1) % 10 === 0) {
            process.stdout.write(`   ✓ Processed ${idx + 1} medicines\r`);
          }
        } catch (error) {
          // Continue on individual failures
        }
      });
      
      console.log(`\n   ✅ Imported ${importedCount} medicines\n`);
      this.stats.medicines += importedCount;
      this.stats.total += importedCount;
      
      return importedCount;
      
    } catch (error) {
      console.error(`   ❌ Error: ${error.message}\n`);
      return 0;
    }
  }

  /**
   * Phase 4: Verify Data Integrity
   */
  verifyImports() {
    console.log('📋 PHASE 4: Data Integrity Verification');
    console.log('═'.repeat(50));
    
    const tables = [
      { name: 'Medicines', query: 'SELECT COUNT(*) as count FROM medicine_master' },
      { name: 'Drug Interactions', query: 'SELECT COUNT(*) as count FROM interactions' },
      { name: 'Adverse Events', query: 'SELECT COUNT(*) as count FROM safety' },
      { name: 'Recalls', query: 'SELECT COUNT(*) as count FROM recalls' },
      { name: 'Dosage Guidelines', query: 'SELECT COUNT(*) as count FROM dosage' },
      { name: 'Pricing Records', query: 'SELECT COUNT(*) as count FROM pricing' },
    ];
    
    console.log('\n📊 Database Content Summary:');
    
    tables.forEach(table => {
      const result = this.db.prepare(table.query).get();
      console.log(`   ${table.name}: ${result.count} records`);
    });
    
    console.log();
  }

  /**
   * Generate Import Report
   */
  generateReport() {
    console.log('📋 IMPORT SUMMARY REPORT');
    console.log('═'.repeat(50));
    console.log(`\n📊 Statistics:\n`);
    console.log(`   Medicines Imported: ${this.stats.medicines}`);
    console.log(`   Interactions: ${this.stats.interactions}`);
    console.log(`   Adverse Events: ${this.stats.safety}`);
    console.log(`   Recalls: ${this.stats.recalls}`);
    console.log(`   Pricing Records: ${this.stats.pricing}`);
    console.log(`   ─────────────────────────`);
    console.log(`   TOTAL RECORDS: ${this.stats.total}\n`);
    
    console.log('✅ Import Flow Complete!\n');
    console.log('📚 Next Steps:');
    console.log('   1. Query imported data: SELECT * FROM recalls LIMIT 10;');
    console.log('   2. Set up scheduled imports (daily/weekly)');
    console.log('   3. Connect database to PharmaIntel application');
    console.log('   4. Build admin dashboard for data management\n');
  }

  /**
   * Run complete pipeline
   */
  async runImportPipeline() {
    console.log('\n');
    console.log('╔════════════════════════════════════════════════════╗');
    console.log('║   PharmaIntel Multi-Source Import Pipeline v1.0    ║');
    console.log('║                  Powered by FDA APIs               ║');
    console.log('╚════════════════════════════════════════════════════╝');
    console.log('\n🚀 Starting data import from external sources...\n');
    
    try {
      // Run imports in sequence
      await this.importFDARecalls(30);
      await this.importFDASafetyData(20);
      await this.importFDAMedicines(25);
      
      // Verify
      this.verifyImports();
      
      // Report
      this.generateReport();
      
    } catch (error) {
      console.error('\n❌ Pipeline Error:', error.message);
    } finally {
      this.db.close();
    }
  }

  close() {
    this.db.close();
  }
}

// Run pipeline
const orchestrator = new ImportOrchestrator();
orchestrator.runImportPipeline().catch(console.error);
