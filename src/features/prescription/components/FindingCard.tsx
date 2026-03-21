/**
 * FindingCard Component
 * Displays a single risk finding with details and actions
 */
/* eslint-disable @typescript-eslint/no-explicit-any */

import React from 'react';
// @ts-expect-error - JS module
import { GlassCard } from '../../../ui/index.js';
import styles from './FindingCard.module.css';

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
  const severityClass = {
    critical: styles.severityCritical,
    warning: styles.severityWarning,
    info: styles.severityInfo,
    clear: styles.severityClear,
  }[severity] || styles.severityInfo;

  return (
    <GlassCard className={`${styles.card} ${severityClass}`}>
      <div className={styles.header}>
        <div className={styles.icon}>{severityConfig.icon}</div>
        <div className={styles.headerText}>
          <h4 className={styles.title}>{title}</h4>
          <span className={styles.badge}>{severityConfig.label}</span>
        </div>
      </div>

      <p className={styles.detail}>{detail}</p>

      {metadata && metadata.length > 0 && (
        <div className={styles.metadata}>
          {metadata.map((item, index) => (
            <div key={index} className={styles.metadataItem}>
              <span className={styles.metadataLabel}>{item.label}:</span>
              <span className={styles.metadataValue}>{item.value}</span>
            </div>
          ))}
        </div>
      )}

      {recommendation && (
        <div className={styles.recommendation}>
          <strong className={styles.recommendationTitle}>Recommendation:</strong>
          <p className={styles.recommendationText}>{recommendation}</p>
        </div>
      )}

      {action && (
        <button onClick={action.onClick} className={styles.actionButton}>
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
        color: '#ff3b30',
        background: 'rgba(255, 59, 48, 0.1)',
      };
    case 'warning':
      return {
        icon: '⚠️',
        label: 'Warning',
        color: '#ff9500',
        background: 'rgba(255, 149, 0, 0.1)',
      };
    case 'info':
      return {
        icon: 'ℹ️',
        label: 'Info',
        color: '#2f93ff',
        background: 'rgba(47, 147, 255, 0.1)',
      };
    case 'clear':
    default:
      return {
        icon: '✅',
        label: 'Clear',
        color: '#34c759',
        background: 'rgba(52, 199, 89, 0.1)',
      };
  }
}
