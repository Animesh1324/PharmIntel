/**
 * Check Panel Component
 * Reusable component for displaying each of the 6 safety checks
 */

import React, { useState } from 'react';
// @ts-expect-error - JS module
import { GlassCard } from '../../../ui/index.js';
// @ts-expect-error - JS module
import colorSystem from '../../../constants/colorSystem.js';
import FindingCard from './FindingCard';

interface CheckPanelProps {
  checkNumber: number;
  title: string;
  icon: string;
  status: 'clear' | 'warning' | 'critical';
  summary: string;
  findings: Array<{
    severity: 'clear' | 'warning' | 'critical' | 'info';
    title: string;
    detail: string;
    recommendation?: string;
    metadata?: Array<{ label: string; value: string }>;
  }>;
  defaultExpanded?: boolean;
}

export default function CheckPanel({
  checkNumber,
  title,
  icon,
  status,
  summary,
  findings,
  defaultExpanded = false,
}: CheckPanelProps) {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);
  const statusConfig = getStatusConfig(status);

  return (
    <GlassCard glow={status !== 'clear'} style={{...cardStyle, border: `2px solid ${statusConfig.color}`}}>
      <div
        style={headerStyle}
        onClick={() => setIsExpanded(!isExpanded)}
      >
        <div style={checkNumberStyle}>{checkNumber}</div>
        <span style={iconContainerStyle}>{icon}</span>
        <div style={titleContainerStyle}>
          <h3 style={titleTextStyle}>{title}</h3>
          <span style={{...statusBadgeStyle, background: statusConfig.background, color: statusConfig.color}}>
            {statusConfig.label}
          </span>
        </div>
        <button style={expandButtonStyle}>
          {isExpanded ? '▼' : '▶'}
        </button>
      </div>

      <p style={summaryStyle}>{summary}</p>

      {isExpanded && findings.length > 0 && (
        <div style={findingsContainerStyle}>
          <div style={findingsDividerStyle} />
          <h4 style={findingsTitleStyle}>
            {findings.length} Finding{findings.length !== 1 ? 's' : ''}
          </h4>
          {findings.map((finding, index) => (
            <FindingCard
              key={index}
              severity={finding.severity}
              title={finding.title}
              detail={finding.detail}
              recommendation={finding.recommendation}
              metadata={finding.metadata}
            />
          ))}
        </div>
      )}

      {isExpanded && findings.length === 0 && (
        <div style={noFindingsStyle}>
          <span style={noFindingsIconStyle}>✅</span>
          <p style={noFindingsTextStyle}>No issues found in this check</p>
        </div>
      )}
    </GlassCard>
  );
}

function getStatusConfig(status: string) {
  switch (status) {
    case 'critical':
      return {
        label: 'Critical Issues Found',
        color: colorSystem.medical.error,
        background: 'rgba(255, 59, 48, 0.1)',
      };
    case 'warning':
      return {
        label: 'Warnings Found',
        color: colorSystem.medical.warning,
        background: 'rgba(255, 149, 0, 0.1)',
      };
    case 'clear':
    default:
      return {
        label: 'All Clear',
        color: colorSystem.medical.success,
        background: 'rgba(52, 199, 89, 0.1)',
      };
  }
}

// Styles
const cardStyle: React.CSSProperties = {
  marginBottom: 20,
  overflow: 'hidden',
};

const headerStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  cursor: 'pointer',
  userSelect: 'none',
  marginBottom: 12,
};

const checkNumberStyle: React.CSSProperties = {
  width: 40,
  height: 40,
  borderRadius: 10,
  background: colorSystem.brand.primary,
  color: '#fff',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: '1.1rem',
  fontWeight: 700,
  flexShrink: 0,
};

const iconContainerStyle: React.CSSProperties = {
  fontSize: 28,
  flexShrink: 0,
};

const titleContainerStyle: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  gap: 6,
};

const titleTextStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '1.15rem',
  fontWeight: 600,
  color: colorSystem.light.textPrimary,
};

const statusBadgeStyle: React.CSSProperties = {
  display: 'inline-block',
  padding: '4px 10px',
  borderRadius: 6,
  fontSize: 12,
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  alignSelf: 'flex-start',
};

const expandButtonStyle: React.CSSProperties = {
  width: 36,
  height: 36,
  borderRadius: 8,
  background: 'rgba(120, 158, 196, 0.1)',
  border: 'none',
  color: colorSystem.brand.primary,
  fontSize: 14,
  fontWeight: 700,
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  flexShrink: 0,
  transition: 'all 0.2s ease',
};

const summaryStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '0.95rem',
  lineHeight: 1.6,
  color: colorSystem.light.textSecondary,
};

const findingsContainerStyle: React.CSSProperties = {
  marginTop: 20,
};

const findingsDividerStyle: React.CSSProperties = {
  height: 2,
  background: 'linear-gradient(to right, rgba(120, 158, 196, 0.2), transparent)',
  marginBottom: 16,
};

const findingsTitleStyle: React.CSSProperties = {
  margin: '0 0 16px 0',
  fontSize: '0.95rem',
  fontWeight: 700,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  color: colorSystem.brand.primaryStrong,
};

const noFindingsStyle: React.CSSProperties = {
  marginTop: 20,
  padding: 24,
  background: 'rgba(52, 199, 89, 0.05)',
  borderRadius: 12,
  display: 'flex',
  flexDirection: 'column',
  alignItems: 'center',
  gap: 12,
};

const noFindingsIconStyle: React.CSSProperties = {
  fontSize: 48,
};

const noFindingsTextStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '0.95rem',
  fontWeight: 600,
  color: colorSystem.medical.success,
};
