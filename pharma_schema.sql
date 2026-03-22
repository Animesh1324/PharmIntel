-- =============================================================================
-- PHARMANINTEL COMPREHENSIVE PHARMACEUTICAL DATABASE SCHEMA
-- Version: 1.0 | Production-Ready
-- Platform: SQLite 3.x
-- Encoding: UTF-8 without BOM
-- =============================================================================
--
-- ARCHITECTURE OVERVIEW:
-- This schema comprises 19 interconnected modules forming a graph-like structure
-- for comprehensive pharmaceutical intelligence, clinical decision support,
-- and pharmacovigilance operations.
--
-- Core Entities: Medicine Master, Drug Info, Prescriptions, Patients
-- Intelligence Layers: Interactions, Safety, Pricing, Standards, Risk Scoring
-- Clinical Layers: Dosage, Monitoring, Disease Mapping, Pharmacogenomics
-- Regulatory Layer: Recalls, Packaging, Product Scanner, Audit Log
--
-- =============================================================================

-- MODULE 1: MEDICINE MASTER DB
-- Central drug registry — master reference for all other tables.
-- Data Source: RxNorm (NLM) | https://www.nlm.nih.gov/research/umls/rxnorm/
--              OpenFDA Drug Products | https://api.fda.gov/drug/ndc.json
--              DrugBank Vocabulary | https://go.drugbank.com/releases/latest
-- =============================================================================

CREATE TABLE IF NOT EXISTS medicine_master (
    drug_id         INTEGER PRIMARY KEY AUTOINCREMENT,
    rxcui           TEXT UNIQUE NOT NULL,           -- RxNorm Concept Unique Identifier
    ndc_code        TEXT UNIQUE,                    -- National Drug Code (11-digit)
    drugbank_id     TEXT UNIQUE,                    -- DrugBank accession e.g. DB00001
    inn_name        TEXT NOT NULL,                  -- International Nonproprietary Name
    usan_name       TEXT,                           -- US Adopted Name
    cas_number      TEXT UNIQUE,                    -- Chemical Abstracts Service number
    drug_class      TEXT NOT NULL,                  -- e.g. Antibiotic, NSAID, Antifungal
    atc_code        TEXT,                           -- WHO ATC 5-level code e.g. J01CA04
    dea_schedule    TEXT CHECK(dea_schedule IN ('I','II','III','IV','V','N')),
    is_otc          INTEGER NOT NULL DEFAULT 0 CHECK(is_otc IN (0,1)),
    is_biologic     INTEGER NOT NULL DEFAULT 0 CHECK(is_biologic IN (0,1)),
    route_of_admin  TEXT,                           -- oral, IV, topical, inhaled, etc.
    dosage_form     TEXT,                           -- tablet, capsule, solution, patch
    strength        TEXT,                           -- e.g. 500mg, 10mg/5mL
    created_at      TEXT NOT NULL DEFAULT (datetime('now')),
    updated_at      TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_medicine_atc      ON medicine_master(atc_code);
CREATE INDEX IF NOT EXISTS idx_medicine_class    ON medicine_master(drug_class);
CREATE INDEX IF NOT EXISTS idx_medicine_inn      ON medicine_master(inn_name);


-- =============================================================================
-- MODULE 2: DRUG INFO DB
-- Detailed pharmacological and regulatory information per drug.
-- =============================================================================

CREATE TABLE IF NOT EXISTS drug_info (
    info_id             INTEGER PRIMARY KEY AUTOINCREMENT,
    drug_id             INTEGER NOT NULL REFERENCES medicine_master(drug_id) ON DELETE CASCADE,
    mechanism_of_action TEXT,                       -- MOA description
    pharmacodynamics    TEXT,
    indications         TEXT NOT NULL,              -- Approved therapeutic indications
    contraindications   TEXT,
    warnings            TEXT,                       -- Black box warnings if any
    adverse_reactions   TEXT,                       -- Common/serious ADRs
    drug_class_detail   TEXT,                       -- Sub-classification
    protein_binding_pct REAL CHECK(protein_binding_pct BETWEEN 0 AND 100),
    molecular_formula   TEXT,
    molecular_weight    REAL,
    spl_set_id          TEXT UNIQUE,                -- FDA SPL Set ID for labeling
    last_label_update   TEXT,                       -- FDA label revision date
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_drug_info_drug ON drug_info(drug_id);


-- =============================================================================
-- MODULE 3: BRAND/GENERIC MAPPING DB
-- =============================================================================

CREATE TABLE IF NOT EXISTS brand_generic_map (
    mapping_id          INTEGER PRIMARY KEY AUTOINCREMENT,
    drug_id             INTEGER NOT NULL REFERENCES medicine_master(drug_id) ON DELETE CASCADE,
    brand_name          TEXT NOT NULL,
    manufacturer        TEXT NOT NULL,
    nda_anda_number     TEXT,                       -- FDA NDA or ANDA approval number
    approval_type       TEXT CHECK(approval_type IN ('NDA','ANDA','BLA','505b2','OTC')),
    te_code             TEXT,                       -- Therapeutic Equivalence code e.g. AB, AA
    is_reference_listed INTEGER DEFAULT 0 CHECK(is_reference_listed IN (0,1)),  -- RLD flag
    is_biosimilar       INTEGER DEFAULT 0 CHECK(is_biosimilar IN (0,1)),
    approval_date       TEXT,
    patent_expiry_date  TEXT,
    exclusivity_expiry  TEXT,
    country_code        TEXT NOT NULL DEFAULT 'US', -- ISO 3166-1 alpha-2
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_brand_drug    ON brand_generic_map(drug_id);
CREATE INDEX IF NOT EXISTS idx_brand_name    ON brand_generic_map(brand_name COLLATE NOCASE);
CREATE INDEX IF NOT EXISTS idx_te_code       ON brand_generic_map(te_code);


-- =============================================================================
-- MODULE 4: DOSAGE DB
-- =============================================================================

CREATE TABLE IF NOT EXISTS dosage (
    dosage_id           INTEGER PRIMARY KEY AUTOINCREMENT,
    drug_id             INTEGER NOT NULL REFERENCES medicine_master(drug_id) ON DELETE CASCADE,
    indication          TEXT NOT NULL,
    population          TEXT NOT NULL DEFAULT 'adult',
    dose_amount         REAL NOT NULL,
    dose_unit           TEXT NOT NULL,
    frequency           TEXT NOT NULL,
    route               TEXT NOT NULL,
    min_dose            REAL,
    max_dose            REAL,
    max_daily_dose      REAL,
    renal_adjustment    TEXT,
    hepatic_adjustment  TEXT,
    weight_based        INTEGER DEFAULT 0 CHECK(weight_based IN (0,1)),
    duration_days       INTEGER,
    notes               TEXT,
    evidence_level      TEXT CHECK(evidence_level IN ('A','B','C','D','Expert')),
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_dosage_drug       ON dosage(drug_id);
CREATE INDEX IF NOT EXISTS idx_dosage_population ON dosage(population);
CREATE INDEX IF NOT EXISTS idx_dosage_indication ON dosage(indication);


-- =============================================================================
-- MODULE 5: INTERACTIONS DB
-- =============================================================================

CREATE TABLE IF NOT EXISTS interactions (
    interaction_id      INTEGER PRIMARY KEY AUTOINCREMENT,
    drug_id_a           INTEGER NOT NULL REFERENCES medicine_master(drug_id) ON DELETE CASCADE,
    drug_id_b           INTEGER REFERENCES medicine_master(drug_id) ON DELETE SET NULL,
    interaction_type    TEXT NOT NULL CHECK(interaction_type IN ('drug-drug','drug-food','drug-disease','drug-lab','drug-supplement')),
    severity            TEXT NOT NULL CHECK(severity IN ('contraindicated','major','moderate','minor','unknown')),
    mechanism           TEXT,
    effect_description  TEXT NOT NULL,
    management          TEXT,
    onset               TEXT CHECK(onset IN ('rapid','delayed','unknown')),
    documentation       TEXT CHECK(documentation IN ('excellent','good','fair','poor','unknown')),
    cpic_level          TEXT,
    qt_prolongation     INTEGER DEFAULT 0 CHECK(qt_prolongation IN (0,1)),
    source_reference    TEXT,
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_interaction_a    ON interactions(drug_id_a);
CREATE INDEX IF NOT EXISTS idx_interaction_b    ON interactions(drug_id_b);
CREATE INDEX IF NOT EXISTS idx_interaction_sev  ON interactions(severity);
CREATE INDEX IF NOT EXISTS idx_interaction_type ON interactions(interaction_type);


-- =============================================================================
-- MODULE 6: PHARMACOKINETICS DB
-- =============================================================================

CREATE TABLE IF NOT EXISTS pharmacokinetics (
    pk_id               INTEGER PRIMARY KEY AUTOINCREMENT,
    drug_id             INTEGER NOT NULL REFERENCES medicine_master(drug_id) ON DELETE CASCADE,
    bioavailability_pct REAL CHECK(bioavailability_pct BETWEEN 0 AND 100),
    tmax_hr             REAL,
    cmax_ng_ml          REAL,
    half_life_hr        REAL,
    vd_l_kg             REAL,
    clearance_l_hr      REAL,
    auc_ng_hr_ml        REAL,
    protein_binding_pct REAL CHECK(protein_binding_pct BETWEEN 0 AND 100),
    metabolism_pathway  TEXT,
    cyp_substrate       TEXT,
    cyp_inhibitor       TEXT,
    cyp_inducer         TEXT,
    transporter         TEXT,
    elimination_route   TEXT,
    renal_excretion_pct REAL CHECK(renal_excretion_pct BETWEEN 0 AND 100),
    food_effect         TEXT,
    population          TEXT NOT NULL DEFAULT 'adult',
    notes               TEXT,
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_pk_drug       ON pharmacokinetics(drug_id);
CREATE INDEX IF NOT EXISTS idx_pk_cyp        ON pharmacokinetics(cyp_substrate);


-- =============================================================================
-- MODULE 7: SAFETY DB
-- =============================================================================

CREATE TABLE IF NOT EXISTS safety (
    safety_id           INTEGER PRIMARY KEY AUTOINCREMENT,
    drug_id             INTEGER NOT NULL REFERENCES medicine_master(drug_id) ON DELETE CASCADE,
    faers_report_id     TEXT,
    event_date          TEXT,
    adverse_event       TEXT NOT NULL,
    meddra_pt_code      TEXT,
    meddra_soc          TEXT,
    seriousness         TEXT CHECK(seriousness IN ('serious','non-serious','unknown')),
    outcome             TEXT CHECK(outcome IN ('death','life-threatening','hospitalization','disability','congenital-anomaly','other','recovered','unknown')),
    reporter_type       TEXT CHECK(reporter_type IN ('physician','pharmacist','consumer','other-hcp','lawyer','unknown')),
    age_group           TEXT,
    sex                 TEXT CHECK(sex IN ('male','female','unknown')),
    reporting_country   TEXT,
    signal_score        REAL,
    signal_threshold    REAL DEFAULT 2.0,
    is_signal           INTEGER GENERATED ALWAYS AS (CASE WHEN signal_score >= signal_threshold THEN 1 ELSE 0 END) STORED,
    source              TEXT CHECK(source IN ('FAERS','VigiAccess','EudraVigilance','VAERS','other')),
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_safety_drug    ON safety(drug_id);
CREATE INDEX IF NOT EXISTS idx_safety_event   ON safety(adverse_event);
CREATE INDEX IF NOT EXISTS idx_safety_signal  ON safety(is_signal);
CREATE INDEX IF NOT EXISTS idx_safety_meddra  ON safety(meddra_pt_code);


-- =============================================================================
-- MODULE 8: RECALL DB
-- =============================================================================

CREATE TABLE IF NOT EXISTS recalls (
    recall_id           INTEGER PRIMARY KEY AUTOINCREMENT,
    drug_id             INTEGER REFERENCES medicine_master(drug_id) ON DELETE SET NULL,
    fda_recall_number   TEXT UNIQUE,
    ndc_code            TEXT,
    brand_name          TEXT NOT NULL,
    recalling_firm      TEXT NOT NULL,
    reason_for_recall   TEXT NOT NULL,
    recall_class        TEXT NOT NULL CHECK(recall_class IN ('Class I','Class II','Class III')),
    action_type         TEXT CHECK(action_type IN ('recall','withdrawal','alert','shortage')),
    recall_initiation   TEXT,
    recall_termination  TEXT,
    distribution_scope  TEXT,
    quantity_recalled   TEXT,
    root_cause          TEXT,
    voluntary           INTEGER DEFAULT 1 CHECK(voluntary IN (0,1)),
    status              TEXT DEFAULT 'ongoing' CHECK(status IN ('ongoing','terminated','archived')),
    press_release_url   TEXT,
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_recall_drug    ON recalls(drug_id);
CREATE INDEX IF NOT EXISTS idx_recall_class   ON recalls(recall_class);
CREATE INDEX IF NOT EXISTS idx_recall_status  ON recalls(status);
CREATE INDEX IF NOT EXISTS idx_recall_date    ON recalls(recall_initiation);


-- =============================================================================
-- MODULE 9: PRICING DB
-- =============================================================================

CREATE TABLE IF NOT EXISTS pricing (
    price_id            INTEGER PRIMARY KEY AUTOINCREMENT,
    drug_id             INTEGER NOT NULL REFERENCES medicine_master(drug_id) ON DELETE CASCADE,
    brand_name          TEXT,
    ndc_code            TEXT,
    unit_price_usd      REAL,
    package_size        TEXT,
    package_price_usd   REAL,
    wac_price_usd       REAL,
    nadac_price_usd     REAL,
    awp_price_usd       REAL,
    medicaid_ffs_price  REAL,
    price_type          TEXT CHECK(price_type IN ('retail','mail-order','340B','WAC','NADAC','AWP','NPPA')),
    currency            TEXT NOT NULL DEFAULT 'USD',
    country_code        TEXT NOT NULL DEFAULT 'US',
    effective_date      TEXT NOT NULL,
    expiry_date         TEXT,
    pharmacy_chain      TEXT,
    is_shortage         INTEGER DEFAULT 0 CHECK(is_shortage IN (0,1)),
    source              TEXT NOT NULL,
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_pricing_drug    ON pricing(drug_id);
CREATE INDEX IF NOT EXISTS idx_pricing_country ON pricing(country_code);
CREATE INDEX IF NOT EXISTS idx_pricing_date    ON pricing(effective_date);
CREATE INDEX IF NOT EXISTS idx_pricing_drug_date ON pricing(drug_id, effective_date DESC);


-- =============================================================================
-- MODULE 10: PHARMA STANDARDS DB
-- =============================================================================

CREATE TABLE IF NOT EXISTS pharma_standards (
    standard_id         INTEGER PRIMARY KEY AUTOINCREMENT,
    drug_id             INTEGER REFERENCES medicine_master(drug_id) ON DELETE SET NULL,
    standard_type       TEXT NOT NULL CHECK(standard_type IN ('ATC','DDD','ICH','USP','EP','JP','IP','BP','WHO-EML')),
    code                TEXT,
    level_name          TEXT,
    ddd_value           REAL,
    ddd_unit            TEXT,
    ddd_route           TEXT,
    guideline_ref       TEXT,
    description         TEXT,
    effective_date      TEXT,
    version             TEXT,
    source_url          TEXT,
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_standards_drug  ON pharma_standards(drug_id);
CREATE INDEX IF NOT EXISTS idx_standards_type  ON pharma_standards(standard_type);
CREATE INDEX IF NOT EXISTS idx_standards_atc   ON pharma_standards(code);


-- =============================================================================
-- MODULE 11: PACKAGING DB
-- =============================================================================

CREATE TABLE IF NOT EXISTS packaging (
    packaging_id        INTEGER PRIMARY KEY AUTOINCREMENT,
    drug_id             INTEGER NOT NULL REFERENCES medicine_master(drug_id) ON DELETE CASCADE,
    ndc_code            TEXT NOT NULL,
    package_ndc         TEXT UNIQUE,
    barcode_gtin        TEXT UNIQUE,
    package_type        TEXT NOT NULL,
    package_quantity    INTEGER NOT NULL,
    package_unit        TEXT NOT NULL,
    container_material  TEXT,
    closure_type        TEXT,
    storage_condition   TEXT,
    shelf_life_months   INTEGER,
    serialization_code  TEXT,
    imprint_code        TEXT,
    color               TEXT,
    shape               TEXT,
    scored              INTEGER DEFAULT 0 CHECK(scored IN (0,1)),
    labeler_name        TEXT NOT NULL,
    labeler_duns        TEXT,
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_packaging_drug   ON packaging(drug_id);
CREATE INDEX IF NOT EXISTS idx_packaging_ndc    ON packaging(ndc_code);
CREATE INDEX IF NOT EXISTS idx_packaging_gtin   ON packaging(barcode_gtin);
CREATE INDEX IF NOT EXISTS idx_packaging_imprint ON packaging(imprint_code);


-- =============================================================================
-- MODULE 12: PRODUCT SCANNER DB
-- =============================================================================

CREATE TABLE IF NOT EXISTS product_scanner (
    scan_id             INTEGER PRIMARY KEY AUTOINCREMENT,
    packaging_id        INTEGER REFERENCES packaging(packaging_id) ON DELETE SET NULL,
    drug_id             INTEGER REFERENCES medicine_master(drug_id) ON DELETE SET NULL,
    scan_timestamp      TEXT NOT NULL DEFAULT (datetime('now')),
    scan_method         TEXT NOT NULL CHECK(scan_method IN ('barcode','QR','2D','imprint','OCR','NFC')),
    raw_scan_data       TEXT NOT NULL,
    gtin_scanned        TEXT,
    lot_number          TEXT,
    expiry_date_scanned TEXT,
    serial_number       TEXT,
    verification_status TEXT DEFAULT 'pending' CHECK(verification_status IN ('verified','failed','pending','counterfeit-alert')),
    match_confidence    REAL CHECK(match_confidence BETWEEN 0.0 AND 1.0),
    device_id           TEXT,
    location_code       TEXT,
    alert_raised        INTEGER DEFAULT 0 CHECK(alert_raised IN (0,1)),
    notes               TEXT,
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_scanner_drug     ON product_scanner(drug_id);
CREATE INDEX IF NOT EXISTS idx_scanner_gtin     ON product_scanner(gtin_scanned);
CREATE INDEX IF NOT EXISTS idx_scanner_status   ON product_scanner(verification_status);
CREATE INDEX IF NOT EXISTS idx_scanner_ts       ON product_scanner(scan_timestamp);
CREATE INDEX IF NOT EXISTS idx_scanner_drug_ts  ON product_scanner(drug_id, scan_timestamp DESC);


-- =============================================================================
-- MODULE 13: PRESCRIPTION DB
-- =============================================================================

CREATE TABLE IF NOT EXISTS patients (
    patient_id          INTEGER PRIMARY KEY AUTOINCREMENT,
    external_mrn        TEXT UNIQUE,
    age_years           INTEGER,
    sex                 TEXT CHECK(sex IN ('male','female','intersex','unknown')),
    weight_kg           REAL,
    height_cm           REAL,
    bmi                 REAL GENERATED ALWAYS AS (ROUND(weight_kg / ((height_cm/100) * (height_cm/100)), 1)) STORED,
    renal_gfr           REAL,
    hepatic_score       TEXT CHECK(hepatic_score IN ('A','B','C','normal','unknown')),
    allergies           TEXT,
    genetic_flags       TEXT,
    pregnancy_status    TEXT CHECK(pregnancy_status IN ('not-pregnant','pregnant','postpartum','unknown')),
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE TABLE IF NOT EXISTS prescriptions (
    rx_id               INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id          INTEGER NOT NULL REFERENCES patients(patient_id) ON DELETE CASCADE,
    drug_id             INTEGER NOT NULL REFERENCES medicine_master(drug_id) ON DELETE RESTRICT,
    prescriber_npi      TEXT NOT NULL,
    prescriber_dea      TEXT,
    rx_number           TEXT UNIQUE NOT NULL,
    rx_date             TEXT NOT NULL,
    dispense_date       TEXT,
    days_supply         INTEGER NOT NULL,
    quantity_dispensed  REAL NOT NULL,
    refills_authorized  INTEGER DEFAULT 0,
    refills_remaining   INTEGER DEFAULT 0,
    sig_instructions    TEXT NOT NULL,
    diagnosis_icd10     TEXT,
    formulary_status    TEXT CHECK(formulary_status IN ('preferred','non-preferred','PA-required','excluded')),
    prior_auth_number   TEXT,
    daw_code            INTEGER DEFAULT 0 CHECK(daw_code BETWEEN 0 AND 9),
    ndc_dispensed       TEXT,
    copay_usd           REAL,
    insurance_paid_usd  REAL,
    status              TEXT DEFAULT 'active' CHECK(status IN ('active','filled','cancelled','expired','on-hold')),
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_rx_patient  ON prescriptions(patient_id);
CREATE INDEX IF NOT EXISTS idx_rx_drug     ON prescriptions(drug_id);
CREATE INDEX IF NOT EXISTS idx_rx_date     ON prescriptions(rx_date);
CREATE INDEX IF NOT EXISTS idx_rx_npi      ON prescriptions(prescriber_npi);
CREATE INDEX IF NOT EXISTS idx_rx_icd10    ON prescriptions(diagnosis_icd10);
CREATE INDEX IF NOT EXISTS idx_rx_patient_date ON prescriptions(patient_id, rx_date DESC);


-- =============================================================================
-- MODULE 14: HISTORY DB
-- =============================================================================

CREATE TABLE IF NOT EXISTS medication_history (
    history_id          INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id          INTEGER NOT NULL REFERENCES patients(patient_id) ON DELETE CASCADE,
    rx_id               INTEGER REFERENCES prescriptions(rx_id) ON DELETE SET NULL,
    drug_id             INTEGER NOT NULL REFERENCES medicine_master(drug_id) ON DELETE RESTRICT,
    event_type          TEXT NOT NULL CHECK(event_type IN ('prescribed','dispensed','administered','discontinued','refilled','recalled','adverse-event','allergy-noted')),
    event_date          TEXT NOT NULL,
    dose_given          TEXT,
    administered_by     TEXT,
    facility_npi        TEXT,
    indication          TEXT,
    outcome             TEXT,
    notes               TEXT,
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_history_patient ON medication_history(patient_id);
CREATE INDEX IF NOT EXISTS idx_history_drug    ON medication_history(drug_id);
CREATE INDEX IF NOT EXISTS idx_history_event   ON medication_history(event_type);
CREATE INDEX IF NOT EXISTS idx_history_date    ON medication_history(event_date);
CREATE INDEX IF NOT EXISTS idx_history_patient_date ON medication_history(patient_id, event_date DESC);


-- =============================================================================
-- MODULE 15: RISK ENGINE DB
-- =============================================================================

CREATE TABLE IF NOT EXISTS risk_scores (
    risk_id             INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id          INTEGER NOT NULL REFERENCES patients(patient_id) ON DELETE CASCADE,
    drug_id             INTEGER REFERENCES medicine_master(drug_id) ON DELETE CASCADE,
    interaction_id      INTEGER REFERENCES interactions(interaction_id) ON DELETE SET NULL,
    risk_type           TEXT NOT NULL CHECK(risk_type IN ('drug-interaction','allergy','renal-dosing','hepatic-dosing','beers-criteria','polypharmacy','anticholinergic','duplicate-therapy','pregnancy','pediatric','geriatric','contraindication')),
    risk_score          REAL NOT NULL CHECK(risk_score BETWEEN 0 AND 100),
    risk_level          TEXT NOT NULL GENERATED ALWAYS AS (CASE WHEN risk_score >= 80 THEN 'critical' WHEN risk_score >= 60 THEN 'high' WHEN risk_score >= 40 THEN 'moderate' WHEN risk_score >= 20 THEN 'low' ELSE 'minimal' END) STORED,
    trigger_reason      TEXT NOT NULL,
    recommendation      TEXT,
    override_allowed    INTEGER DEFAULT 1 CHECK(override_allowed IN (0,1)),
    override_by         TEXT,
    override_reason     TEXT,
    override_date       TEXT,
    rems_required       INTEGER DEFAULT 0 CHECK(rems_required IN (0,1)),
    rems_program_id     TEXT,
    assessed_at         TEXT NOT NULL DEFAULT (datetime('now')),
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_risk_patient  ON risk_scores(patient_id);
CREATE INDEX IF NOT EXISTS idx_risk_drug     ON risk_scores(drug_id);
CREATE INDEX IF NOT EXISTS idx_risk_level    ON risk_scores(risk_level);
CREATE INDEX IF NOT EXISTS idx_risk_type     ON risk_scores(risk_type);


-- =============================================================================
-- MODULE 16: MONITORING DB
-- =============================================================================

CREATE TABLE IF NOT EXISTS monitoring (
    monitor_id          INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id          INTEGER NOT NULL REFERENCES patients(patient_id) ON DELETE CASCADE,
    drug_id             INTEGER NOT NULL REFERENCES medicine_master(drug_id) ON DELETE CASCADE,
    loinc_code          TEXT,
    parameter_name      TEXT NOT NULL,
    value               REAL,
    unit                TEXT,
    reference_low       REAL,
    reference_high      REAL,
    therapeutic_low     REAL,
    therapeutic_high    REAL,
    status              TEXT GENERATED ALWAYS AS (CASE WHEN value IS NULL THEN 'pending' WHEN value < reference_low OR value > reference_high THEN 'abnormal' WHEN therapeutic_low IS NOT NULL AND value < therapeutic_low THEN 'subtherapeutic' WHEN therapeutic_high IS NOT NULL AND value > therapeutic_high THEN 'supratherapeutic' ELSE 'normal' END) STORED,
    sample_date         TEXT NOT NULL,
    result_date         TEXT,
    ordering_npi        TEXT,
    lab_facility_id     TEXT,
    fhir_observation_id TEXT UNIQUE,
    alert_sent          INTEGER DEFAULT 0 CHECK(alert_sent IN (0,1)),
    notes               TEXT,
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_monitor_patient   ON monitoring(patient_id);
CREATE INDEX IF NOT EXISTS idx_monitor_drug      ON monitoring(drug_id);
CREATE INDEX IF NOT EXISTS idx_monitor_status    ON monitoring(status);
CREATE INDEX IF NOT EXISTS idx_monitor_loinc     ON monitoring(loinc_code);
CREATE INDEX IF NOT EXISTS idx_monitor_date      ON monitoring(sample_date);


-- =============================================================================
-- MODULE 17: DISEASE MAPPING DB
-- =============================================================================

CREATE TABLE IF NOT EXISTS disease_mapping (
    mapping_id          INTEGER PRIMARY KEY AUTOINCREMENT,
    drug_id             INTEGER NOT NULL REFERENCES medicine_master(drug_id) ON DELETE CASCADE,
    icd10_code          TEXT,
    ndc_code            TEXT NOT NULL,
    snomed_code         TEXT,
    mesh_descriptor     TEXT,
    indication_type     TEXT NOT NULL CHECK(indication_type IN ('approved','off-label','investigational','contraindicated')),
    evidence_level      TEXT CHECK(evidence_level IN ('FDA-approved','Phase3','Phase2','Phase1','observational','case-report','expert')),
    guideline_source    TEXT,
    first_line          INTEGER DEFAULT 0 CHECK(first_line IN (0,1)),
    pediatric_use       INTEGER DEFAULT 0 CHECK(pediatric_use IN (0,1)),
    orphan_designation  INTEGER DEFAULT 0 CHECK(orphan_designation IN (0,1)),
    nct_numbers         TEXT,
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_disease_drug    ON disease_mapping(drug_id);
CREATE INDEX IF NOT EXISTS idx_disease_icd10   ON disease_mapping(icd10_code);
CREATE INDEX IF NOT EXISTS idx_disease_snomed  ON disease_mapping(snomed_code);
CREATE INDEX IF NOT EXISTS idx_disease_type    ON disease_mapping(indication_type);


-- =============================================================================
-- MODULE 18: FOOD INTERACTION DB
-- =============================================================================

CREATE TABLE IF NOT EXISTS food_interactions (
    food_int_id         INTEGER PRIMARY KEY AUTOINCREMENT,
    drug_id             INTEGER NOT NULL REFERENCES medicine_master(drug_id) ON DELETE CASCADE,
    food_item           TEXT NOT NULL,
    interaction_type    TEXT NOT NULL CHECK(interaction_type IN ('food','beverage','herb','supplement','nutrient','alcohol')),
    mechanism           TEXT,
    effect              TEXT NOT NULL,
    severity            TEXT NOT NULL CHECK(severity IN ('major','moderate','minor','informational')),
    management          TEXT NOT NULL,
    timing_note         TEXT,
    fdc_id              TEXT,
    evidence_quality    TEXT CHECK(evidence_quality IN ('high','moderate','low','anecdotal')),
    source_reference    TEXT,
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_food_int_drug     ON food_interactions(drug_id);
CREATE INDEX IF NOT EXISTS idx_food_int_item     ON food_interactions(food_item);
CREATE INDEX IF NOT EXISTS idx_food_int_severity ON food_interactions(severity);


-- =============================================================================
-- MODULE 19: HABIT RISK DB
-- =============================================================================

CREATE TABLE IF NOT EXISTS habit_risks (
    habit_id            INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id          INTEGER NOT NULL REFERENCES patients(patient_id) ON DELETE CASCADE,
    drug_id             INTEGER REFERENCES medicine_master(drug_id) ON DELETE SET NULL,
    habit_type          TEXT NOT NULL CHECK(habit_type IN ('smoking','alcohol','cannabis','caffeine','opioid-use','high-fat-diet','grapefruit-consumption','sun-exposure','high-sodium','vigorous-exercise','night-shift','fasting')),
    severity_level      TEXT NOT NULL CHECK(severity_level IN ('none','mild','moderate','heavy','dependent')),
    frequency           TEXT,
    pack_years          REAL,
    drinks_per_week     REAL,
    pk_impact           TEXT,
    pd_impact           TEXT,
    risk_adjustment     TEXT,
    counseling_flag     INTEGER DEFAULT 0 CHECK(counseling_flag IN (0,1)),
    assessed_date       TEXT NOT NULL,
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_habit_patient ON habit_risks(patient_id);
CREATE INDEX IF NOT EXISTS idx_habit_drug    ON habit_risks(drug_id);
CREATE INDEX IF NOT EXISTS idx_habit_type    ON habit_risks(habit_type);


-- =============================================================================
-- CROSS-REFERENCE & UTILITY TABLES
-- =============================================================================

CREATE TABLE IF NOT EXISTS pharmacogenomics (
    pgx_id              INTEGER PRIMARY KEY AUTOINCREMENT,
    patient_id          INTEGER NOT NULL REFERENCES patients(patient_id) ON DELETE CASCADE,
    drug_id             INTEGER NOT NULL REFERENCES medicine_master(drug_id) ON DELETE CASCADE,
    gene_symbol         TEXT NOT NULL,
    variant_rsid        TEXT,
    diplotype           TEXT,
    phenotype           TEXT CHECK(phenotype IN ('ultrarapid-metabolizer','normal-metabolizer','intermediate-metabolizer','poor-metabolizer','indeterminate')),
    cpic_recommendation TEXT,
    clinical_impact     TEXT,
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX IF NOT EXISTS idx_pgx_patient ON pharmacogenomics(patient_id);
CREATE INDEX IF NOT EXISTS idx_pgx_drug    ON pharmacogenomics(drug_id);
CREATE INDEX IF NOT EXISTS idx_pgx_gene    ON pharmacogenomics(gene_symbol);


CREATE TABLE IF NOT EXISTS audit_log (
    log_id              INTEGER PRIMARY KEY AUTOINCREMENT,
    table_name          TEXT NOT NULL,
    record_id           INTEGER NOT NULL,
    action              TEXT NOT NULL CHECK(action IN ('INSERT','UPDATE','DELETE')),
    changed_by          TEXT,
    changed_at          TEXT NOT NULL DEFAULT (datetime('now')),
    old_values          TEXT,
    new_values          TEXT,
    ip_address          TEXT,
    session_id          TEXT
);

CREATE INDEX IF NOT EXISTS idx_audit_table  ON audit_log(table_name);
CREATE INDEX IF NOT EXISTS idx_audit_time   ON audit_log(changed_at);
CREATE INDEX IF NOT EXISTS idx_audit_action ON audit_log(action);
