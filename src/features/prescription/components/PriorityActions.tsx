/**
 * Priority Actions Component
 * Displays urgent actions that need to be taken
 */

// @ts-expect-error - JS module
import { GlassCard } from '../../../ui/index.js';
import styles from './PriorityActions.module.css';

interface PriorityActionsProps {
  actions: string[];
  onActionClick?: (action: string, index: number) => void;
}

export default function PriorityActions({ actions, onActionClick }: PriorityActionsProps) {
  if (!actions || actions.length === 0) {
    return null;
  }

  return (
    <GlassCard glow={true} className={styles['card']}>
      <div className={styles['header']}>
        <span className={styles['icon']}>🎯</span>
        <h3 className={styles['title']}>Priority Actions</h3>
      </div>

      <p className={styles['description']}>
        The following actions must be completed before dispensing this prescription:
      </p>

      <div className={styles['actionsList']}>
        {actions.map((action, index) => (
          <div
            key={index}
            className={styles['actionItem']}
            onClick={() => onActionClick?.(action, index)}
          >
            <div className={styles['actionNumber']}>{index + 1}</div>
            <p className={styles['actionText']}>{action}</p>
            {onActionClick && <span className={styles['actionArrow']}>→</span>}
          </div>
        ))}
      </div>
    </GlassCard>
  );
}
