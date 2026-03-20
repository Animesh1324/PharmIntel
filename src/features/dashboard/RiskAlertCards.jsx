import React from 'react';
import { GlassCard } from '../../ui/index.js';
import colorSystem from '../../constants/colorSystem.js';

export default function RiskAlertCards({ alerts = [] }) {
  if (!alerts.length) {
    return (
      <GlassCard>
        <span style={{ color: colorSystem.light.textSecondary }}>No active safety alerts in saved history.</span>
      </GlassCard>
    );
  }

  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 16 }}>
      {alerts.map((alert, index) => (
        <GlassCard key={`${alert.title}-${index}`} glow={alert.severity === 'high'}>
          <span
            style={{
              display: 'inline-flex',
              alignSelf: 'flex-start',
              minHeight: 32,
              alignItems: 'center',
              padding: '0 12px',
              borderRadius: 999,
              background: alert.severity === 'high' ? 'rgba(223,91,103,0.12)' : 'rgba(240,166,64,0.12)',
              color: alert.severity === 'high' ? colorSystem.semantic.danger : colorSystem.semantic.warning,
              fontSize: 12,
              fontWeight: 700,
              letterSpacing: '0.08em',
              textTransform: 'uppercase',
            }}
          >
            {alert.severity} risk
          </span>
          <strong style={{ color: colorSystem.light.textPrimary }}>{alert.title}</strong>
          <p style={{ margin: 0, color: colorSystem.light.textSecondary, lineHeight: 1.6 }}>
            {alert.recommendation}
          </p>
        </GlassCard>
      ))}
    </div>
  );
}
