import Database from 'better-sqlite3';
import fs from 'fs';
import path from 'path';

// SPECIALIZED VARIANT NOTICE:
// This script targets Indian-context extensions and should be run intentionally.

// GEMINI 3 PRO - IMPORT ORCHESTRATOR V3
// Handles: Indian Context, Clinical Rules, Substitutes, Regulatory Data

const DB_PATH = 'pharma_unified.db';
const DATA_FILE = 'src/data/medicines_india_sample.json';

function runImport() {
  console.log('🚀 Starting Import Orchestrator V3 (Indian Context)...');

  if (!fs.existsSync(DB_PATH)) {
    console.error(`❌ Database not found at ${DB_PATH}. Run initialization first.`);
    process.exit(1);
  }

  const db = new Database(DB_PATH);
  const rawData = fs.readFileSync(DATA_FILE, 'utf8');
  const medicines = JSON.parse(rawData);

  console.log(`📦 Loaded ${medicines.length} medicines for processing.`);

  // Prepare Statements
  const stmts = {
    insertMed: db.prepare(`
      INSERT INTO medicine_master (
        rxcui, inn_name, drug_class, dosage_form, strength, is_otc, dea_schedule
      ) VALUES (?, ?, ?, ?, ?, ?, ?)
    `),
    insertBrand: db.prepare(`
      INSERT INTO brand_generic_map (
        drug_id, brand_name, manufacturer, country_code
      ) VALUES (?, ?, ?, 'IN')
    `),
    insertIndianReg: db.prepare(`
      INSERT INTO indian_regulatory_info (
        drug_id, schedule_class, nppa_ceiling_price
      ) VALUES (?, ?, ?)
    `),
    insertInteraction: db.prepare(`
      INSERT INTO interactions (
        drug_id_a, effect_description, severity, interaction_type
      ) VALUES (?, ?, ?, 'drug-drug')
    `),
    insertLifestyle: db.prepare(`
      INSERT INTO lifestyle_rules (
        drug_id, food_item, interaction_type, reason_english
      ) VALUES (?, ?, 'avoid', ?)
    `),
    lookupDrug: db.prepare('SELECT drug_id FROM medicine_master WHERE inn_name = ?')
  };

  const transaction = db.transaction((meds) => {
    let count = 0;
    for (const med of meds) {
      console.log(`Processing: ${med.name} (${med.generic_name})`);

      // 1. Insert/Lookup Generic Master
      let drugId;
      const existing = stmts.lookupDrug.get(med.generic_name);
      
      if (existing) {
        drugId = existing.drug_id;
      } else {
        // Generate synthetic RXCUI for Indian medicines
        const syntheticRxcui = `IN-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
        
        try {
          const info = stmts.insertMed.run(
            syntheticRxcui, // rxcui NEW REQUIRED FIELD
            med.generic_name,
            med.drug_class || 'Unclassified',
            med.dosage_form,
            med.strength,
            med.schedule === 'OTC' ? 1 : 0,
            'N' // Default DEA
          );
          drugId = info.lastInsertRowid;
        } catch (e) {
          console.error(`Error inserting ${med.name}:`, e);
          continue; 
        }
      }

      // 2. Insert Brand Map
      stmts.insertBrand.run(drugId, med.name, med.manufacturer);

      // 3. Insert Indian Regulatory Info
      if (med.indian_regulatory) {
        stmts.insertIndianReg.run(
          drugId,
          med.indian_regulatory.schedule || 'H',
          med.indian_regulatory.nppa_ceiling || null
        );
      }

      // 4. Insert Interactions (Simple Text Version for now)
      if (med.interactions) {
        for (const int of med.interactions) {
          // In a real importer, we'd lookup the other drug ID. 
          // Here we just insert the text description linked to the primary drug for simplistic retrieval
          // Ideally: lookup int.drug -> get ID -> map to drug_id_a/b
          // For V3 MVP: We rely on the clinical engine's internal logic, but we populate what we can.
          stmts.insertInteraction.run(drugId, int.effect, int.severity.toLowerCase());
        }
      }

      // 5. Insert Lifestyle Advice
      if (med.lifestyle_advice) {
        if (med.lifestyle_advice.food) {
           stmts.insertLifestyle.run(drugId, "General Food", med.lifestyle_advice.food);
        }
      }

      count++;
    }
    return count;
  });

  try {
    const changes = transaction(medicines);
    console.log(`✅ Successfully imported ${changes} medicines into PharmaIntel DB.`);
  } catch (err) {
    console.error('❌ Transaction Failed:', err);
  } finally {
    db.close();
  }
}

runImport();
