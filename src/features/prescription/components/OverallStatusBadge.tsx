/**
 * Overall Status Badge Component
 * Displays the overall analysis status with visual feedback
 */

import styles from './OverallStatusBadge.module.css';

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
  const statusClass = {
    SAFE_TO_DISPENSE: styles['statusSafe'],
    REQUIRES_REVIEW: styles['statusReview'],
    DO_NOT_DISPENSE: styles['statusStop'],
  }[status] || styles['statusReview'];

  return (
    <div className={styles['container']}>
      <div className={`${styles['badge']} ${statusClass}`}>
        <div className={styles['iconContainer']}>
          <span className={styles['icon']}>{config.icon}</span>
        </div>
        <div className={styles['content']}>
          <span className={styles['label']}>Overall Status</span>
          <h2 className={styles['statusText']}>{config.text}</h2>
        </div>
      </div>

      <div className={styles['statsGrid']}>
        <StatCard
          label="Total Flags"
          value={totalFlags}
          variant="total"
          icon="🏁"
        />
        <StatCard
          label="Critical"
          value={criticalFlags}
          variant="critical"
          icon="🚨"
        />
        <StatCard
          label="Warning"
          value={warningFlags}
          variant="warning"
          icon="⚠️"
        />
      </div>
    </div>
  );
}

function StatCard({
  label,
  value,
  variant,
  icon,
}: {
  label: string;
  value: number;
  variant: 'total' | 'critical' | 'warning';
  icon: string;
}) {
  const valueClass = {
    total: styles['statValueNeutral'],
    critical: styles['statValueCritical'],
    warning: styles['statValueWarning'],
  }[variant] || styles['statValueNeutral'];

  return (
    <div className={styles['statCard']}>
      <span className={styles['statIcon']}>{icon}</span>
      <div className={styles['statContent']}>
        <span className={styles['statLabel']}>{label}</span>
        <strong className={`${styles['statValue']} ${valueClass}`}>{value}</strong>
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
        color: '#34c759',
        background: 'rgba(52, 199, 89, 0.1)',
      };
    case 'REQUIRES_REVIEW':
      return {
        icon: '⚠️',
        text: 'Requires Review',
        color: '#ff9500',
        background: 'rgba(255, 149, 0, 0.1)',
      };
    case 'DO_NOT_DISPENSE':
      return {
        icon: '🚫',
        text: 'Do Not Dispense',
        color: '#ff3b30',
        background: 'rgba(255, 59, 48, 0.1)',
      };
    default:
      return {
        icon: 'ℹ️',
        text: 'Unknown Status',
        color: '#475569',
        background: 'rgba(120, 158, 196, 0.1)',
      };
  }
}
