/**
 * FindingCard Component
 * Displays a single risk finding with details and actions
 */
/* eslint-disable @typescript-eslint/no-explicit-any */

import React from 'react';
// @ts-expect-error - JS module
import { GlassCard } from '../../../ui/index.js';
// @ts-expect-error - JS module
import colorSystem from '../../../constants/colorSystem.js';

interface FindingCardProps {
  severity: 'clear' | 'warning' | 'critical' | 'info';
  title: string;
  detail: string;
  recommendation?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  metadata?: Array<{ label: string; value: string }>;
}

export default function FindingCard({
  severity,
  title,
  detail,
  recommendation,
  action,
  metadata,
}: FindingCardProps) {
  const severityConfig = getSeverityConfig(severity);

  return (
    <GlassCard style={cardStyle}>
      <div style={headerStyle}>
        <div style={{ ...iconStyle, background: severityConfig.background }}>
          {severityConfig.icon}
        </div>
        <div style={headerTextStyle}>
          <h4 style={{ ...titleStyle, color: severityConfig.color }}>{title}</h4>
          <span style={severityBadgeStyle(severityConfig)}>{severityConfig.label}</span>
        </div>
      </div>

      <p style={detailStyle}>{detail}</p>

      {metadata && metadata.length > 0 && (
        <div style={metadataStyle}>
          {metadata.map((item, index) => (
            <div key={index} style={metadataItemStyle}>
              <span style={metadataLabelStyle}>{item.label}:</span>
              <span style={metadataValueStyle}>{item.value}</span>
            </div>
          ))}
        </div>
      )}

      {recommendation && (
        <div style={recommendationStyle}>
          <strong style={recommendationTitleStyle}>Recommendation:</strong>
          <p style={recommendationTextStyle}>{recommendation}</p>
        </div>
      )}

      {action && (
        <button onClick={action.onClick} style={actionButtonStyle}>
          {action.label}
        </button>
      )}
    </GlassCard>
  );
}

function getSeverityConfig(severity: string) {
  switch (severity) {
    case 'critical':
      return {
        icon: '🚨',
        label: 'Critical',
        color: colorSystem.medical.error,
        background: 'rgba(255, 59, 48, 0.1)',
      };
    case 'warning':
      return {
        icon: '⚠️',
        label: 'Warning',
        color: colorSystem.medical.warning,
        background: 'rgba(255, 149, 0, 0.1)',
      };
    case 'info':
      return {
        icon: 'ℹ️',
        label: 'Info',
        color: colorSystem.brand.primary,
        background: 'rgba(47, 147, 255, 0.1)',
      };
    case 'clear':
    default:
      return {
        icon: '✅',
        label: 'Clear',
        color: colorSystem.medical.success,
        background: 'rgba(52, 199, 89, 0.1)',
      };
  }
}

// Styles
const cardStyle: React.CSSProperties = {
  marginBottom: 16,
  padding: 20,
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  marginBottom: 12,
};

const iconStyle: React.CSSProperties = {
  width: 40,
  height: 40,
  borderRadius: 12,
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 20,
  flexShrink: 0,
};

const headerTextStyle: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
};

const titleStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '1rem',
  fontWeight: 600,
};

const severityBadgeStyle = (config: any): React.CSSProperties => ({
  display: 'inline-block',
  padding: '2px 8px',
  borderRadius: 6,
  fontSize: 11,
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: config.color,
  background: config.background,
});

const detailStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '0.9rem',
  lineHeight: 1.6,
  color: colorSystem.light.textSecondary,
};

const metadataStyle: React.CSSProperties = {
  marginTop: 12,
  display: 'grid',
  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
  gap: 8,
  padding: 12,
  background: 'rgba(120, 158, 196, 0.05)',
  borderRadius: 8,
  border: '1px solid rgba(120, 158, 196, 0.1)',
};

const metadataItemStyle: React.CSSProperties = {
  display: 'flex',
  gap: 8,
  fontSize: '0.85rem',
};

const metadataLabelStyle: React.CSSProperties = {
  fontWeight: 600,
  color: colorSystem.light.textSecondary,
};

const metadataValueStyle: React.CSSProperties = {
  color: colorSystem.light.textPrimary,
};

const recommendationStyle: React.CSSProperties = {
  marginTop: 12,
  padding: 12,
  background: 'rgba(47, 147, 255, 0.05)',
  borderRadius: 8,
  borderLeft: `3px solid ${colorSystem.brand.primary}`,
};

const recommendationTitleStyle: React.CSSProperties = {
  display: 'block',
  fontSize: '0.85rem',
  fontWeight: 700,
  color: colorSystem.brand.primaryStrong,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  marginBottom: 6,
};

const recommendationTextStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '0.9rem',
  lineHeight: 1.6,
  color: colorSystem.light.textPrimary,
};

const actionButtonStyle: React.CSSProperties = {
  marginTop: 12,
  padding: '8px 16px',
  background: colorSystem.brand.primary,
  color: '#fff',
  border: 'none',
  borderRadius: 8,
  fontSize: '0.85rem',
  fontWeight: 600,
  cursor: 'pointer',
  transition: 'all 0.2s ease',
};
