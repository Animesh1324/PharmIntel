import React from 'react';
import { GlassCard, NeoButton } from '../../ui/index.js';
import colorSystem from '../../constants/colorSystem.js';
import { formatCurrency } from '../../utils/formatUtils.js';

export default function PrescriptionAnalysis({ result, onSave, isSaving }) {
  if (!result?.analysis) {
    return null;
  }

  const { analysis, patientProfile } = result;
  const riskPrediction = analysis.riskPrediction;
  const pricing = analysis.pricing;

  return (
    <GlassCard glow={true} floating={true}>
      <span style={eyebrowStyle}>AI analysis</span>
      <h3 style={titleStyle}>Prescription intelligence summary</h3>
      <div style={metricGridStyle}>
        <MetricCard label="Risk" value={`${riskPrediction.riskLabel} (${riskPrediction.riskScore})`} accent={colorSystem.medical.interaction} />
        <MetricCard label="Medicines" value={String(analysis.mapping.mappedMedicines.length)} accent={colorSystem.brand.primary} />
        <MetricCard label="Lowest channel" value={pricing.lowestChannel.toUpperCase()} accent={colorSystem.medical.pricing} />
        <MetricCard label="Patient" value={patientProfile.fullName} accent={colorSystem.medical.history} />
      </div>

      <div style={sectionStyle}>
        <strong style={sectionTitleStyle}>Estimated spend</strong>
        <p style={copyStyle}>
          1MG: {formatCurrency(pricing.totals.oneMg)} | Apollo: {formatCurrency(pricing.totals.apollo)} |
          NPPA ceiling: {formatCurrency(pricing.totals.nppa)}
        </p>
      </div>

      <div style={sectionStyle}>
        <strong style={sectionTitleStyle}>Doctor notes & watchouts</strong>
        <ul style={listStyle}>
          {(analysis.parsedPrescription.doctorNotes || []).map((note) => (
            <li key={note}>{note}</li>
          ))}
          {(riskPrediction.watchouts || []).map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div style={sectionStyle}>
        <strong style={sectionTitleStyle}>Recommended actions</strong>
        <ul style={listStyle}>
          {analysis.recommendedActions.map((action) => (
            <li key={action}>{action}</li>
          ))}
        </ul>
      </div>

      {analysis.foodPrecautions?.aggregated ? (
        <div style={sectionStyle}>
          <strong style={sectionTitleStyle}>Diet, hydration, and lifestyle precautions</strong>
          <p style={copyStyle}>{analysis.dietPrecautionSummary}</p>
          <ul style={listStyle}>
            {(analysis.foodPrecautions.aggregated.mealTiming || []).slice(0, 4).map((item) => (
              <li key={item}>{item}</li>
            ))}
          </ul>
        </div>
      ) : null}

      <NeoButton loading={isSaving} onClick={onSave}>
        Save prescription analysis
      </NeoButton>
    </GlassCard>
  );
}

function MetricCard({ label, value, accent }) {
  return (
    <div
      style={{
        display: 'grid',
        gap: 8,
        padding: 16,
        borderRadius: 20,
        background: 'rgba(255,255,255,0.68)',
        border: '1px solid rgba(120,158,196,0.2)',
      }}
    >
      <span style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em', color: accent, fontWeight: 700 }}>
        {label}
      </span>
      <strong style={{ color: colorSystem.light.textPrimary, fontSize: '0.95rem' }}>{value}</strong>
    </div>
  );
}

const eyebrowStyle = {
  display: 'inline-flex',
  alignSelf: 'flex-start',
  minHeight: 32,
  alignItems: 'center',
  padding: '0 12px',
  borderRadius: 999,
  background: 'rgba(47, 147, 255, 0.12)',
  color: colorSystem.brand.primaryStrong,
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

const titleStyle = { margin: 0, color: colorSystem.light.textPrimary, fontSize: '1.35rem' };
const metricGridStyle = { display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 16 };
const sectionStyle = { display: 'grid', gap: 8 };
const sectionTitleStyle = { color: colorSystem.light.textPrimary };
const copyStyle = { margin: 0, color: colorSystem.light.textSecondary, lineHeight: 1.7 };
const listStyle = { margin: 0, paddingLeft: 20, color: colorSystem.light.textSecondary, lineHeight: 1.7 };
