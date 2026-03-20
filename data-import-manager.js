/**
 * PharmaIntel Data Import Manager
 * Orchestrates data import from multiple sources
 */

import Database from 'better-sqlite3';
import path from 'path';
import fs from 'fs';

const dbPath = path.join(process.cwd(), 'pharma_unified.db');

class DataImportManager {
  constructor() {
    this.db = new Database(dbPath);
    this.stats = {
      medicines: 0,
      interactions: 0,
      safety: 0,
      dosages: 0,
      pricing: 0
    };
  }

  /**
   * Import medicines from CSV
   */
  importMedicinesFromCSV(filePath) {
    try {
      console.log(`📂 Reading medicines from ${filePath}...`);
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.split('\n').slice(1); // Skip header
      
      const insertMedicine = this.db.prepare(`
        INSERT OR IGNORE INTO medicine_master (rxcui, ndc_code, drugbank_id, inn_name, drug_class, atc_code, is_otc, route_of_admin, dosage_form, strength)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      
      lines.forEach(line => {
        if (!line.trim()) return;
        const [rxcui, ndc, drugbank, inn, drugClass, atc, otc, route, form, strength] = line.split(',').map(s => s.trim());
        insertMedicine.run(rxcui, ndc, drugbank, inn, drugClass, atc, otc === '1' ? 1 : 0, route, form, strength);
        this.stats.medicines++;
      });
      
      console.log(`✓ Imported ${this.stats.medicines} medicines\n`);
    } catch (error) {
      console.error(`❌ Error importing medicines: ${error.message}`);
    }
  }

  /**
   * Import interactions from JSON
   */
  importInteractionsFromJSON(filePath) {
    try {
      console.log(`📂 Reading interactions from ${filePath}...`);
      const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      
      const insertInteraction = this.db.prepare(`
        INSERT OR IGNORE INTO interactions (drug_id_a, drug_id_b, interaction_type, severity, mechanism, effect_description, management)
        VALUES (?, ?, ?, ?, ?, ?, ?)
      `);
      
      data.forEach(inter => {
        insertInteraction.run(
          inter.drug_id_a,
          inter.drug_id_b,
          inter.interaction_type,
          inter.severity,
          inter.mechanism,
          inter.effect_description,
          inter.management
        );
        this.stats.interactions++;
      });
      
      console.log(`✓ Imported ${this.stats.interactions} interactions\n`);
    } catch (error) {
      console.error(`❌ Error importing interactions: ${error.message}`);
    }
  }

  /**
   * Import dosage guidelines from JSON
   */
  importDosagesFromJSON(filePath) {
    try {
      console.log(`📂 Reading dosage guidelines from ${filePath}...`);
      const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      
      const insertDosage = this.db.prepare(`
        INSERT OR IGNORE INTO dosage (drug_id, indication, population, dose_amount, dose_unit, frequency, route, max_daily_dose, evidence_level)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      
      data.forEach(dosage => {
        insertDosage.run(
          dosage.drug_id,
          dosage.indication,
          dosage.population,
          dosage.dose_amount,
          dosage.dose_unit,
          dosage.frequency,
          dosage.route,
          dosage.max_daily_dose,
          dosage.evidence_level
        );
        this.stats.dosages++;
      });
      
      console.log(`✓ Imported ${this.stats.dosages} dosage guidelines\n`);
    } catch (error) {
      console.error(`❌ Error importing dosages: ${error.message}`);
    }
  }

  /**
   * Import pricing data from CSV
   */
  importPricingFromCSV(filePath) {
    try {
      console.log(`📂 Reading pricing data from ${filePath}...`);
      const content = fs.readFileSync(filePath, 'utf-8');
      const lines = content.split('\n').slice(1);
      
      const insertPricing = this.db.prepare(`
        INSERT OR IGNORE INTO pricing (drug_id, brand_name, ndc_code, unit_price_usd, nadac_price_usd, wac_price_usd, price_type, currency, country_code, effective_date, source)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
      `);
      
      lines.forEach(line => {
        if (!line.trim()) return;
        const [drugId, brand, ndc, unitPrice, nadac, wac, type, currency, country, date, source] = line.split(',').map(s => s.trim());
        insertPricing.run(drugId, brand, ndc, parseFloat(unitPrice), parseFloat(nadac), parseFloat(wac), type, currency, country, date, source);
        this.stats.pricing++;
      });
      
      console.log(`✓ Imported ${this.stats.pricing} pricing records\n`);
    } catch (error) {
      console.error(`❌ Error importing pricing: ${error.message}`);
    }
  }

  /**
   * Import safety/adverse events from JSON
   */
  importSafetyFromJSON(filePath) {
    try {
      console.log(`📂 Reading safety data from ${filePath}...`);
      const data = JSON.parse(fs.readFileSync(filePath, 'utf-8'));
      
      const insertSafety = this.db.prepare(`
        INSERT OR IGNORE INTO safety (drug_id, adverse_event, meddra_pt_code, meddra_soc, seriousness, outcome, signal_score, source)
        VALUES (?, ?, ?, ?, ?, ?, ?, ?)
      `);
      
      data.forEach(safety => {
        insertSafety.run(
          safety.drug_id,
          safety.adverse_event,
          safety.meddra_pt_code || null,
          safety.meddra_soc,
          safety.seriousness,
          safety.outcome,
          safety.signal_score,
          safety.source || 'Manual'
        );
        this.stats.safety++;
      });
      
      console.log(`✓ Imported ${this.stats.safety} safety records\n`);
    } catch (error) {
      console.error(`❌ Error importing safety data: ${error.message}`);
    }
  }

  /**
   * Verify data integrity
   */
  verifyIntegrity() {
    console.log('🔍 Verifying data integrity...\n');
    
    const checks = [
      { name: 'Medicines', query: 'SELECT COUNT(*) as count FROM medicine_master' },
      { name: 'Brand/Generic Maps', query: 'SELECT COUNT(*) as count FROM brand_generic_map' },
      { name: 'Dosage Guidelines', query: 'SELECT COUNT(*) as count FROM dosage' },
      { name: 'Interactions', query: 'SELECT COUNT(*) as count FROM interactions' },
      { name: 'Safety Records', query: 'SELECT COUNT(*) as count FROM safety' },
      { name: 'Pricing Records', query: 'SELECT COUNT(*) as count FROM pricing' },
      { name: 'Patients', query: 'SELECT COUNT(*) as count FROM patients' },
    ];
    
    checks.forEach(check => {
      const result = this.db.prepare(check.query).get();
      console.log(`   ${check.name}: ${result.count} records`);
    });
    console.log();
  }

  /**
   * Generate import statistics
   */
  printStats() {
    console.log('📊 Import Statistics:');
    console.log(`   Total Medicines: ${this.stats.medicines}`);
    console.log(`   Total Interactions: ${this.stats.interactions}`);
    console.log(`   Total Safety Records: ${this.stats.safety}`);
    console.log(`   Total Dosage Guidelines: ${this.stats.dosages}`);
    console.log(`   Total Pricing Records: ${this.stats.pricing}`);
    console.log(`\n✨ Data import completed!\n`);
  }

  close() {
    this.db.close();
  }
}

// Export for use as module
export default DataImportManager;

// If running directly
if (import.meta.url === `file://${process.argv[1]}`) {
  const manager = new DataImportManager();
  
  // Example usage - uncomment to use:
  // manager.importMedicinesFromCSV('medicines.csv');
  // manager.importInteractionsFromJSON('interactions.json');
  // manager.importDosagesFromJSON('dosages.json');
  // manager.importPricingFromCSV('pricing.csv');
  // manager.importSafetyFromJSON('safety.json');
  
  manager.verifyIntegrity();
  manager.printStats();
  manager.close();
}
