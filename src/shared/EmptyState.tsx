import React from 'react';
import { GlassCard } from '../ui-kit';
import styles from './EmptyState.module.css';

interface EmptyStateProps {
  message: string;
  title?: string;
}

const EmptyState: React.FC<EmptyStateProps> = ({ message, title }) => (
  <GlassCard
    className={styles['root']}
    depth="surface"
    padding="lg"
    role="status"
    aria-live="polite"
  >
    <div className={styles['icon']} aria-hidden="true" />
    <div className={styles['copy']}>
      {title ? <h3 className={styles['title']}>{title}</h3> : null}
      <p className={styles['message']}>{message}</p>
    </div>
  </GlassCard>
);

export default EmptyState;
