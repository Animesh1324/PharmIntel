-- Converted from SQLite-style DDL to T-SQL for SQL Server compatibility
-- Note: Identity seeds start at 1; datetime defaults use GETDATE().

-- MODULE 20: INDIAN REGULATORY CONTEXT
IF OBJECT_ID('dbo.indian_regulatory_info', 'U') IS NOT NULL DROP TABLE dbo.indian_regulatory_info;
GO
CREATE TABLE dbo.indian_regulatory_info (
    reg_id              INT IDENTITY(1,1) PRIMARY KEY,
    drug_id             INT NOT NULL,
    schedule_class      NVARCHAR(10) NOT NULL,
    cdsco_approval_date NVARCHAR(50) NULL,
    nppa_ceiling_price  DECIMAL(18,4) NULL,
    is_fcp              BIT NOT NULL CONSTRAINT DF_indreg_is_fcp DEFAULT 0,
    banned_status       NVARCHAR(50) NOT NULL,
    warning_label_hindi NVARCHAR(400) NULL,
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_indreg_created_at DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT FK_indreg_drug FOREIGN KEY (drug_id) REFERENCES dbo.medicine_master(drug_id) ON DELETE CASCADE,
    CONSTRAINT CK_indreg_schedule_class CHECK (schedule_class IN ('H','H1','X','G','OTC','NDPS')),
    CONSTRAINT CK_indreg_banned_status CHECK (banned_status IN ('banned','marketing_restricted','allowed'))
);
CREATE INDEX idx_indian_reg_drug  ON dbo.indian_regulatory_info(drug_id);
CREATE INDEX idx_indian_reg_sched ON dbo.indian_regulatory_info(schedule_class);
GO

-- MODULE 21: SUBSTITUTES & ALTERNATIVES
IF OBJECT_ID('dbo.medicine_substitutes', 'U') IS NOT NULL DROP TABLE dbo.medicine_substitutes;
GO
CREATE TABLE dbo.medicine_substitutes (
    sub_id              INT IDENTITY(1,1) PRIMARY KEY,
    original_drug_id    INT NOT NULL,
    substitute_drug_id  INT NOT NULL,
    match_type          NVARCHAR(40) NOT NULL,
    cost_difference_pct DECIMAL(9,4) NULL,
    confidence_score    DECIMAL(9,4) NULL,
    created_at          DATETIME2 NOT NULL CONSTRAINT DF_subs_created_at DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT FK_subs_original FOREIGN KEY (original_drug_id) REFERENCES dbo.medicine_master(drug_id),
    CONSTRAINT FK_subs_substitute FOREIGN KEY (substitute_drug_id) REFERENCES dbo.medicine_master(drug_id),
    CONSTRAINT CK_subs_match_type CHECK (match_type IN ('exact_molecule','similar_class','therapeutic_alternative'))
);
CREATE INDEX idx_sub_original ON dbo.medicine_substitutes(original_drug_id);
GO

-- MODULE 22: LIFESTYLE & DIET RULES
IF OBJECT_ID('dbo.lifestyle_rules', 'U') IS NOT NULL DROP TABLE dbo.lifestyle_rules;
GO
CREATE TABLE dbo.lifestyle_rules (
    rule_id          INT IDENTITY(1,1) PRIMARY KEY,
    drug_id          INT NOT NULL,
    food_item        NVARCHAR(255) NOT NULL,
    interaction_type NVARCHAR(40) NOT NULL,
    reason_english   NVARCHAR(MAX) NULL,
    reason_hindi     NVARCHAR(MAX) NULL,
    timing_rule      NVARCHAR(255) NULL,
    created_at       DATETIME2 NOT NULL CONSTRAINT DF_lifestyle_created_at DEFAULT (SYSUTCDATETIME()),
    CONSTRAINT FK_lifestyle_drug FOREIGN KEY (drug_id) REFERENCES dbo.medicine_master(drug_id),
    CONSTRAINT CK_lifestyle_interaction CHECK (interaction_type IN ('avoid','consume_more','monitor'))
);
GO
