import React from 'react';
import { GlassCard } from '../ui-kit';
import styles from './LoadingPlaceholder.module.css';

const LoadingPlaceholder: React.FC = () => (
  <GlassCard
    className={styles['root']}
    depth="surface"
    padding="lg"
    role="status"
    aria-live="polite"
  >
    <span className={styles['badge']}>Loading</span>
    <div className={styles['lineLg']} aria-hidden="true" />
    <div className={styles['lineMd']} aria-hidden="true" />
    <div className={styles['lineMd']} aria-hidden="true" />
    <div className={styles['cardGrid']} aria-hidden="true">
      <div className={styles['card']} />
      <div className={styles['card']} />
    </div>
    <span className={styles['srOnly']}>Loading content</span>
  </GlassCard>
);

export default LoadingPlaceholder;
