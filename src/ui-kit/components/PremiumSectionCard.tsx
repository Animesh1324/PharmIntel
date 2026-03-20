import React from 'react';
import { GlassCard } from './GlassCard';
import { NeoButton } from './NeoButton';
import styles from './PremiumSectionCard.module.css';

export interface PremiumSectionCardProps {
  title: string;
  description: string;
  icon: string;
  ctaLabel: string;
  onAction: () => void;
}

export const PremiumSectionCard: React.FC<PremiumSectionCardProps> = ({
  title,
  description,
  icon,
  ctaLabel,
  onAction,
}) => {
  return (
    <GlassCard className={styles['root']} padding="lg" interactive={true}>
      <div className={styles['icon']} aria-hidden="true">
        {icon}
      </div>
      <h2 className={styles['title']}>{title}</h2>
      <p className={styles['description']}>{description}</p>
      <NeoButton onClick={onAction}>{ctaLabel}</NeoButton>
    </GlassCard>
  );
};

