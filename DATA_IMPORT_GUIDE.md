# PharmaIntel Database - Data Import Guide

## Overview

The `pharma_unified.db` SQLite database contains 23 tables organized into 19 pharmaceutical intelligence modules. This guide explains all available data import methods and external data sources.

## 📊 Database Statistics

- **Database File**: `pharma_unified.db` (475 KB initial)
- **Tables**: 23 tables
- **Indexes**: 83 optimized indexes
- **Current Sample Data**: 37 records (medicines, interactions, dosages, safety, pricing, patients)

---

## 🔄 Import Methods

### 1. **Sample Data Generator** (Already Complete ✅)

```bash
node generate-sample-data.js
```

**What it provides:**

- 8 sample medicines (Aspirin, Ibuprofen, Lisinopril, Metformin, Atorvastatin, Omeprazole, Apixaban, Azithromycin)
- 6 dosage guidelines with population-specific recommendations
- 5 drug-drug interactions with severity levels
- 8 adverse event reports with signal scores
- 5 pricing records (WAC, NADAC)
- 5 sample patients with demographics

### 2. **CSV Import**

```javascript
import DataImportManager from './data-import-manager.js';

const manager = new DataImportManager();
manager.importMedicinesFromCSV('medicines.csv');
manager.importPricingFromCSV('pricing.csv');
manager.verifyIntegrity();
manager.close();
```

**CSV Format - Medicines:**

```
rxcui,ndc_code,drugbank_id,inn_name,drug_class,atc_code,otc,route,form,strength
5485,49999100101,DB00001,Aspirin,NSAID,N02BA01,1,oral,tablet,500mg
```

**CSV Format - Pricing:**

```
drug_id,brand_name,ndc_code,unit_price_usd,nadac_price_usd,wac_price_usd,price_type,currency,country_code,date,source
1,Aspirin,49999100101,0.05,0.04,0.03,NADAC,USD,US,2026-01-01,CMS
```

### 3. **JSON Import**

```javascript
manager.importInteractionsFromJSON('interactions.json');
manager.importDosagesFromJSON('dosages.json');
manager.importSafetyFromJSON('safety.json');
```

**JSON Format - Interactions:**

```json
[{
  "drug_id_a": 1,
  "drug_id_b": 2,
  "interaction_type": "drug-drug",
  "severity": "moderate",
  "mechanism": "Additive NSAID effect",
  "effect_description": "Increased risk of GI bleeding",
  "management": "Avoid combination or monitor closely"
}]
```

**JSON Format - Dosages:**

```json
[{
  "drug_id": 1,
  "indication": "Pain relief",
  "population": "adult",
  "dose_amount": 500,
  "dose_unit": "mg",
  "frequency": "QID",
  "route": "oral",
  "max_daily_dose": 4000,
  "evidence_level": "B"
}]
```

---

## 🌐 External Data Sources

### FDA OpenFDA APIs

#### 1. **Drug Products (NDC)**

```
https://api.fda.gov/drug/ndc.json
```

**Maps to tables:** medicine_master, packaging, brand_generic_map

**Example API call:**

```bash
curl "https://api.fda.gov/drug/ndc.json?search=aspirin&limit=10" | jq
```

#### 2. **Drug Labels (SPL)**

```
https://api.fda.gov/drug/label.json
```

**Maps to tables:** drug_info, dosage, interactions, food_interactions

#### 3. **Adverse Event Reports (FAERS)**

```
https://api.fda.gov/drug/event.json
```

**Maps to tables:** safety

**Query example:**

```
https://api.fda.gov/drug/event.json?search=patient.reaction.reactionmeddrapt:"myocardial infarction"&count=adverse_event_term.exact
```

#### 4. **Recalls & Enforcement**

```
https://api.fda.gov/drug/enforcement.json
```

**Maps to tables:** recalls

---

### NLM (National Library of Medicine)

#### 1. **RxNorm API**

```
https://rxnav.nlm.nih.gov/REST/
```

**Provides:** rxcui, drug names, brand/generic mappings

**Endpoints:**

```
/rxcui?name=aspirin (Get RxCUI by name)
/rxcui/{rxcui}/related.json?tty=BN (Get brand names)
/rxcui/{rxcui}/related.json?tty=IN (Get ingredients)
```

#### 2. **Drug Interaction API**

```
https://rxnav.nlm.nih.gov/InteractionAPIs.html
```

#### 3. **DailyMed**

```
https://dailymed.nlm.nih.gov/dailymed/services/v2/
```

**Provides:** SPL IDs, product images, labeling

#### 4. **Pill Identifier (Historical)**

```
https://pillbox.nlm.nih.gov/
```

**Note:** Now redirects to NLM - use DailyMed for pill identification

---

### WHO & International Data

#### 1. **ATC/DDD Index**

```
https://www.whocc.no/atc_ddd_index/
```

**Download:** Monthly updated CSV files

#### 2. **Essential Medicines List (EML)**

```
https://list.essentialmedicines.org/
```

#### 3. **ICD-10 Online Browser**

```
https://icd.who.int/browse10/
```

#### 4. **VigiAccess (WHO Pharmacovigilance)**

```
https://www.vigiaccess.org/
```

**Data:** Adverse events from ~150 countries

---

### DrugBank

#### 1. **Free Downloads**

```
https://go.drugbank.com/releases/latest
```

**Provides:** XML/CSV with comprehensive drug data

#### 2. **Data Includes:**

- Drug descriptions & properties
- Targets & mechanisms of action
- Interactions (drug-drug, drug-food, drug-herb)
- Pharmacokinetics (ADME)
- Adverse effects

---

### Clinical & Pharmacogenomic

#### 1. **CPIC Guidelines (Pharmacogenomics)**

```
https://api.cpicpgx.org/v1/
```

**Endpoints:**

```
/genes (All genes)
/drugs (All drugs)
/guidelines (Drug-gene interaction guidelines)
```

#### 2. **PharmGKB (Pharmacogenomics)**

```
https://www.pharmgkb.org/downloads
```

#### 3. **ClinicalTrials.gov API**

```
https://clinicaltrials.gov/api/
```

**Maps to:** disease_mapping (nct_numbers field)

---

### Pricing Data

#### 1. **CMS NADAC (National Average Drug Acquisition Cost)**

```
https://data.medicaid.gov/datasets/pharmacy-pricing
```

**Download:** Weekly CSV files

#### 2. **NPPA (India)**

```
https://www.nppaindia.nic.in/
```

#### 3. **ASHP Drug Shortage Database**

```
https://www.ashp.org/drug-shortages/
```

---

## 📝 Table-to-Source Mapping

| Table | Primary Source | API/URL |
|-------|---|---|
| medicine_master | RxNorm, FDA NDC | <https://rxnav.nlm.nih.gov/>, <https://api.fda.gov/drug/ndc.json> |
| drug_info | FDA Labels (DailyMed) | <https://dailymed.nlm.nih.gov/> |
| brand_generic_map | FDA Orange Book, RxNorm | <https://fda.gov/drugs/drug-approvals> |
| dosage | FDA Labels, WHO EML | <https://api.fda.gov/drug/label.json> |
| interactions | DrugBank, NLM API | <https://go.drugbank.com/>, <https://rxnav.nlm.nih.gov/> |
| pharmacokinetics | DrugBank PKDB | <https://go.drugbank.com/releases/latest> |
| safety | FDA FAERS, VigiAccess | <https://api.fda.gov/drug/event.json> |
| recalls | FDA Enforcement | <https://api.fda.gov/drug/enforcement.json> |
| pricing | CMS NADAC | <https://data.medicaid.gov/> |
| pharma_standards | WHO ATC/DDD | <https://www.whocc.no/atc_ddd_index/> |
| packaging | FDA NDC | <https://api.fda.gov/drug/ndc.json> |
| product_scanner | NLM DailyMed | <https://dailymed.nlm.nih.gov/> |
| disease_mapping | DrugBank, ClinicalTrials | <https://clinicaltrials.gov/api/> |
| food_interactions | DrugBank, Natural Medicines | <https://go.drugbank.com/> |
| pharmacogenomics | CPIC, PharmGKB | <https://api.cpicpgx.org/v1/> |

---

## 🚀 Integration Examples

### Example 1: Import FDA Recalls

```javascript
import fetch from 'node-fetch';
import Database from 'better-sqlite3';

async function importFDARecalls() {
  const response = await fetch('https://api.fda.gov/drug/enforcement.json?limit=100');
  const data = await response.json();
  
  const db = new Database('pharma_unified.db');
  const insert = db.prepare(`
    INSERT OR IGNORE INTO recalls (fda_recall_number, ndc_code, brand_name, recalling_firm, reason_for_recall, recall_class, recall_initiation, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  data.results.forEach(recall => {
    insert.run(
      recall.recall_number,
      recall.ndc_code,
      recall.product_description,
      recall.recalling_firm,
      recall.reason_for_recall,
      recall.classification,
      recall.recall_initiation_date,
      'ongoing'
    );
  });
  
  db.close();
  console.log(`✓ Imported ${data.results.length} recalls`);
}

importFDARecalls();
```

### Example 2: Import DrugBank Interactions

```javascript
import xml2js from 'xml2js';
import fs from 'fs';
import Database from 'better-sqlite3';

async function importDrugBankInteractions(xmlFile) {
  const xml = fs.readFileSync(xmlFile, 'utf-8');
  const parser = new xml2js.Parser();
  const data = await parser.parseStringPromise(xml);
  
  const db = new Database('pharma_unified.db');
  const insert = db.prepare(`
    INSERT OR IGNORE INTO interactions (drug_id_a, drug_id_b, severity, mechanism, effect_description)
    VALUES (?, ?, ?, ?, ?)
  `);
  
  data.drugs.drug.forEach(drug => {
    if (drug['drug-interactions'] && drug['drug-interactions'][0]) {
      drug['drug-interactions'][0]['drug-interaction'].forEach(inter => {
        // Process and insert
      });
    }
  });
  
  db.close();
}
```

---

## ⚠️ Important Notes

1. **API Rate Limits:**
   - FDA APIs: Generally no limit but recommended <20req/sec
   - NLM: No rate limit specified
   - DrugBank: Check their API documentation

2. **Authentication:**
   - Most public APIs don't require authentication
   - DrugBank downloads require free registration
   - Some commercial sources require credentials

3. **Data Freshness:**
   - FDA FAERS: Updated monthly
   - NADAC: Updated weekly
   - RxNorm: Updated daily
   - WHO ATC/DDD: Updated annually

4. **Deduplication:**
   - All insert statements use `INSERT OR IGNORE`
   - Duplicate handling requires UNIQUE constraints to be effective
   - Consider using `UPSERT` (INSERT ... ON CONFLICT) for updates

---

## 📋 Next Steps

1. **Set up automated imports** from your data sources
2. **Configure scheduled jobs** (daily/weekly) for updates
3. **Add data validation** to verify import integrity
4. **Create audit logs** for data provenance
5. **Build query APIs** for application integration

---

## 📞 Support

- **FDA OpenFDA API Docs**: <https://open.fda.gov/>
- **NLM Resources**: <https://www.nlm.nih.gov/research/umls/>
- **WHO Resources**: <https://www.who.int/>
- **DrugBank**: <https://go.drugbank.com/>
- **CPIC**: <https://cpicpgx.org/>
