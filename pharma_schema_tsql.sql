-- PharmaIntel Comprehensive Pharmaceutical Database Schema (T-SQL)
-- Target: SQL Server 2019+
-- Notes:
-- - Aligns with pharma_schema.sql (SQLite) modules 1-19.
-- - Uses IDENTITY(1,1) for primary keys, DATETIME2 with SYSUTCDATETIME() defaults.
-- - CHECK constraints mirror SQLite enums; BIT used for boolean flags.
-- - Computed columns map SQLite GENERATED ALWAYS AS semantics.
-- - Does not create sample data.

SET XACT_ABORT ON;
GO

/* Drop existing objects (idempotent). Adjust if you need to preserve data. */
IF OBJECT_ID('dbo.audit_log','U') IS NOT NULL DROP TABLE dbo.audit_log;
IF OBJECT_ID('dbo.pharmacogenomics','U') IS NOT NULL DROP TABLE dbo.pharmacogenomics;
IF OBJECT_ID('dbo.habit_risks','U') IS NOT NULL DROP TABLE dbo.habit_risks;
IF OBJECT_ID('dbo.food_interactions','U') IS NOT NULL DROP TABLE dbo.food_interactions;
IF OBJECT_ID('dbo.disease_mapping','U') IS NOT NULL DROP TABLE dbo.disease_mapping;
IF OBJECT_ID('dbo.monitoring','U') IS NOT NULL DROP TABLE dbo.monitoring;
IF OBJECT_ID('dbo.risk_scores','U') IS NOT NULL DROP TABLE dbo.risk_scores;
IF OBJECT_ID('dbo.medication_history','U') IS NOT NULL DROP TABLE dbo.medication_history;
IF OBJECT_ID('dbo.prescriptions','U') IS NOT NULL DROP TABLE dbo.prescriptions;
IF OBJECT_ID('dbo.patients','U') IS NOT NULL DROP TABLE dbo.patients;
IF OBJECT_ID('dbo.product_scanner','U') IS NOT NULL DROP TABLE dbo.product_scanner;
IF OBJECT_ID('dbo.packaging','U') IS NOT NULL DROP TABLE dbo.packaging;
IF OBJECT_ID('dbo.pharma_standards','U') IS NOT NULL DROP TABLE dbo.pharma_standards;
IF OBJECT_ID('dbo.pricing','U') IS NOT NULL DROP TABLE dbo.pricing;
IF OBJECT_ID('dbo.recalls','U') IS NOT NULL DROP TABLE dbo.recalls;
IF OBJECT_ID('dbo.safety','U') IS NOT NULL DROP TABLE dbo.safety;
IF OBJECT_ID('dbo.pharmacokinetics','U') IS NOT NULL DROP TABLE dbo.pharmacokinetics;
IF OBJECT_ID('dbo.interactions','U') IS NOT NULL DROP TABLE dbo.interactions;
IF OBJECT_ID('dbo.dosage','U') IS NOT NULL DROP TABLE dbo.dosage;
IF OBJECT_ID('dbo.brand_generic_map','U') IS NOT NULL DROP TABLE dbo.brand_generic_map;
IF OBJECT_ID('dbo.drug_info','U') IS NOT NULL DROP TABLE dbo.drug_info;
IF OBJECT_ID('dbo.medicine_master','U') IS NOT NULL DROP TABLE dbo.medicine_master;
GO

-- MODULE 1: MEDICINE MASTER
CREATE TABLE dbo.medicine_master (
    drug_id         INT IDENTITY(1,1) PRIMARY KEY,
    rxcui           NVARCHAR(50) NOT NULL UNIQUE,
    ndc_code        NVARCHAR(50) UNIQUE,
    drugbank_id     NVARCHAR(50) UNIQUE,
    inn_name        NVARCHAR(255) NOT NULL,
    usan_name       NVARCHAR(255) NULL,
    cas_number      NVARCHAR(64) UNIQUE NULL,
    drug_class      NVARCHAR(120) NOT NULL,
    atc_code        NVARCHAR(20) NULL,
    dea_schedule    NVARCHAR(5) NULL CONSTRAINT CK_medicine_dea CHECK (dea_schedule IN ('I','II','III','IV','V','N')),
    is_otc          BIT NOT NULL CONSTRAINT DF_medicine_is_otc DEFAULT 0,
    is_biologic     BIT NOT NULL CONSTRAINT DF_medicine_is_bio DEFAULT 0,
    route_of_admin  NVARCHAR(120) NULL,
    dosage_form     NVARCHAR(120) NULL,
    strength        NVARCHAR(120) NULL,
    created_at      DATETIME2 NOT NULL CONSTRAINT DF_medicine_created DEFAULT (SYSUTCDATETIME()),
    updated_at      DATETIME2 NOT NULL CONSTRAINT DF_medicine_updated DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_medicine_atc      ON dbo.medicine_master(atc_code);
CREATE INDEX idx_medicine_class    ON dbo.medicine_master(drug_class);
CREATE INDEX idx_medicine_inn      ON dbo.medicine_master(inn_name);
GO

-- MODULE 2: DRUG INFO
CREATE TABLE dbo.drug_info (
    info_id             INT IDENTITY(1,1) PRIMARY KEY,
    drug_id             INT NOT NULL CONSTRAINT FK_druginfo_drug REFERENCES dbo.medicine_master(drug_id) ON DELETE CASCADE,
    mechanism_of_action NVARCHAR(MAX) NULL,
    pharmacodynamics    NVARCHAR(MAX) NULL,
    indications         NVARCHAR(MAX) NOT NULL,
    contraindications   NVARCHAR(MAX) NULL,
    warnings            NVARCHAR(MAX) NULL,
    adverse_reactions   NVARCHAR(MAX) NULL,
    drug_class_detail   NVARCHAR(255) NULL,
    protein_binding_pct DECIMAL(5,2) NULL CONSTRAINT CK_druginfo_protein CHECK (protein_binding_pct BETWEEN 0 AND 100),
    molecular_formula   NVARCHAR(255) NULL,
    molecular_weight    DECIMAL(18,6) NULL,
    spl_set_id          NVARCHAR(120) UNIQUE NULL,
    last_label_update   NVARCHAR(40) NULL,
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_druginfo_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_drug_info_drug ON dbo.drug_info(drug_id);
GO

-- MODULE 3: BRAND/GENERIC MAP
CREATE TABLE dbo.brand_generic_map (
    mapping_id          INT IDENTITY(1,1) PRIMARY KEY,
    drug_id             INT NOT NULL CONSTRAINT FK_brand_drug REFERENCES dbo.medicine_master(drug_id) ON DELETE CASCADE,
    brand_name          NVARCHAR(255) NOT NULL,
    manufacturer        NVARCHAR(255) NOT NULL,
    nda_anda_number     NVARCHAR(60) NULL,
    approval_type       NVARCHAR(20) NULL CONSTRAINT CK_brand_approval CHECK (approval_type IN ('NDA','ANDA','BLA','505b2','OTC')),
    te_code             NVARCHAR(10) NULL,
    is_reference_listed BIT NOT NULL CONSTRAINT DF_brand_ref DEFAULT 0,
    is_biosimilar       BIT NOT NULL CONSTRAINT DF_brand_bio DEFAULT 0,
    approval_date       NVARCHAR(40) NULL,
    patent_expiry_date  NVARCHAR(40) NULL,
    exclusivity_expiry  NVARCHAR(40) NULL,
    country_code        NVARCHAR(4) NOT NULL CONSTRAINT DF_brand_country DEFAULT 'US',
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_brand_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_brand_drug    ON dbo.brand_generic_map(drug_id);
CREATE INDEX idx_brand_name    ON dbo.brand_generic_map(brand_name);
CREATE INDEX idx_te_code       ON dbo.brand_generic_map(te_code);
GO

-- MODULE 4: DOSAGE
CREATE TABLE dbo.dosage (
    dosage_id           INT IDENTITY(1,1) PRIMARY KEY,
    drug_id             INT NOT NULL CONSTRAINT FK_dosage_drug REFERENCES dbo.medicine_master(drug_id) ON DELETE CASCADE,
    indication          NVARCHAR(255) NOT NULL,
    population          NVARCHAR(80) NOT NULL CONSTRAINT DF_dosage_population DEFAULT 'adult',
    dose_amount         DECIMAL(18,6) NOT NULL,
    dose_unit           NVARCHAR(40) NOT NULL,
    frequency           NVARCHAR(120) NOT NULL,
    route               NVARCHAR(80) NOT NULL,
    min_dose            DECIMAL(18,6) NULL,
    max_dose            DECIMAL(18,6) NULL,
    max_daily_dose      DECIMAL(18,6) NULL,
    renal_adjustment    NVARCHAR(MAX) NULL,
    hepatic_adjustment  NVARCHAR(MAX) NULL,
    weight_based        BIT NOT NULL CONSTRAINT DF_dosage_weight DEFAULT 0,
    duration_days       INT NULL,
    notes               NVARCHAR(MAX) NULL,
    evidence_level      NVARCHAR(20) NULL CONSTRAINT CK_dosage_evidence CHECK (evidence_level IN ('A','B','C','D','Expert')),
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_dosage_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_dosage_drug       ON dbo.dosage(drug_id);
CREATE INDEX idx_dosage_population ON dbo.dosage(population);
CREATE INDEX idx_dosage_indication ON dbo.dosage(indication);
GO

-- MODULE 5: INTERACTIONS
CREATE TABLE dbo.interactions (
    interaction_id      INT IDENTITY(1,1) PRIMARY KEY,
    drug_id_a           INT NOT NULL CONSTRAINT FK_interact_a REFERENCES dbo.medicine_master(drug_id) ON DELETE CASCADE,
    drug_id_b           INT NULL CONSTRAINT FK_interact_b REFERENCES dbo.medicine_master(drug_id) ON DELETE SET NULL,
    interaction_type    NVARCHAR(30) NOT NULL CONSTRAINT CK_interact_type CHECK (interaction_type IN ('drug-drug','drug-food','drug-disease','drug-lab','drug-supplement')),
    severity            NVARCHAR(20) NOT NULL CONSTRAINT CK_interact_sev CHECK (severity IN ('contraindicated','major','moderate','minor','unknown')),
    mechanism           NVARCHAR(MAX) NULL,
    effect_description  NVARCHAR(MAX) NOT NULL,
    management          NVARCHAR(MAX) NULL,
    onset               NVARCHAR(20) NULL CONSTRAINT CK_interact_onset CHECK (onset IN ('rapid','delayed','unknown')),
    documentation       NVARCHAR(20) NULL CONSTRAINT CK_interact_doc CHECK (documentation IN ('excellent','good','fair','poor','unknown')),
    cpic_level          NVARCHAR(50) NULL,
    qt_prolongation     BIT NOT NULL CONSTRAINT DF_interact_qt DEFAULT 0,
    source_reference    NVARCHAR(255) NULL,
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_interact_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_interaction_a    ON dbo.interactions(drug_id_a);
CREATE INDEX idx_interaction_b    ON dbo.interactions(drug_id_b);
CREATE INDEX idx_interaction_sev  ON dbo.interactions(severity);
CREATE INDEX idx_interaction_type ON dbo.interactions(interaction_type);
GO

-- MODULE 6: PHARMACOKINETICS
CREATE TABLE dbo.pharmacokinetics (
    pk_id               INT IDENTITY(1,1) PRIMARY KEY,
    drug_id             INT NOT NULL CONSTRAINT FK_pk_drug REFERENCES dbo.medicine_master(drug_id) ON DELETE CASCADE,
    bioavailability_pct DECIMAL(6,2) NULL CONSTRAINT CK_pk_bio CHECK (bioavailability_pct BETWEEN 0 AND 100),
    tmax_hr             DECIMAL(18,6) NULL,
    cmax_ng_ml          DECIMAL(18,6) NULL,
    half_life_hr        DECIMAL(18,6) NULL,
    vd_l_kg             DECIMAL(18,6) NULL,
    clearance_l_hr      DECIMAL(18,6) NULL,
    auc_ng_hr_ml        DECIMAL(18,6) NULL,
    protein_binding_pct DECIMAL(6,2) NULL CONSTRAINT CK_pk_protein CHECK (protein_binding_pct BETWEEN 0 AND 100),
    metabolism_pathway  NVARCHAR(255) NULL,
    cyp_substrate       NVARCHAR(120) NULL,
    cyp_inhibitor       NVARCHAR(120) NULL,
    cyp_inducer         NVARCHAR(120) NULL,
    transporter         NVARCHAR(120) NULL,
    elimination_route   NVARCHAR(255) NULL,
    renal_excretion_pct DECIMAL(6,2) NULL CONSTRAINT CK_pk_renal CHECK (renal_excretion_pct BETWEEN 0 AND 100),
    food_effect         NVARCHAR(255) NULL,
    population          NVARCHAR(80) NOT NULL CONSTRAINT DF_pk_population DEFAULT 'adult',
    notes               NVARCHAR(MAX) NULL,
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_pk_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_pk_drug ON dbo.pharmacokinetics(drug_id);
CREATE INDEX idx_pk_cyp  ON dbo.pharmacokinetics(cyp_substrate);
GO

-- MODULE 7: SAFETY
CREATE TABLE dbo.safety (
    safety_id           INT IDENTITY(1,1) PRIMARY KEY,
    drug_id             INT NOT NULL CONSTRAINT FK_safety_drug REFERENCES dbo.medicine_master(drug_id) ON DELETE CASCADE,
    faers_report_id     NVARCHAR(80) NULL,
    event_date          NVARCHAR(40) NULL,
    adverse_event       NVARCHAR(255) NOT NULL,
    meddra_pt_code      NVARCHAR(50) NULL,
    meddra_soc          NVARCHAR(120) NULL,
    seriousness         NVARCHAR(20) NULL CONSTRAINT CK_safety_serious CHECK (seriousness IN ('serious','non-serious','unknown')),
    outcome             NVARCHAR(40) NULL CONSTRAINT CK_safety_outcome CHECK (outcome IN ('death','life-threatening','hospitalization','disability','congenital-anomaly','other','recovered','unknown')),
    reporter_type       NVARCHAR(40) NULL CONSTRAINT CK_safety_reporter CHECK (reporter_type IN ('physician','pharmacist','consumer','other-hcp','lawyer','unknown')),
    age_group           NVARCHAR(40) NULL,
    sex                 NVARCHAR(20) NULL CONSTRAINT CK_safety_sex CHECK (sex IN ('male','female','unknown')),
    reporting_country   NVARCHAR(10) NULL,
    signal_score        DECIMAL(18,6) NULL,
    signal_threshold    DECIMAL(18,6) NOT NULL CONSTRAINT DF_safety_signal_threshold DEFAULT 2.0,
    is_signal           AS (CASE WHEN signal_score IS NOT NULL AND signal_threshold IS NOT NULL AND signal_score >= signal_threshold THEN 1 ELSE 0 END) PERSISTED,
    source              NVARCHAR(30) NULL CONSTRAINT CK_safety_source CHECK (source IN ('FAERS','VigiAccess','EudraVigilance','VAERS','other')),
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_safety_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_safety_drug    ON dbo.safety(drug_id);
CREATE INDEX idx_safety_event   ON dbo.safety(adverse_event);
CREATE INDEX idx_safety_signal  ON dbo.safety(is_signal);
CREATE INDEX idx_safety_meddra  ON dbo.safety(meddra_pt_code);
GO

-- MODULE 8: RECALLS
CREATE TABLE dbo.recalls (
    recall_id           INT IDENTITY(1,1) PRIMARY KEY,
    drug_id             INT NULL CONSTRAINT FK_recall_drug REFERENCES dbo.medicine_master(drug_id) ON DELETE SET NULL,
    fda_recall_number   NVARCHAR(120) UNIQUE NULL,
    ndc_code            NVARCHAR(50) NULL,
    brand_name          NVARCHAR(255) NOT NULL,
    recalling_firm      NVARCHAR(255) NOT NULL,
    reason_for_recall   NVARCHAR(MAX) NOT NULL,
    recall_class        NVARCHAR(20) NOT NULL CONSTRAINT CK_recall_class CHECK (recall_class IN ('Class I','Class II','Class III')),
    action_type         NVARCHAR(20) NULL CONSTRAINT CK_recall_action CHECK (action_type IN ('recall','withdrawal','alert','shortage')),
    recall_initiation   NVARCHAR(40) NULL,
    recall_termination  NVARCHAR(40) NULL,
    distribution_scope  NVARCHAR(255) NULL,
    quantity_recalled   NVARCHAR(255) NULL,
    root_cause          NVARCHAR(255) NULL,
    voluntary           BIT NOT NULL CONSTRAINT DF_recall_voluntary DEFAULT 1,
    status              NVARCHAR(20) NOT NULL CONSTRAINT DF_recall_status DEFAULT 'ongoing' CONSTRAINT CK_recall_status CHECK (status IN ('ongoing','terminated','archived')),
    press_release_url   NVARCHAR(400) NULL,
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_recall_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_recall_drug    ON dbo.recalls(drug_id);
CREATE INDEX idx_recall_class   ON dbo.recalls(recall_class);
CREATE INDEX idx_recall_status  ON dbo.recalls(status);
CREATE INDEX idx_recall_date    ON dbo.recalls(recall_initiation);
GO

-- MODULE 9: PRICING
CREATE TABLE dbo.pricing (
    price_id            INT IDENTITY(1,1) PRIMARY KEY,
    drug_id             INT NOT NULL CONSTRAINT FK_pricing_drug REFERENCES dbo.medicine_master(drug_id) ON DELETE CASCADE,
    brand_name          NVARCHAR(255) NULL,
    ndc_code            NVARCHAR(50) NULL,
    unit_price_usd      DECIMAL(18,4) NULL,
    package_size        NVARCHAR(120) NULL,
    package_price_usd   DECIMAL(18,4) NULL,
    wac_price_usd       DECIMAL(18,4) NULL,
    nadac_price_usd     DECIMAL(18,4) NULL,
    awp_price_usd       DECIMAL(18,4) NULL,
    medicaid_ffs_price  DECIMAL(18,4) NULL,
    price_type          NVARCHAR(30) NULL CONSTRAINT CK_pricing_type CHECK (price_type IN ('retail','mail-order','340B','WAC','NADAC','AWP','NPPA')),
    currency            NVARCHAR(8) NOT NULL CONSTRAINT DF_pricing_currency DEFAULT 'USD',
    country_code        NVARCHAR(4) NOT NULL CONSTRAINT DF_pricing_country DEFAULT 'US',
    effective_date      NVARCHAR(40) NOT NULL,
    expiry_date         NVARCHAR(40) NULL,
    pharmacy_chain      NVARCHAR(255) NULL,
    is_shortage         BIT NOT NULL CONSTRAINT DF_pricing_shortage DEFAULT 0,
    source              NVARCHAR(255) NOT NULL,
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_pricing_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_pricing_drug    ON dbo.pricing(drug_id);
CREATE INDEX idx_pricing_country ON dbo.pricing(country_code);
CREATE INDEX idx_pricing_date    ON dbo.pricing(effective_date);
GO

-- MODULE 10: PHARMA STANDARDS
CREATE TABLE dbo.pharma_standards (
    standard_id         INT IDENTITY(1,1) PRIMARY KEY,
    drug_id             INT NULL CONSTRAINT FK_standards_drug REFERENCES dbo.medicine_master(drug_id) ON DELETE SET NULL,
    standard_type       NVARCHAR(20) NOT NULL CONSTRAINT CK_standards_type CHECK (standard_type IN ('ATC','DDD','ICH','USP','EP','JP','IP','BP','WHO-EML')),
    code                NVARCHAR(80) NULL,
    level_name          NVARCHAR(120) NULL,
    ddd_value           DECIMAL(18,6) NULL,
    ddd_unit            NVARCHAR(60) NULL,
    ddd_route           NVARCHAR(60) NULL,
    guideline_ref       NVARCHAR(255) NULL,
    description         NVARCHAR(MAX) NULL,
    effective_date      NVARCHAR(40) NULL,
    version             NVARCHAR(40) NULL,
    source_url          NVARCHAR(400) NULL,
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_standards_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_standards_drug  ON dbo.pharma_standards(drug_id);
CREATE INDEX idx_standards_type  ON dbo.pharma_standards(standard_type);
CREATE INDEX idx_standards_atc   ON dbo.pharma_standards(code);
GO

-- MODULE 11: PACKAGING
CREATE TABLE dbo.packaging (
    packaging_id        INT IDENTITY(1,1) PRIMARY KEY,
    drug_id             INT NOT NULL CONSTRAINT FK_packaging_drug REFERENCES dbo.medicine_master(drug_id) ON DELETE CASCADE,
    ndc_code            NVARCHAR(50) NOT NULL,
    package_ndc         NVARCHAR(80) UNIQUE NULL,
    barcode_gtin        NVARCHAR(80) UNIQUE NULL,
    package_type        NVARCHAR(120) NOT NULL,
    package_quantity    INT NOT NULL,
    package_unit        NVARCHAR(40) NOT NULL,
    container_material  NVARCHAR(120) NULL,
    closure_type        NVARCHAR(120) NULL,
    storage_condition   NVARCHAR(120) NULL,
    shelf_life_months   INT NULL,
    serialization_code  NVARCHAR(120) NULL,
    imprint_code        NVARCHAR(120) NULL,
    color               NVARCHAR(120) NULL,
    shape               NVARCHAR(120) NULL,
    scored              BIT NOT NULL CONSTRAINT DF_packaging_scored DEFAULT 0,
    labeler_name        NVARCHAR(255) NOT NULL,
    labeler_duns        NVARCHAR(80) NULL,
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_packaging_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_packaging_drug    ON dbo.packaging(drug_id);
CREATE INDEX idx_packaging_ndc     ON dbo.packaging(ndc_code);
CREATE INDEX idx_packaging_gtin    ON dbo.packaging(barcode_gtin);
CREATE INDEX idx_packaging_imprint ON dbo.packaging(imprint_code);
GO

-- MODULE 12: PRODUCT SCANNER
CREATE TABLE dbo.product_scanner (
    scan_id             INT IDENTITY(1,1) PRIMARY KEY,
    packaging_id        INT NULL CONSTRAINT FK_scan_packaging REFERENCES dbo.packaging(packaging_id) ON DELETE SET NULL,
    drug_id             INT NULL CONSTRAINT FK_scan_drug REFERENCES dbo.medicine_master(drug_id) ON DELETE SET NULL,
    scan_timestamp      DATETIME2 NOT NULL CONSTRAINT DF_scan_ts DEFAULT (SYSUTCDATETIME()),
    scan_method         NVARCHAR(20) NOT NULL CONSTRAINT CK_scan_method CHECK (scan_method IN ('barcode','QR','2D','imprint','OCR','NFC')),
    raw_scan_data       NVARCHAR(MAX) NOT NULL,
    gtin_scanned        NVARCHAR(80) NULL,
    lot_number          NVARCHAR(80) NULL,
    expiry_date_scanned NVARCHAR(40) NULL,
    serial_number       NVARCHAR(80) NULL,
    verification_status NVARCHAR(30) NOT NULL CONSTRAINT DF_scan_status DEFAULT 'pending' CONSTRAINT CK_scan_status CHECK (verification_status IN ('verified','failed','pending','counterfeit-alert')),
    match_confidence    DECIMAL(6,3) NULL CONSTRAINT CK_scan_conf CHECK (match_confidence BETWEEN 0 AND 1),
    device_id           NVARCHAR(120) NULL,
    location_code       NVARCHAR(120) NULL,
    alert_raised        BIT NOT NULL CONSTRAINT DF_scan_alert DEFAULT 0,
    notes               NVARCHAR(MAX) NULL,
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_scan_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_scanner_drug   ON dbo.product_scanner(drug_id);
CREATE INDEX idx_scanner_gtin   ON dbo.product_scanner(gtin_scanned);
CREATE INDEX idx_scanner_status ON dbo.product_scanner(verification_status);
CREATE INDEX idx_scanner_ts     ON dbo.product_scanner(scan_timestamp);
GO

-- MODULE 13: PATIENTS & PRESCRIPTIONS
CREATE TABLE dbo.patients (
    patient_id          INT IDENTITY(1,1) PRIMARY KEY,
    external_mrn        NVARCHAR(120) UNIQUE NULL,
    age_years           INT NULL,
    sex                 NVARCHAR(20) NULL CONSTRAINT CK_patient_sex CHECK (sex IN ('male','female','intersex','unknown')),
    weight_kg           DECIMAL(18,6) NULL,
    height_cm           DECIMAL(18,6) NULL,
    bmi                 AS (CASE WHEN height_cm IS NOT NULL AND height_cm <> 0 THEN ROUND(weight_kg / POWER(height_cm/100.0, 2), 1) ELSE NULL END) PERSISTED,
    renal_gfr           DECIMAL(18,6) NULL,
    hepatic_score       NVARCHAR(20) NULL CONSTRAINT CK_patient_hep CHECK (hepatic_score IN ('A','B','C','normal','unknown')),
    allergies           NVARCHAR(MAX) NULL,
    genetic_flags       NVARCHAR(MAX) NULL,
    pregnancy_status    NVARCHAR(30) NULL CONSTRAINT CK_patient_preg CHECK (pregnancy_status IN ('not-pregnant','pregnant','postpartum','unknown')),
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_patient_created DEFAULT (SYSUTCDATETIME())
);

CREATE TABLE dbo.prescriptions (
    rx_id               INT IDENTITY(1,1) PRIMARY KEY,
    patient_id          INT NOT NULL CONSTRAINT FK_rx_patient REFERENCES dbo.patients(patient_id) ON DELETE CASCADE,
    drug_id             INT NOT NULL CONSTRAINT FK_rx_drug REFERENCES dbo.medicine_master(drug_id) ON DELETE NO ACTION,
    prescriber_npi      NVARCHAR(40) NOT NULL,
    prescriber_dea      NVARCHAR(40) NULL,
    rx_number           NVARCHAR(120) NOT NULL UNIQUE,
    rx_date             NVARCHAR(40) NOT NULL,
    dispense_date       NVARCHAR(40) NULL,
    days_supply         INT NOT NULL,
    quantity_dispensed  DECIMAL(18,6) NOT NULL,
    refills_authorized  INT NOT NULL CONSTRAINT DF_rx_refauth DEFAULT 0,
    refills_remaining   INT NOT NULL CONSTRAINT DF_rx_refremain DEFAULT 0,
    sig_instructions    NVARCHAR(MAX) NOT NULL,
    diagnosis_icd10     NVARCHAR(40) NULL,
    formulary_status    NVARCHAR(30) NULL CONSTRAINT CK_rx_formulary CHECK (formulary_status IN ('preferred','non-preferred','PA-required','excluded')),
    prior_auth_number   NVARCHAR(80) NULL,
    daw_code            INT NOT NULL CONSTRAINT DF_rx_daw DEFAULT 0 CONSTRAINT CK_rx_daw CHECK (daw_code BETWEEN 0 AND 9),
    ndc_dispensed       NVARCHAR(50) NULL,
    copay_usd           DECIMAL(18,4) NULL,
    insurance_paid_usd  DECIMAL(18,4) NULL,
    status              NVARCHAR(20) NOT NULL CONSTRAINT DF_rx_status DEFAULT 'active' CONSTRAINT CK_rx_status CHECK (status IN ('active','filled','cancelled','expired','on-hold')),
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_rx_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_rx_patient ON dbo.prescriptions(patient_id);
CREATE INDEX idx_rx_drug    ON dbo.prescriptions(drug_id);
CREATE INDEX idx_rx_date    ON dbo.prescriptions(rx_date);
CREATE INDEX idx_rx_npi     ON dbo.prescriptions(prescriber_npi);
CREATE INDEX idx_rx_icd10   ON dbo.prescriptions(diagnosis_icd10);
GO

-- MODULE 14: MEDICATION HISTORY
CREATE TABLE dbo.medication_history (
    history_id          INT IDENTITY(1,1) PRIMARY KEY,
    patient_id          INT NOT NULL CONSTRAINT FK_history_patient REFERENCES dbo.patients(patient_id) ON DELETE CASCADE,
    rx_id               INT NULL CONSTRAINT FK_history_rx REFERENCES dbo.prescriptions(rx_id) ON DELETE SET NULL,
    drug_id             INT NOT NULL CONSTRAINT FK_history_drug REFERENCES dbo.medicine_master(drug_id) ON DELETE NO ACTION,
    event_type          NVARCHAR(40) NOT NULL CONSTRAINT CK_history_event CHECK (event_type IN ('prescribed','dispensed','administered','discontinued','refilled','recalled','adverse-event','allergy-noted')),
    event_date          NVARCHAR(40) NOT NULL,
    dose_given          NVARCHAR(120) NULL,
    administered_by     NVARCHAR(120) NULL,
    facility_npi        NVARCHAR(40) NULL,
    indication          NVARCHAR(255) NULL,
    outcome             NVARCHAR(255) NULL,
    notes               NVARCHAR(MAX) NULL,
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_history_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_history_patient ON dbo.medication_history(patient_id);
CREATE INDEX idx_history_drug    ON dbo.medication_history(drug_id);
CREATE INDEX idx_history_event   ON dbo.medication_history(event_type);
CREATE INDEX idx_history_date    ON dbo.medication_history(event_date);
GO

-- MODULE 15: RISK SCORES
CREATE TABLE dbo.risk_scores (
    risk_id             INT IDENTITY(1,1) PRIMARY KEY,
    patient_id          INT NOT NULL CONSTRAINT FK_risk_patient REFERENCES dbo.patients(patient_id) ON DELETE CASCADE,
    drug_id             INT NULL CONSTRAINT FK_risk_drug REFERENCES dbo.medicine_master(drug_id) ON DELETE CASCADE,
    interaction_id      INT NULL CONSTRAINT FK_risk_interact REFERENCES dbo.interactions(interaction_id) ON DELETE SET NULL,
    risk_type           NVARCHAR(60) NOT NULL CONSTRAINT CK_risk_type CHECK (risk_type IN ('drug-interaction','allergy','renal-dosing','hepatic-dosing','beers-criteria','polypharmacy','anticholinergic','duplicate-therapy','pregnancy','pediatric','geriatric','contraindication')),
    risk_score          DECIMAL(18,6) NOT NULL CONSTRAINT CK_risk_score CHECK (risk_score BETWEEN 0 AND 100),
    risk_level          AS (CASE WHEN risk_score >= 80 THEN 'critical' WHEN risk_score >= 60 THEN 'high' WHEN risk_score >= 40 THEN 'moderate' WHEN risk_score >= 20 THEN 'low' ELSE 'minimal' END) PERSISTED,
    trigger_reason      NVARCHAR(MAX) NOT NULL,
    recommendation      NVARCHAR(MAX) NULL,
    override_allowed    BIT NOT NULL CONSTRAINT DF_risk_override DEFAULT 1,
    override_by         NVARCHAR(120) NULL,
    override_reason     NVARCHAR(MAX) NULL,
    override_date       NVARCHAR(40) NULL,
    rems_required       BIT NOT NULL CONSTRAINT DF_risk_rems DEFAULT 0,
    rems_program_id     NVARCHAR(80) NULL,
    assessed_at         DATETIME2 NOT NULL CONSTRAINT DF_risk_assessed DEFAULT (SYSUTCDATETIME()),
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_risk_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_risk_patient ON dbo.risk_scores(patient_id);
CREATE INDEX idx_risk_drug    ON dbo.risk_scores(drug_id);
CREATE INDEX idx_risk_level   ON dbo.risk_scores(risk_level);
CREATE INDEX idx_risk_type    ON dbo.risk_scores(risk_type);
GO

-- MODULE 16: MONITORING
CREATE TABLE dbo.monitoring (
    monitor_id          INT IDENTITY(1,1) PRIMARY KEY,
    patient_id          INT NOT NULL CONSTRAINT FK_monitor_patient REFERENCES dbo.patients(patient_id) ON DELETE CASCADE,
    drug_id             INT NOT NULL CONSTRAINT FK_monitor_drug REFERENCES dbo.medicine_master(drug_id) ON DELETE CASCADE,
    loinc_code          NVARCHAR(40) NULL,
    parameter_name      NVARCHAR(255) NOT NULL,
    value               DECIMAL(18,6) NULL,
    unit                NVARCHAR(40) NULL,
    reference_low       DECIMAL(18,6) NULL,
    reference_high      DECIMAL(18,6) NULL,
    therapeutic_low     DECIMAL(18,6) NULL,
    therapeutic_high    DECIMAL(18,6) NULL,
    status              AS (
        CASE
            WHEN value IS NULL THEN 'pending'
            WHEN reference_low IS NOT NULL AND value < reference_low OR reference_high IS NOT NULL AND value > reference_high THEN 'abnormal'
            WHEN therapeutic_low IS NOT NULL AND value < therapeutic_low THEN 'subtherapeutic'
            WHEN therapeutic_high IS NOT NULL AND value > therapeutic_high THEN 'supratherapeutic'
            ELSE 'normal'
        END
    ) PERSISTED,
    sample_date         NVARCHAR(40) NOT NULL,
    result_date         NVARCHAR(40) NULL,
    ordering_npi        NVARCHAR(40) NULL,
    lab_facility_id     NVARCHAR(80) NULL,
    fhir_observation_id NVARCHAR(120) UNIQUE NULL,
    alert_sent          BIT NOT NULL CONSTRAINT DF_monitor_alert DEFAULT 0,
    notes               NVARCHAR(MAX) NULL,
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_monitor_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_monitor_patient ON dbo.monitoring(patient_id);
CREATE INDEX idx_monitor_drug    ON dbo.monitoring(drug_id);
CREATE INDEX idx_monitor_status  ON dbo.monitoring(status);
CREATE INDEX idx_monitor_loinc   ON dbo.monitoring(loinc_code);
CREATE INDEX idx_monitor_date    ON dbo.monitoring(sample_date);
GO

-- MODULE 17: DISEASE MAPPING
CREATE TABLE dbo.disease_mapping (
    mapping_id          INT IDENTITY(1,1) PRIMARY KEY,
    drug_id             INT NOT NULL CONSTRAINT FK_disease_drug REFERENCES dbo.medicine_master(drug_id) ON DELETE CASCADE,
    ndc_code            NVARCHAR(50) NOT NULL,
    snomed_code         NVARCHAR(50) NULL,
    mesh_descriptor     NVARCHAR(120) NULL,
    indication_type     NVARCHAR(30) NOT NULL CONSTRAINT CK_disease_type CHECK (indication_type IN ('approved','off-label','investigational','contraindicated')),
    evidence_level      NVARCHAR(40) NULL CONSTRAINT CK_disease_evidence CHECK (evidence_level IN ('FDA-approved','Phase3','Phase2','Phase1','observational','case-report','expert')),
    guideline_source    NVARCHAR(255) NULL,
    first_line          BIT NOT NULL CONSTRAINT DF_disease_firstline DEFAULT 0,
    pediatric_use       BIT NOT NULL CONSTRAINT DF_disease_pediatric DEFAULT 0,
    orphan_designation  BIT NOT NULL CONSTRAINT DF_disease_orphan DEFAULT 0,
    nct_numbers         NVARCHAR(255) NULL,
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_disease_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_disease_drug   ON dbo.disease_mapping(drug_id);
CREATE INDEX idx_disease_snomed ON dbo.disease_mapping(snomed_code);
CREATE INDEX idx_disease_type   ON dbo.disease_mapping(indication_type);
GO

-- MODULE 18: FOOD INTERACTIONS
CREATE TABLE dbo.food_interactions (
    food_int_id         INT IDENTITY(1,1) PRIMARY KEY,
    drug_id             INT NOT NULL CONSTRAINT FK_food_drug REFERENCES dbo.medicine_master(drug_id) ON DELETE CASCADE,
    food_item           NVARCHAR(255) NOT NULL,
    interaction_type    NVARCHAR(30) NOT NULL CONSTRAINT CK_food_type CHECK (interaction_type IN ('food','beverage','herb','supplement','nutrient','alcohol')),
    mechanism           NVARCHAR(MAX) NULL,
    effect              NVARCHAR(MAX) NOT NULL,
    severity            NVARCHAR(20) NOT NULL CONSTRAINT CK_food_severity CHECK (severity IN ('major','moderate','minor','informational')),
    management          NVARCHAR(MAX) NOT NULL,
    timing_note         NVARCHAR(255) NULL,
    fdc_id              NVARCHAR(80) NULL,
    evidence_quality    NVARCHAR(20) NULL CONSTRAINT CK_food_evidence CHECK (evidence_quality IN ('high','moderate','low','anecdotal')),
    source_reference    NVARCHAR(255) NULL,
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_food_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_food_int_drug     ON dbo.food_interactions(drug_id);
CREATE INDEX idx_food_int_item     ON dbo.food_interactions(food_item);
CREATE INDEX idx_food_int_severity ON dbo.food_interactions(severity);
GO

-- MODULE 19: HABIT RISKS
CREATE TABLE dbo.habit_risks (
    habit_id            INT IDENTITY(1,1) PRIMARY KEY,
    patient_id          INT NOT NULL CONSTRAINT FK_habit_patient REFERENCES dbo.patients(patient_id) ON DELETE CASCADE,
    drug_id             INT NULL CONSTRAINT FK_habit_drug REFERENCES dbo.medicine_master(drug_id) ON DELETE SET NULL,
    habit_type          NVARCHAR(40) NOT NULL CONSTRAINT CK_habit_type CHECK (habit_type IN ('smoking','alcohol','cannabis','caffeine','opioid-use','high-fat-diet','grapefruit-consumption','sun-exposure','high-sodium','vigorous-exercise','night-shift','fasting')),
    severity_level      NVARCHAR(20) NOT NULL CONSTRAINT CK_habit_severity CHECK (severity_level IN ('none','mild','moderate','heavy','dependent')),
    frequency           NVARCHAR(120) NULL,
    pack_years          DECIMAL(18,6) NULL,
    drinks_per_week     DECIMAL(18,6) NULL,
    pk_impact           NVARCHAR(MAX) NULL,
    pd_impact           NVARCHAR(MAX) NULL,
    risk_adjustment     NVARCHAR(MAX) NULL,
    counseling_flag     BIT NOT NULL CONSTRAINT DF_habit_counsel DEFAULT 0,
    assessed_date       NVARCHAR(40) NOT NULL,
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_habit_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_habit_patient ON dbo.habit_risks(patient_id);
CREATE INDEX idx_habit_drug    ON dbo.habit_risks(drug_id);
CREATE INDEX idx_habit_type    ON dbo.habit_risks(habit_type);
GO

-- CROSS-REFERENCE & UTILITY TABLES
CREATE TABLE dbo.pharmacogenomics (
    pgx_id              INT IDENTITY(1,1) PRIMARY KEY,
    patient_id          INT NOT NULL CONSTRAINT FK_pgx_patient REFERENCES dbo.patients(patient_id) ON DELETE CASCADE,
    drug_id             INT NOT NULL CONSTRAINT FK_pgx_drug REFERENCES dbo.medicine_master(drug_id) ON DELETE CASCADE,
    gene_symbol         NVARCHAR(50) NOT NULL,
    variant_rsid        NVARCHAR(80) NULL,
    diplotype           NVARCHAR(120) NULL,
    phenotype           NVARCHAR(50) NULL CONSTRAINT CK_pgx_phenotype CHECK (phenotype IN ('ultrarapid-metabolizer','normal-metabolizer','intermediate-metabolizer','poor-metabolizer','indeterminate')),
    cpic_recommendation NVARCHAR(MAX) NULL,
    clinical_impact     NVARCHAR(MAX) NULL,
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_pgx_created DEFAULT (SYSUTCDATETIME())
);
CREATE INDEX idx_pgx_patient ON dbo.pharmacogenomics(patient_id);
CREATE INDEX idx_pgx_drug    ON dbo.pharmacogenomics(drug_id);
CREATE INDEX idx_pgx_gene    ON dbo.pharmacogenomics(gene_symbol);
GO

CREATE TABLE dbo.audit_log (
    log_id              INT IDENTITY(1,1) PRIMARY KEY,
    table_name          NVARCHAR(128) NOT NULL,
    record_id           INT NOT NULL,
    action              NVARCHAR(10) NOT NULL CONSTRAINT CK_audit_action CHECK (action IN ('INSERT','UPDATE','DELETE')),
    changed_by          NVARCHAR(120) NULL,
    changed_at          DATETIME2 NOT NULL CONSTRAINT DF_audit_changed DEFAULT (SYSUTCDATETIME()),
    old_values          NVARCHAR(MAX) NULL,
    new_values          NVARCHAR(MAX) NULL,
    ip_address          NVARCHAR(64) NULL,
    session_id          NVARCHAR(120) NULL
);
CREATE INDEX idx_audit_table  ON dbo.audit_log(table_name);
CREATE INDEX idx_audit_time   ON dbo.audit_log(changed_at);
CREATE INDEX idx_audit_action ON dbo.audit_log(action);
GO

PRINT 'PharmaIntel T-SQL schema (modules 1-19) created.';
GO
