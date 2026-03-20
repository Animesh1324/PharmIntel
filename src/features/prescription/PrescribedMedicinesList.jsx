import React from 'react';
import { GlassCard } from '../../ui/index.js';
import colorSystem from '../../constants/colorSystem.js';
import { formatCurrency } from '../../utils/formatUtils.js';

export default function PrescribedMedicinesList({ medicines = [] }) {
  if (!medicines.length) {
    return null;
  }

  return (
    <GlassCard>
      <span style={eyebrowStyle}>Mapped medicines</span>
      <h3 style={titleStyle}>Prescription medicines</h3>
      <div style={{ display: 'grid', gap: 16 }}>
        {medicines.map((medicine) => (
          <div
            key={`${medicine.id}-${medicine.displayName}`}
            style={{
              display: 'grid',
              gap: 10,
              padding: 18,
              borderRadius: 22,
              background: 'rgba(255,255,255,0.68)',
              border: '1px solid rgba(120,158,196,0.18)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
              <div>
                <strong style={{ color: colorSystem.light.textPrimary }}>{medicine.displayName}</strong>
                <p style={metaStyle}>
                  {medicine.genericName} | {medicine.className}
                </p>
              </div>
              <span style={chipStyle}>{Math.round((medicine.mappingConfidence || 0) * 100)}% mapped</span>
            </div>
            <p style={metaStyle}>
              {medicine.strength} | {medicine.frequency} | {medicine.duration || 'Duration pending'}
            </p>
            <p style={metaStyle}>Manufacturer: {medicine.manufacturer}</p>
            <p style={metaStyle}>Estimated 1MG price: {formatCurrency(medicine.pricing?.oneMg || 0)}</p>
          </div>
        ))}
      </div>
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
  background: 'rgba(36, 185, 159, 0.12)',
  color: colorSystem.brand.secondary,
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

const titleStyle = { margin: 0, color: colorSystem.light.textPrimary, fontSize: '1.25rem' };
const metaStyle = { margin: 0, color: colorSystem.light.textSecondary, lineHeight: 1.6 };
const chipStyle = {
  display: 'inline-flex',
  alignItems: 'center',
  minHeight: 34,
  padding: '0 12px',
  borderRadius: 999,
  background: 'rgba(47, 147, 255, 0.1)',
  color: colorSystem.brand.primaryStrong,
  fontSize: 12,
  fontWeight: 700,
};
