/**
 * Check Panel Component
 * Reusable component for displaying each of the 6 safety checks
 */

/* eslint-disable jsx-a11y/aria-proptypes */
import React, { useState } from 'react';
// @ts-expect-error - JS module
import { GlassCard } from '../../../ui/index.js';
import FindingCard from './FindingCard';
import styles from './CheckPanel.module.css';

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
  const statusClass = {
    critical: styles.statusCritical,
    warning: styles.statusWarning,
    clear: styles.statusClear,
  }[status] || styles.statusClear;

  return (
    <GlassCard
      glow={status !== 'clear'}
      className={`${styles.card} ${statusClass}`}
      style={{ border: `2px solid ${statusConfig.color}` }}
    >
      <div className={styles.header} onClick={() => setIsExpanded(!isExpanded)}>
        <div className={styles.checkNumber}>{checkNumber}</div>
        <span className={styles.icon}>{icon}</span>
        <div className={styles.titleWrap}>
          <h3 className={styles.title}>{title}</h3>
          <span className={styles.badge}>{statusConfig.label}</span>
        </div>
        <button
          className={styles.expand}
          {/* eslint-disable-next-line jsx-a11y/aria-proptypes */}
          aria-expanded={isExpanded}
        >
          {isExpanded ? '▼' : '▶'}
        </button>
      </div>

      <p className={styles.summary}>{summary}</p>

      {isExpanded && findings.length > 0 && (
        <div className={styles.findings}>
          <div className={styles.findingsDivider} />
          <h4 className={styles.findingsTitle}>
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
        <div className={styles.noFindings}>
          <span className={styles.noFindingsIcon}>✅</span>
          <p className={styles.noFindingsText}>No issues found in this check</p>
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
        color: '#ff3b30',
        background: 'rgba(255, 59, 48, 0.1)',
      };
    case 'warning':
      return {
        label: 'Warnings Found',
        color: '#ff9500',
        background: 'rgba(255, 149, 0, 0.1)',
      };
    case 'clear':
    default:
      return {
        label: 'All Clear',
        color: '#34c759',
        background: 'rgba(52, 199, 89, 0.1)',
      };
  }
}
