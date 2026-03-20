import React, { useEffect, useState } from 'react';
import { getPrescriptionHistory } from '../../api/index.js';
import { GlassCard } from '../../ui/index.js';
import MedicineHistoryChart from './MedicineHistoryChart.jsx';
import SpendingChart from './SpendingChart.jsx';
import RiskAlertCards from './RiskAlertCards.jsx';
import colorSystem from '../../constants/colorSystem.js';
import typographySystem from '../../constants/typographySystem.js';
import { formatCurrency } from '../../utils/formatUtils.js';

const DEMO_USER_ID = 'demo-patient-001';

export default function HealthAnalyticsScreen({ userId = DEMO_USER_ID }) {
  const [bundle, setBundle] = useState(null);

  useEffect(() => {
    getPrescriptionHistory({ userId }).then(setBundle);
  }, [userId]);

  const analytics = bundle?.analytics;

  return (
    <div style={{ display: 'grid', gap: 24 }}>
      <section style={heroStyle}>
        <span style={heroEyebrowStyle}>Health analytics</span>
        <h1 style={heroTitleStyle}>Clinical history, medicine trends, spending, and risk analytics.</h1>
        <p style={heroCopyStyle}>
          Track prescription patterns over time, surface important risk signals, and understand the
          cost footprint of repeated medicine usage.
        </p>
      </section>

      <div style={metricGridStyle}>
        <MetricCard label="Saved prescriptions" value={String(analytics?.totalPrescriptions || 0)} />
        <MetricCard label="Average risk" value={String(analytics?.averageRiskScore || 0)} />
        <MetricCard label="Lifetime spend" value={formatCurrency(analytics?.lifetimeSpend || 0)} />
      </div>

      <div style={chartGridStyle}>
        <GlassCard floating={true}>
          <h3 style={panelTitleStyle}>Medicine history</h3>
          <MedicineHistoryChart timeline={analytics?.timeline || []} />
        </GlassCard>

        <GlassCard>
          <h3 style={panelTitleStyle}>Spending trend</h3>
          <SpendingChart timeline={analytics?.timeline || []} />
        </GlassCard>
      </div>

      <div style={{ display: 'grid', gap: 16 }}>
        <h3 style={panelTitleStyle}>Active risk alerts</h3>
        <RiskAlertCards alerts={analytics?.alerts || []} />
      </div>
    </div>
  );
}

function MetricCard({ label, value }) {
  return (
    <GlassCard>
      <span style={{ color: colorSystem.light.textTertiary, fontSize: 12, textTransform: 'uppercase', letterSpacing: '0.08em', fontWeight: 700 }}>
        {label}
      </span>
      <strong style={{ color: colorSystem.light.textPrimary, fontSize: '1.6rem', letterSpacing: '-0.04em' }}>{value}</strong>
    </GlassCard>
  );
}

const heroStyle = {
  display: 'grid',
  gap: 12,
  padding: 32,
  borderRadius: 32,
  background:
    'radial-gradient(circle at top left, rgba(90,127,255,0.16), transparent 30%), linear-gradient(180deg, rgba(255,255,255,0.95), rgba(236,245,252,0.9))',
  boxShadow: '0 28px 64px rgba(18,48,90,0.16)',
};

const heroEyebrowStyle = {
  display: 'inline-flex',
  alignSelf: 'flex-start',
  minHeight: 34,
  alignItems: 'center',
  padding: '0 12px',
  borderRadius: 999,
  background: 'rgba(90,127,255,0.12)',
  color: '#5a7fff',
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

const heroTitleStyle = {
  margin: 0,
  color: colorSystem.light.textPrimary,
  fontSize: typographySystem.scale.display,
  lineHeight: 0.98,
  letterSpacing: typographySystem.tracking.tight,
};

const heroCopyStyle = {
  margin: 0,
  maxWidth: 760,
  color: colorSystem.light.textSecondary,
  fontSize: typographySystem.scale.bodyLg,
  lineHeight: 1.75,
};

const metricGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))',
  gap: 16,
};

const chartGridStyle = {
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))',
  gap: 20,
};

const panelTitleStyle = { margin: 0, color: colorSystem.light.textPrimary, fontSize: '1.2rem' };
