import React from 'react';
import { GlassCard } from '../../ui/index.js';
import colorSystem from '../../constants/colorSystem.js';
import { formatDateTime } from '../../utils/formatUtils.js';

export default function PrescriptionPreview({ asset }) {
  if (!asset) {
    return null;
  }

  const isPdf = asset.fileType === 'application/pdf';

  return (
    <GlassCard floating={true}>
      <span style={eyebrowStyle}>Preview</span>
      <h3 style={titleStyle}>Prescription asset</h3>
      {isPdf ? (
        <div style={pdfShellStyle}>
          <strong>{asset.fileName}</strong>
          <span>PDF preview will be processed directly by the OCR pipeline.</span>
        </div>
      ) : (
        <img
          alt="Prescription preview"
          src={asset.previewUrl || asset.dataUrl}
          style={{
            width: '100%',
            borderRadius: 24,
            objectFit: 'cover',
            maxHeight: 360,
            boxShadow: '0 18px 36px rgba(17, 43, 76, 0.12)',
          }}
        />
      )}
      <div style={{ display: 'grid', gap: 8 }}>
        <span style={metaStyle}>Name: {asset.fileName}</span>
        <span style={metaStyle}>Type: {asset.fileType}</span>
        <span style={metaStyle}>Added: {formatDateTime(asset.uploadedAt || asset.createdAt)}</span>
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
  background: 'rgba(90, 127, 255, 0.12)',
  color: '#5a7fff',
  fontSize: 12,
  fontWeight: 700,
  letterSpacing: '0.08em',
  textTransform: 'uppercase',
};

const titleStyle = {
  margin: 0,
  color: colorSystem.light.textPrimary,
  fontSize: '1.25rem',
};

const metaStyle = {
  color: colorSystem.light.textSecondary,
  fontSize: '0.875rem',
};

const pdfShellStyle = {
  display: 'grid',
  gap: 8,
  padding: 20,
  borderRadius: 24,
  background: 'rgba(255,255,255,0.72)',
  color: colorSystem.light.textPrimary,
};
