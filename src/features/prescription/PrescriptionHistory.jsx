import React from 'react';
import { GlassCard } from '../../ui/index.js';
import colorSystem from '../../constants/colorSystem.js';
import { formatDate, summarizeRiskLevel } from '../../utils/formatUtils.js';

export default function PrescriptionHistory({ history = [] }) {
  return (
    <GlassCard>
      <span style={eyebrowStyle}>History</span>
      <h3 style={titleStyle}>Prescription history</h3>
      {history.length ? (
        <div style={{ display: 'grid', gap: 14 }}>
          {history.map((record) => (
            <div
              key={record.id}
              style={{
                display: 'grid',
                gap: 8,
                padding: 16,
                borderRadius: 20,
                background: 'rgba(255,255,255,0.7)',
                border: '1px solid rgba(120,158,196,0.18)',
              }}
            >
              <strong style={{ color: colorSystem.light.textPrimary }}>
                {formatDate(record.uploadedAt)} | {(record.mappedMedicines || []).length} medicines
              </strong>
              <span style={metaStyle}>
                Risk: {summarizeRiskLevel(record.analysis?.riskPrediction?.riskScore || 0)} | Source: {record.sourceType}
              </span>
              <span style={metaStyle}>
                {(record.mappedMedicines || []).map((medicine) => medicine.displayName).join(', ')}
              </span>
            </div>
          ))}
        </div>
      ) : (
        <p style={metaStyle}>Saved prescription history will appear here after analysis is stored.</p>
      )}
    </GlassCard>
  );
}

const eyebrowStyle = {
  display: 'inline-flex',
  alignSelf: 'flex-start',
  minHeight: 32,
  alignItems: 'center',
  padding: '0 12px',
  borderRadius: 999,
  background: 'rgba(139, 127, 255, 0.12)',
  color: '#7f73ff',
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

const titleStyle = { margin: 0, color: colorSystem.light.textPrimary, fontSize: '1.25rem' };
const metaStyle = { margin: 0, color: colorSystem.light.textSecondary, lineHeight: 1.7 };
