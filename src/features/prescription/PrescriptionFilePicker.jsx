import React from 'react';
import { GlassCard, UploadButton } from '../../ui/index.js';
import colorSystem from '../../constants/colorSystem.js';
import typographySystem from '../../constants/typographySystem.js';

export default function PrescriptionFilePicker({
  onFileSelected,
  helperText = 'Upload a clear prescription image or PDF for OCR and AI analysis.',
  validationMessage,
}) {
  return (
    <GlassCard glow={true}>
      <span style={eyebrowStyle}>File Upload</span>
      <h3 style={titleStyle}>Prescription upload</h3>
      <p style={copyStyle}>{helperText}</p>
      <UploadButton onSelect={onFileSelected}>Choose prescription file</UploadButton>
      {validationMessage ? <p style={{ ...copyStyle, color: colorSystem.semantic.warning }}>{validationMessage}</p> : null}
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
  background: 'rgba(47, 147, 255, 0.1)',
  color: colorSystem.brand.primaryStrong,
  fontSize: typographySystem.scale.caption,
  fontWeight: typographySystem.weights.bold,
  letterSpacing: typographySystem.tracking.wide,
  textTransform: 'uppercase',
};

const titleStyle = {
  margin: 0,
  color: colorSystem.light.textPrimary,
  fontSize: typographySystem.scale.title,
};

const copyStyle = {
  margin: 0,
  color: colorSystem.light.textSecondary,
  fontSize: typographySystem.scale.body,
  lineHeight: 1.7,
};
