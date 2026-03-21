-- =============================================================================
-- MODULE 20: INDIAN REGULATORY CONTEXT (New for Gemini 3 Pro Upgrade)
-- =============================================================================

CREATE TABLE indian_regulatory_info (
    reg_id              INTEGER PRIMARY KEY AUTOINCREMENT,
    drug_id             INTEGER NOT NULL REFERENCES medicine_master(drug_id) ON DELETE CASCADE,
    schedule_class      TEXT CHECK(schedule_class IN ('H', 'H1', 'X', 'G', 'OTC', 'NDPS')),
    cdsco_approval_date TEXT,
    nppa_ceiling_price  REAL,
    is_fcp              INTEGER DEFAULT 0, -- Fixed Dose Combination
    banned_status       TEXT CHECK(banned_status IN ('banned', 'marketing_restricted', 'allowed')),
    warning_label_hindi TEXT, -- For generating vernacular labels
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_indian_reg_drug   ON indian_regulatory_info(drug_id);
CREATE INDEX idx_indian_reg_sched  ON indian_regulatory_info(schedule_class);

-- =============================================================================
-- MODULE 21: SUBSTITUTES & ALTERNATIVES (Brand vs Generic)
-- =============================================================================

CREATE TABLE medicine_substitutes (
    sub_id              INTEGER PRIMARY KEY AUTOINCREMENT,
    original_drug_id    INTEGER NOT NULL REFERENCES medicine_master(drug_id),
    substitute_drug_id  INTEGER NOT NULL REFERENCES medicine_master(drug_id),
    match_type          TEXT CHECK(match_type IN ('exact_molecule', 'similar_class', 'therapeutic_alternative')),
    cost_difference_pct REAL, -- Negative means cheaper
    confidence_score    REAL,
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);

CREATE INDEX idx_sub_original ON medicine_substitutes(original_drug_id);

-- =============================================================================
-- MODULE 22: LIFESTYLE & DIET RULES (Ayurveda/Indian Context)
-- =============================================================================

CREATE TABLE lifestyle_rules (
    rule_id             INTEGER PRIMARY KEY AUTOINCREMENT,
    drug_id             INTEGER NOT NULL REFERENCES medicine_master(drug_id),
    food_item           TEXT NOT NULL,
    interaction_type    TEXT CHECK(interaction_type IN ('avoid', 'consume_more', 'monitor')),
    reason_english      TEXT,
    reason_hindi        TEXT,
    timing_rule         TEXT, -- e.g. "Take 1 hour before meal"
    created_at          TEXT NOT NULL DEFAULT (datetime('now'))
);
