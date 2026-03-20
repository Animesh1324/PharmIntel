/**
 * PharmaIntel Sample Data Generator
 * Generates realistic pharmaceutical data for development & testing
 */

import Database from 'better-sqlite3';
import path from 'path';

const dbPath = path.join(process.cwd(), 'pharma_unified.db');
const db = new Database(dbPath);

// Sample medicines
const sampleMedicines = [
  {
    rxcui: '5485',
    ndc_code: '49999100101',
    inn_name: 'Aspirin',
    drug_class: 'NSAID',
    atc_code: 'N02BA01',
    is_otc: 1,
    route_of_admin: 'oral',
    dosage_form: 'tablet',
    strength: '500mg'
  },
  {
    rxcui: '5487',
    ndc_code: '49999100201',
    inn_name: 'Ibuprofen',
    drug_class: 'NSAID',
    atc_code: 'M01AE01',
    is_otc: 1,
    route_of_admin: 'oral',
    dosage_form: 'tablet',
    strength: '400mg'
  },
  {
    rxcui: '8356',
    ndc_code: '55154031530',
    inn_name: 'Lisinopril',
    drug_class: 'ACE Inhibitor',
    atc_code: 'C09AA01',
    is_otc: 0,
    dea_schedule: 'N',
    route_of_admin: 'oral',
    dosage_form: 'tablet',
    strength: '10mg'
  },
  {
    rxcui: '6313',
    ndc_code: '00003046901',
    inn_name: 'Metformin',
    drug_class: 'Antidiabetic',
    atc_code: 'A10BA02',
    is_otc: 0,
    route_of_admin: 'oral',
    dosage_form: 'tablet',
    strength: '500mg'
  },
  {
    rxcui: '5640',
    ndc_code: '00003049720',
    inn_name: 'Atorvastatin',
    drug_class: 'Statin',
    atc_code: 'C10AA05',
    is_otc: 0,
    route_of_admin: 'oral',
    dosage_form: 'tablet',
    strength: '20mg'
  },
  {
    rxcui: '10829',
    ndc_code: '00003050720',
    inn_name: 'Omeprazole',
    drug_class: 'PPI',
    atc_code: 'A02BC01',
    is_otc: 0,
    route_of_admin: 'oral',
    dosage_form: 'capsule',
    strength: '20mg'
  },
  {
    rxcui: '1367268',
    ndc_code: '68382090890',
    inn_name: 'Apixaban',
    drug_class: 'Anticoagulant',
    atc_code: 'B01AF02',
    is_otc: 0,
    route_of_admin: 'oral',
    dosage_form: 'tablet',
    strength: '5mg'
  },
  {
    rxcui: '1547463',
    ndc_code: '69548017710',
    inn_name: 'Azithromycin',
    drug_class: 'Antibiotic',
    atc_code: 'J01FA10',
    is_otc: 0,
    route_of_admin: 'oral',
    dosage_form: 'tablet',
    strength: '500mg'
  }
];

// Sample dosage guidelines
const sampleDosages = [
  { drug_id: 1, indication: 'Pain relief', population: 'adult', dose_amount: 500, dose_unit: 'mg', frequency: 'QID', route: 'oral', max_daily_dose: 4000, evidence_level: 'B' },
  { drug_id: 1, indication: 'Fever reduction', population: 'pediatric', dose_amount: 10, dose_unit: 'mg/kg', frequency: 'QID', route: 'oral', max_daily_dose: 40, evidence_level: 'B' },
  { drug_id: 2, indication: 'Pain and inflammation', population: 'adult', dose_amount: 400, dose_unit: 'mg', frequency: 'TID-QID', route: 'oral', max_daily_dose: 3200, evidence_level: 'A' },
  { drug_id: 3, indication: 'Hypertension', population: 'adult', dose_amount: 10, dose_unit: 'mg', frequency: 'QD', route: 'oral', max_daily_dose: 40, evidence_level: 'A', renal_adjustment: 'GFR >= 30: no change' },
  { drug_id: 4, indication: 'Type 2 diabetes', population: 'adult', dose_amount: 500, dose_unit: 'mg', frequency: 'BID-TID', route: 'oral', max_daily_dose: 2550, evidence_level: 'A', renal_adjustment: 'GFR < 30: contraindicated' },
  { drug_id: 5, indication: 'Hyperlipidemia', population: 'adult', dose_amount: 20, dose_unit: 'mg', frequency: 'QD', route: 'oral', max_daily_dose: 80, evidence_level: 'A' },
];

// Sample interactions
const sampleInteractions = [
  { drug_id_a: 1, drug_id_b: 2, interaction_type: 'drug-drug', severity: 'moderate', mechanism: 'Additive NSAID effect', effect_description: 'Increased risk of GI bleeding and ulceration', management: 'Avoid combination or monitor closely' },
  { drug_id_a: 3, drug_id_b: 1, interaction_type: 'drug-drug', severity: 'minor', mechanism: 'NSAID may reduce ACE inhibitor efficacy', effect_description: 'Potential reduction in antihypertensive effect', management: 'Monitor BP, use alternative analgesic if possible' },
  { drug_id_a: 4, drug_id_b: 7, interaction_type: 'drug-drug', severity: 'moderate', mechanism: 'Enhanced anticoagulation', effect_description: 'Increased bleeding risk', management: 'Monitor INR/PT closely if combined' },
  { drug_id_a: 2, drug_id_b: 7, interaction_type: 'drug-drug', severity: 'major', mechanism: 'Platelet inhibition + anticoagulation', effect_description: 'Significantly increased bleeding risk', management: 'Avoid combination when possible' },
  { drug_id_a: 1, drug_id_b: 3, interaction_type: 'drug-food', severity: 'minor', mechanism: 'Food may increase absorption', effect_description: 'May take with or without food', management: 'No intervention needed' },
];

// Sample safety data
const sampleSafety = [
  { drug_id: 1, adverse_event: 'Gastrointestinal hemorrhage', meddra_soc: 'Gastrointestinal disorders', seriousness: 'serious', outcome: 'hospitalization', signal_score: 2.5 },
  { drug_id: 1, adverse_event: 'Stomach ulcer', meddra_soc: 'Gastrointestinal disorders', seriousness: 'serious', outcome: 'other', signal_score: 2.8 },
  { drug_id: 2, adverse_event: 'Dyspepsia', meddra_soc: 'Gastrointestinal disorders', seriousness: 'non-serious', outcome: 'recovered', signal_score: 1.5 },
  { drug_id: 3, adverse_event: 'Dry cough', meddra_soc: 'Respiratory disorders', seriousness: 'non-serious', outcome: 'recovered', signal_score: 3.2 },
  { drug_id: 4, adverse_event: 'Lactic acidosis', meddra_soc: 'Metabolism disorders', seriousness: 'serious', outcome: 'death', signal_score: 4.1 },
  { drug_id: 5, adverse_event: 'Muscle pain', meddra_soc: 'Musculoskeletal disorders', seriousness: 'non-serious', outcome: 'recovered', signal_score: 2.0 },
  { drug_id: 6, adverse_event: 'Headache', meddra_soc: 'Nervous system disorders', seriousness: 'non-serious', outcome: 'recovered', signal_score: 1.2 },
  { drug_id: 7, adverse_event: 'Bleeding', meddra_soc: 'Blood and lymphatic disorders', seriousness: 'serious', outcome: 'hospitalization', signal_score: 3.8 },
];

// Sample pricing
const samplePricing = [
  { drug_id: 1, brand_name: 'Aspirin', ndc_code: '49999100101', unit_price_usd: 0.05, nadac_price_usd: 0.04, price_type: 'NADAC', currency: 'USD', country_code: 'US', effective_date: '2026-01-01' },
  { drug_id: 2, brand_name: 'Advil', ndc_code: '49999100201', unit_price_usd: 0.08, nadac_price_usd: 0.06, price_type: 'NADAC', currency: 'USD', country_code: 'US', effective_date: '2026-01-01' },
  { drug_id: 3, brand_name: 'Zestril', ndc_code: '55154031530', unit_price_usd: 0.45, nadac_price_usd: 0.35, price_type: 'retail', currency: 'USD', country_code: 'US', effective_date: '2026-01-01' },
  { drug_id: 4, brand_name: 'Glucophage', ndc_code: '00003046901', unit_price_usd: 0.12, nadac_price_usd: 0.08, price_type: 'retail', currency: 'USD', country_code: 'US', effective_date: '2026-01-01' },
  { drug_id: 5, brand_name: 'Lipitor', ndc_code: '00003049720', unit_price_usd: 0.85, nadac_price_usd: 0.65, price_type: 'retail', currency: 'USD', country_code: 'US', effective_date: '2026-01-01' },
];

// Sample patients
const samplePatients = [
  { age_years: 65, sex: 'male', weight_kg: 82, height_cm: 178, renal_gfr: 65, hepatic_score: 'normal', pregnancy_status: 'not-pregnant' },
  { age_years: 58, sex: 'female', weight_kg: 68, height_cm: 165, renal_gfr: 72, hepatic_score: 'normal', pregnancy_status: 'not-pregnant' },
  { age_years: 45, sex: 'male', weight_kg: 90, height_cm: 182, renal_gfr: 95, hepatic_score: 'normal', pregnancy_status: 'not-pregnant' },
  { age_years: 72, sex: 'male', weight_kg: 75, height_cm: 173, renal_gfr: 42, hepatic_score: 'normal', pregnancy_status: 'not-pregnant' },
  { age_years: 55, sex: 'female', weight_kg: 70, height_cm: 168, renal_gfr: 68, hepatic_score: 'normal', pregnancy_status: 'not-pregnant' },
];

async function generateSampleData() {
  try {
    console.log('🌱 Generating sample data...\n');
    
    // Insert medicines
    console.log('💊 Inserting sample medicines...');
    const insertMedicine = db.prepare(`
      INSERT OR IGNORE INTO medicine_master (rxcui, ndc_code, inn_name, drug_class, atc_code, is_otc, route_of_admin, dosage_form, strength, dea_schedule)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    let medicineCount = 0;
    sampleMedicines.forEach(med => {
      insertMedicine.run(
        med.rxcui, med.ndc_code, med.inn_name, med.drug_class, med.atc_code,
        med.is_otc, med.route_of_admin, med.dosage_form, med.strength, med.dea_schedule || 'N'
      );
      medicineCount++;
    });
    console.log(`   ✓ ${medicineCount} medicines inserted\n`);
    
    // Insert dosage guidelines
    console.log('📋 Inserting dosage guidelines...');
    const insertDosage = db.prepare(`
      INSERT OR IGNORE INTO dosage (drug_id, indication, population, dose_amount, dose_unit, frequency, route, max_daily_dose, renal_adjustment, evidence_level)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    let dosageCount = 0;
    sampleDosages.forEach(dosage => {
      insertDosage.run(
        dosage.drug_id, dosage.indication, dosage.population, dosage.dose_amount,
        dosage.dose_unit, dosage.frequency, dosage.route, dosage.max_daily_dose,
        dosage.renal_adjustment || null, dosage.evidence_level
      );
      dosageCount++;
    });
    console.log(`   ✓ ${dosageCount} dosage records inserted\n`);
    
    // Insert interactions
    console.log('🔗 Inserting drug interactions...');
    const insertInteraction = db.prepare(`
      INSERT OR IGNORE INTO interactions (drug_id_a, drug_id_b, interaction_type, severity, mechanism, effect_description, management)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    let interactionCount = 0;
    sampleInteractions.forEach(inter => {
      insertInteraction.run(
        inter.drug_id_a, inter.drug_id_b, inter.interaction_type, inter.severity,
        inter.mechanism, inter.effect_description, inter.management
      );
      interactionCount++;
    });
    console.log(`   ✓ ${interactionCount} interactions inserted\n`);
    
    // Insert safety data
    console.log('⚠️  Inserting adverse event data...');
    const insertSafety = db.prepare(`
      INSERT OR IGNORE INTO safety (drug_id, adverse_event, meddra_soc, seriousness, outcome, signal_score)
      VALUES (?, ?, ?, ?, ?, ?)
    `);
    
    let safetyCount = 0;
    sampleSafety.forEach(safety => {
      insertSafety.run(
        safety.drug_id, safety.adverse_event, safety.meddra_soc,
        safety.seriousness, safety.outcome, safety.signal_score
      );
      safetyCount++;
    });
    console.log(`   ✓ ${safetyCount} adverse events inserted\n`);
    
    // Insert pricing
    console.log('💰 Inserting pricing data...');
    const insertPricing = db.prepare(`
      INSERT OR IGNORE INTO pricing (drug_id, brand_name, ndc_code, unit_price_usd, nadac_price_usd, price_type, currency, country_code, effective_date, source)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    
    let pricingCount = 0;
    samplePricing.forEach(price => {
      insertPricing.run(
        price.drug_id, price.brand_name, price.ndc_code, price.unit_price_usd,
        price.nadac_price_usd, price.price_type, price.currency, price.country_code,
        price.effective_date, 'Sample'
      );
      pricingCount++;
    });
    console.log(`   ✓ ${pricingCount} pricing records inserted\n`);
    
    // Insert patients
    console.log('👥 Inserting sample patients...');
    const insertPatient = db.prepare(`
      INSERT OR IGNORE INTO patients (age_years, sex, weight_kg, height_cm, renal_gfr, hepatic_score, pregnancy_status)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    
    let patientCount = 0;
    samplePatients.forEach(patient => {
      insertPatient.run(
        patient.age_years, patient.sex, patient.weight_kg, patient.height_cm,
        patient.renal_gfr, patient.hepatic_score, patient.pregnancy_status
      );
      patientCount++;
    });
    console.log(`   ✓ ${patientCount} patients inserted\n`);
    
    // Summary
    console.log('📊 Sample Data Summary:');
    console.log(`   Medicines: ${medicineCount}`);
    console.log(`   Dosage Guidelines: ${dosageCount}`);
    console.log(`   Drug Interactions: ${interactionCount}`);
    console.log(`   Adverse Events: ${safetyCount}`);
    console.log(`   Pricing Records: ${pricingCount}`);
    console.log(`   Patients: ${patientCount}`);
    console.log('\n✨ Sample data generated successfully!\n');
    
    db.close();
    process.exit(0);
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    db.close();
    process.exit(1);
  }
}

generateSampleData();
