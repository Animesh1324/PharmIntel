import React from 'react';
import { GlassCard } from '../../ui/index.js';
import { formatCurrency } from '../../utils/formatUtils.js';
import colorSystem from '../../constants/colorSystem.js';

export default function ProductDetailScreen({ result }) {
  const product = result?.match;
  if (!product) {
    return null;
  }

  const authenticityPercent = Math.round((result.authenticityScore || 0) * 100);

  return (
    <GlassCard glow={true} floating={true}>
      <span style={eyebrowStyle}>Product detail</span>
      <h3 style={titleStyle}>{product.brandNames?.[0] || product.genericName}</h3>
      <p style={metaStyle}>
        {product.genericName} | {product.therapyClass} | {product.manufacturer}
      </p>
      <div style={{ display: 'grid', gap: 10 }}>
        <strong style={{ color: colorSystem.light.textPrimary }}>Strengths</strong>
        <p style={metaStyle}>{(product.strengths || []).join(', ')}</p>
        <strong style={{ color: colorSystem.light.textPrimary }}>Safety</strong>
        <p style={metaStyle}>{(product.sideEffects?.common || []).join(', ')}</p>
        <strong style={{ color: colorSystem.light.textPrimary }}>Pricing</strong>
        <p style={metaStyle}>
          1MG {formatCurrency(product.pricing?.oneMg || 0)} | Apollo {formatCurrency(product.pricing?.apollo || 0)} | NPPA {formatCurrency(product.pricing?.nppaCeiling || 0)}
        </p>
        <strong style={{ color: colorSystem.light.textPrimary }}>Authenticity signal</strong>
        <p style={metaStyle}>
          {result.authenticityLabel || 'review-needed'} ({authenticityPercent}%)
          {result.batchNumber ? ` | Batch ${result.batchNumber}` : ''}
          {result.expiryDate ? ` | Exp ${result.expiryDate}` : ''}
        </p>
        {result.scanRecord?.packagingRecognitionHints?.distinguishingFeatures?.length ? (
          <>
            <strong style={{ color: colorSystem.light.textPrimary }}>Packaging checks</strong>
            <p style={metaStyle}>
              {result.scanRecord.packagingRecognitionHints.distinguishingFeatures.slice(0, 4).join(', ')}
            </p>
          </>
        ) : null}
        <strong style={{ color: colorSystem.light.textPrimary }}>Registration</strong>
        <p style={metaStyle}>
          IP {product.registrations?.IP ? 'Yes' : 'No'} | USP {product.registrations?.USP ? 'Yes' : 'No'} | BP {product.registrations?.BP ? 'Yes' : 'No'} | EP {product.registrations?.EP ? 'Yes' : 'No'}
        </p>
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
  background: 'rgba(255, 125, 92, 0.12)',
  color: '#ff7d5c',
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

const titleStyle = { margin: 0, color: colorSystem.light.textPrimary, fontSize: '1.3rem' };
const metaStyle = { margin: 0, color: colorSystem.light.textSecondary, lineHeight: 1.7 };
