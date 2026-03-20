/**
 * Overall Status Badge Component
 * Displays the overall analysis status with visual feedback
 */

import React from 'react';
// @ts-expect-error - JS module
import colorSystem from '../../../constants/colorSystem.js';

interface OverallStatusBadgeProps {
  status: 'SAFE_TO_DISPENSE' | 'REQUIRES_REVIEW' | 'DO_NOT_DISPENSE';
  totalFlags: number;
  criticalFlags: number;
  warningFlags: number;
}

export default function OverallStatusBadge({
  status,
  totalFlags,
  criticalFlags,
  warningFlags,
}: OverallStatusBadgeProps) {
  const config = getStatusConfig(status);

  return (
    <div style={containerStyle}>
      <div style={{ ...badgeStyle, background: config.background, border: `2px solid ${config.color}` }}>
        <div style={iconContainerStyle}>
          <span style={iconStyle}>{config.icon}</span>
        </div>
        <div style={contentStyle}>
          <span style={labelStyle}>Overall Status</span>
          <h2 style={{ ...statusTextStyle, color: config.color }}>{config.text}</h2>
        </div>
      </div>

      <div style={statsGridStyle}>
        <StatCard
          label="Total Flags"
          value={totalFlags}
          color={colorSystem.light.textPrimary}
          icon="🏁"
        />
        <StatCard
          label="Critical"
          value={criticalFlags}
          color={colorSystem.medical.error}
          icon="🚨"
        />
        <StatCard
          label="Warning"
          value={warningFlags}
          color={colorSystem.medical.warning}
          icon="⚠️"
        />
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  color,
  icon,
}: {
  label: string;
  value: number;
  color: string;
  icon: string;
}) {
  return (
    <div style={statCardStyle}>
      <span style={statIconStyle}>{icon}</span>
      <div style={statContentStyle}>
        <span style={statLabelStyle}>{label}</span>
        <strong style={{ ...statValueStyle, color }}>{value}</strong>
      </div>
    </div>
  );
}

function getStatusConfig(status: string) {
  switch (status) {
    case 'SAFE_TO_DISPENSE':
      return {
        icon: '✅',
        text: 'Safe to Dispense',
        color: colorSystem.medical.success,
        background: 'rgba(52, 199, 89, 0.1)',
      };
    case 'REQUIRES_REVIEW':
      return {
        icon: '⚠️',
        text: 'Requires Review',
        color: colorSystem.medical.warning,
        background: 'rgba(255, 149, 0, 0.1)',
      };
    case 'DO_NOT_DISPENSE':
      return {
        icon: '🚫',
        text: 'Do Not Dispense',
        color: colorSystem.medical.error,
        background: 'rgba(255, 59, 48, 0.1)',
      };
    default:
      return {
        icon: 'ℹ️',
        text: 'Unknown Status',
        color: colorSystem.light.textSecondary,
        background: 'rgba(120, 158, 196, 0.1)',
      };
  }
}

// Styles
const containerStyle: React.CSSProperties = {
  display: 'grid',
  gap: 16,
  marginBottom: 24,
};

const badgeStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 16,
  padding: 24,
  borderRadius: 16,
  backdropFilter: 'blur(20px)',
};

const iconContainerStyle: React.CSSProperties = {
  width: 64,
  height: 64,
  borderRadius: 16,
  background: 'rgba(255, 255, 255, 0.9)',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  fontSize: 32,
  flexShrink: 0,
};

const iconStyle: React.CSSProperties = {
  display: 'block',
};

const contentStyle: React.CSSProperties = {
  flex: 1,
  display: 'flex',
  flexDirection: 'column',
  gap: 4,
};

const labelStyle: React.CSSProperties = {
  fontSize: 12,
  textTransform: 'uppercase',
  letterSpacing: '0.08em',
  fontWeight: 700,
  color: colorSystem.light.textSecondary,
};

const statusTextStyle: React.CSSProperties = {
  margin: 0,
  fontSize: '1.75rem',
  fontWeight: 700,
};

const statsGridStyle: React.CSSProperties = {
  display: 'grid',
  gridTemplateColumns: 'repeat(3, 1fr)',
  gap: 12,
};

const statCardStyle: React.CSSProperties = {
  display: 'flex',
  alignItems: 'center',
  gap: 12,
  padding: 16,
  background: 'rgba(255, 255, 255, 0.6)',
  backdropFilter: 'blur(20px)',
  borderRadius: 12,
  border: '1px solid rgba(120, 158, 196, 0.2)',
};

const statIconStyle: React.CSSProperties = {
  fontSize: 24,
  flexShrink: 0,
};

const statContentStyle: React.CSSProperties = {
  display: 'flex',
  flexDirection: 'column',
  gap: 2,
};

const statLabelStyle: React.CSSProperties = {
  fontSize: 11,
  textTransform: 'uppercase',
  letterSpacing: '0.05em',
  fontWeight: 600,
  color: colorSystem.light.textSecondary,
};

const statValueStyle: React.CSSProperties = {
  fontSize: '1.25rem',
  fontWeight: 700,
};
