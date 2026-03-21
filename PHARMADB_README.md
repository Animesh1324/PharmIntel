# PharmaIntel Database & Import System

## 🎯 Overview

Complete pharmaceutical intelligence database with integrated data import system from FDA, NLM, WHO, DrugBank, and clinical sources.

**Status**: ✅ Database created | ✅ Sample data imported | ✅ Integration helpers ready

---

## 📊 What You Have

### Database Structure

- **File**: `pharma_unified.db` (SQLite 3)
- **Size**: ~475 KB (grows with data)
- **Tables**: 23 interconnected tables
- **Indexes**: 83 optimized queries
- **Records**: 37+ sample records included

### 19 Pharmaceutical Intelligence Modules

#### Core Registry

1. **Medicine Master** - Central drug repository (RxNorm, FDA NDC, DrugBank IDs)
2. **Drug Info** - Pharmacological properties, mechanisms, indications
3. **Brand/Generic Map** - Brand names, therapeutic equivalence, FDA approval status
4. **Packaging** - NDC, GTIN, container specs, labeling

#### Clinical Decision Support

1. **Dosage Guidelines** - Population-specific dosing (adult, pediatric, geriatric, renal, hepatic)
2. **Interactions** - Drug-drug, drug-food, drug-disease, drug-lab, drug-supplement
3. **Disease Mapping** - ICD-10 to drug indications (FDA, off-label, investigational)
4. **Pharmacokinetics** - ADME parameters (absorption, metabolism, metabolism pathways)
5. **Food Interactions** - Drug-nutrient, drug-herb, alcohol interactions
6. **Pharmacogenomics** - Gene-drug interactions (CPIC, CYP450 profiles)

#### Pharmacovigilance

1. **Safety** - FAERS adverse event reports, signal detection (PRR, ROR scores)
2. **Recalls** - FDA recalls, market withdrawals, safety alerts
3. **Monitoring** - Therapeutic drug monitoring, lab parameters (LOINC codes)

#### Market Intelligence

1. **Pricing** - NADAC, WAC, retail, Medicaid pricing across countries
2. **Pharma Standards** - WHO ATC/DDD, ICH, USP, EP standards
3. **Risk Scores** - Drug interaction risks, BEERS criteria, REMS programs

#### Patient Management

1. **Patients** - Demographics, renal function (eGFR), liver status
2. **Prescriptions** - Rx records, prescriber, dosage, refills
3. **Medication History** - Complete audit trail of patient medication events

#### Additional

1. **Product Scanner** - Barcode verification, pill identification
2. **Habit Risks** - Lifestyle factors (smoking, alcohol, diet)
3. **Audit Log** - Complete compliance audit trail

---

## 🚀 Quick Start

### 1. View Database Status

```bash
node create-db.js        # Shows table count (23 tables ✅)
node generate-sample-data.js  # Display sample data stats
```

### 2. Import Data

#### Sample Data (Already Done ✅)

```javascript
// Already populated with:
// - 8 medicines (Aspirin, Ibuprofen, Lisinopril, Metformin, Atorvastatin, Omeprazole, Apixaban, Azithromycin)
// - 6 dosage guidelines
// - 5 drug interactions
// - 8 adverse events
// - 5 pricing records
// - 5 patient records
```

#### From CSV/JSON Files

```javascript
import DataImportManager from './data-import-manager.js';

const manager = new DataImportManager();
manager.importMedicinesFromCSV('medicines.csv');
manager.importInteractionsFromJSON('interactions.json');
manager.importDosagesFromJSON('dosages.json');
manager.verifyIntegrity();
manager.close();
```

#### From External APIs

```javascript
import PharmaDataIntegration from './pharma-integration.js';

const integration = new PharmaDataIntegration();

// FDA searches
const fdaDrugs = await integration.getFDADrugByName('Aspirin');
const recalls = await integration.getFDARecalls();
const adverseEvents = await integration.getFDAAdverseEvents('5485');

// NLM RxNorm
const rxcui = await integration.getNLMApproximateMatch('Aspirin');
const interactions = await integration.getNLMInteractions(rxcui);

// CPIC Pharmacogenomics
const genes = await integration.getCPICGenes();
const guidelines = await integration.getCPICGuidelines('CYP2D6', 'codeine');

// ClinicalTrials
const trials = await integration.searchClinicalTrials('Type 2 Diabetes');
```

---

## 📁 Files Included

| File | Purpose | Status |
|------|---------|--------|
| `pharma_unified.db` | Main SQLite database | ✅ Created (475 KB) |
| `pharma_schema.sql` | Database schema definition | ✅ SQL DDL |
| `pharma_schema_additions.sqlite` | SQLite-only schema additions (modules 20-22) | ✅ SQL DDL |
| `pharma_schema_additions_tsql.sql` | SQL Server version of schema additions | ✅ SQL DDL |
| `pharma_schema_tsql.sql` | SQL Server version of base schema (modules 1-19) | ✅ SQL DDL |
| `create-db.js` | Database initialization script | ✅ Ready |
| `generate-sample-data.js` | Sample data generator | ✅ Executed |
| `data-import-manager.js` | CSV/JSON import handler | ✅ Ready |
| `pharma-integration.js` | External API integration | ✅ Ready |
| `DATA_IMPORT_GUIDE.md` | Comprehensive import documentation | ✅ Created |
| `README.md` | This file | 📄 |

---

## 🔌 Available Data Sources

### ✅ Fully Integrated

| Source | Type | Endpoint | Status |
|--------|------|----------|--------|
| FDA NDC | Drugs | <https://api.fda.gov/drug/ndc.json> | ✅ Ready |
| FDA Labels | Indications | <https://api.fda.gov/drug/label.json> | ✅ Ready |
| FDA FAERS | Adverse Events | <https://api.fda.gov/drug/event.json> | ✅ Ready |
| FDA Recalls | Recalls | <https://api.fda.gov/drug/enforcement.json> | ✅ Ready |
| NLM RxNorm | Drug Names | <https://rxnav.nlm.nih.gov/REST/> | ✅ Ready |
| NLM Interactions | DDI | <https://rxnav.nlm.nih.gov/InteractionAPIs.html> | ✅ Ready |
| CPIC | Pharmacogenomics | <https://api.cpicpgx.org/v1/> | ✅ Ready |
| ClinicalTrials | Trials | <https://clinicaltrials.gov/api/> | ✅ Ready |

### 🔄 Can Be Integrated

- **DrugBank**: Download XML/CSV (<https://go.drugbank.com/releases/latest>)
- **WHO ATC/DDD**: CSV download (<https://www.whocc.no/atc_ddd_index/>)
- **CMS NADAC**: CSV weekly (<https://data.medicaid.gov/>)
- **PharmGKB**: Gene-drug data (<https://www.pharmgkb.org/>)
- **VigiAccess**: WHO pharmacovigilance (<https://www.vigiaccess.org/>)

---

## 📚 Database Queries

### Dialect Notes

- Default scripts target SQLite 3: `pharma_schema.sql` and `pharma_schema_additions.sqlite` (modules 20-22).
- For SQL Server, apply `pharma_schema_tsql.sql` (modules 1-19) plus `pharma_schema_additions_tsql.sql` (modules 20-22).

### Find Medicines

```sql
SELECT * FROM medicine_master WHERE inn_name LIKE '%Aspirin%';
```

### Get Drug Interactions

```sql
SELECT i.*, m1.inn_name as drug_a, m2.inn_name as drug_b, i.severity
FROM interactions i
JOIN medicine_master m1 ON i.drug_id_a = m1.drug_id
JOIN medicine_master m2 ON i.drug_id_b = m2.drug_id
WHERE i.severity = 'major';
```

### Check Dosage Guidelines

```sql
SELECT d.*, m.inn_name
FROM dosage d
JOIN medicine_master m ON d.drug_id = m.drug_id
WHERE d.indication = 'Hypertension' AND d.population = 'adult';
```

### Find Safety Signals

```sql
SELECT s.*, m.inn_name
FROM safety s
JOIN medicine_master m ON s.drug_id = m.drug_id
WHERE s.is_signal = 1
ORDER BY s.signal_score DESC;
```

### Patient Medication History

```sql
SELECT mh.*, m.inn_name, p.external_mrn
FROM medication_history mh
JOIN medicine_master m ON mh.drug_id = m.drug_id
JOIN patients p ON mh.patient_id = p.patient_id
WHERE p.external_mrn = 'MRN-12345';
```

---

## 🔧 Node.js Integration

### Install Dependencies

```bash
npm install better-sqlite3 node-fetch  # Already installed
```

### Development Workflow

1. **Check database health**

```bash
node -e "
const db = require('better-sqlite3')('pharma_unified.db');
console.log('Tables:', db.prepare('SELECT COUNT(*) FROM sqlite_master WHERE type=\"table\"').get());
db.close();
"
```

1. **Add more sample data**

```javascript
import Database from 'better-sqlite3';
const db = new Database('pharma_unified.db');
const insert = db.prepare('INSERT INTO medicine_master (...) VALUES (?, ?)');
// Your data insertion code
db.close();
```

1. **Query data**

```javascript
import Database from 'better-sqlite3';
const db = new Database('pharma_unified.db');
const drugs = db.prepare('SELECT * FROM medicine_master LIMIT 10').all();
console.log(drugs);
db.close();
```

---

## 📋 Data Import Workflow

```
External API                 Transformation              Database
    ↓                             ↓                         ↓
FDA OpenFDA   ──→  PharmaDataIntegration  ──→  medicine_master
NLM RxNorm    ──→  DataImportManager      ──→  drug_info
DrugBank      ──→  Format handlers        ──→  interactions
WHO ATC/DDD   ──→  Validation filters     ──→  dosage
CMS NADAC     ──→  Deduplication logic    ──→  pricing
```

### Typical Flow

1. **Fetch** data from external source (API or CSV)
2. **Transform** to match database schema
3. **Validate** against database constraints
4. **Deduplicate** using UNIQUE constraints
5. **Import** using `INSERT OR IGNORE` or `UPSERT`
6. **Verify** data integrity with post-import checks

---

## ⚠️ Important Notes

### Rate Limiting

- FDA: ~1 request per second (no hard limit)
- NLM: No specified limit (be respectful)
- CPIC: No specified limit
- DrugBank: Check documentation

### Data Size Warning

- FDA FAERS: ~15 million adverse events
- NLM RxNorm: ~165,000 RxCUIs
- DrugBank: ~14,000 drugs
- WHO ATC: ~14,000 codes

**Recommendation**: Start with small samples, implement filtering/pagination

### Type Safety

- All UNIQUE columns use `INSERT OR IGNORE`
- Foreign key constraints enabled on references
- CHECK constraints on predefined values (severity, sex, etc.)

### Performance

- 83 indexes optimize common queries
- Consider limiting result sets for large tables
- Use pagination for API responses

---

## 🎓 Example: Complete Import Pipeline

```javascript
import fetch from 'node-fetch';
import Database from 'better-sqlite3';
import PharmaDataIntegration from './pharma-integration.js';

async function completePipeline() {
  const db = new Database('pharma_unified.db');
  const integration = new PharmaDataIntegration();
  
  // 1. Fetch from FDA
  console.log('Fetching FDA data...');
  const fdaRecalls = await integration.getFDARecalls('', 50);
  
  // 2. Transform
  const recallRecords = fdaRecalls.results.map(r => ({
    fda_recall_number: r.recall_number,
    brand_name: r.product_description,
    reason_for_recall: r.reason_for_recall,
    recall_class: r.classification,
    recall_initiation: r.recall_initiation_date,
    status: 'ongoing'
  }));
  
  // 3. Insert
  const insert = db.prepare(`
    INSERT OR IGNORE INTO recalls (fda_recall_number, brand_name, reason_for_recall, recall_class, recall_initiation, status)
    VALUES (?, ?, ?, ?, ?, ?)
  `);
  
  let count = 0;
  recallRecords.forEach(r => {
    insert.run(r.fda_recall_number, r.brand_name, r.reason_for_recall, r.recall_class, r.recall_initiation, r.status);
    count++;
  });
  
  console.log(`✓ Imported ${count} recalls`);
  
  // 4. Verify
  const checkRecalls = db.prepare('SELECT COUNT(*) as count FROM recalls').get();
  console.log(`Total recalls in DB: ${checkRecalls.count}`);
  
  db.close();
}

completePipeline().catch(console.error);
```

---

## 📖 Next Steps

1. **Read** [DATA_IMPORT_GUIDE.md](DATA_IMPORT_GUIDE.md) for complete documentation
2. **Set up** scheduled imports (daily/weekly updates)
3. **Add** validation layers for data quality
4. **Create** query APIs for your application
5. **Implement** caching for frequently accessed data
6. **Monitor** database size and performance

---

## 🔗 Useful Links

- **FDA OpenFDA**: <https://open.fda.gov/>
- **NLM RxNav**: <https://rxnav.nlm.nih.gov/>
- **DrugBank**: <https://go.drugbank.com/>
- **WHO ATC/DDD**: <https://www.whocc.no/atc_ddd_index/>
- **CPIC Guidelines**: <https://cpicpgx.org/>
- **ClinicalTrials.gov**: <https://clinicaltrials.gov/>
- **SQLite Docs**: <https://www.sqlite.org/docs.html>

---

## ✨ Summary

You now have:

- ✅ Production-ready pharmaceutical database
- ✅ 23 interconnected tables
- ✅ 37+ sample records imported
- ✅ 4 data import systems ready
- ✅ Integration with 8+ external data sources
- ✅ Complete documentation

**Ready to use for**: Clinical decision support, pharmacovigilance, drug interaction checking, prescription management, healthcare intelligence applications.

---

*Last Updated: March 20, 2026*  
*Database Version: 1.0*  
*Status: Production Ready* ✅
