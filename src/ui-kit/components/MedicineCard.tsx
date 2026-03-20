import type { HTMLAttributes } from 'react';
import { GlassCard } from './GlassCard';
import { NeoButton } from './NeoButton';
import styles from './MedicineCard.module.css';

type RiskLevel = 'low' | 'medium' | 'high';

export interface UIKitMedicine {
  id: number | string;
  name: string;
  manufacturer: string;
  dosage?: string;
  category?: string;
  segment?: string;
  summary?: string;
  rating?: number;
  priceLabel?: string;
  tags?: string[];
  riskLevel?: RiskLevel;
  trendLabel?: string;
}

export interface MedicineCardProps extends HTMLAttributes<HTMLDivElement> {
  medicine: UIKitMedicine;
  primaryActionLabel?: string;
  secondaryActionLabel?: string;
  favorite?: boolean;
  onPrimaryAction?: (medicineId: UIKitMedicine['id']) => void;
  onSecondaryAction?: (medicineId: UIKitMedicine['id']) => void;
}

const riskClassMap = {
  high: styles['signalHigh'],
  medium: styles['signalMedium'],
  low: styles['signalLow'],
} as const;

export function MedicineCard({
  medicine,
  primaryActionLabel = 'View medicine',
  secondaryActionLabel = 'Add to compare',
  favorite = false,
  onPrimaryAction,
  onSecondaryAction,
  className,
  ...props
}: MedicineCardProps) {
  return (
    <GlassCard
      {...props}
      className={[styles['root'], className || ''].filter(Boolean).join(' ')}
      depth="floating"
      glow={favorite}
      interactive={true}
      padding="lg"
      tone={favorite ? 'accent' : 'default'}
    >
      <div className={styles['header']}>
        <div className={styles['headerCopy']}>
          <span className={styles['eyebrow']}>{medicine.category || 'Therapy'}</span>
          <h3 className={styles['title']}>{medicine.name}</h3>
          <div className={styles['meta']}>
            {medicine.manufacturer ? <span>{medicine.manufacturer}</span> : null}
            {medicine.dosage ? <span>{medicine.dosage}</span> : null}
            {medicine.segment ? <span>{medicine.segment}</span> : null}
          </div>
        </div>
        {medicine.rating !== undefined ? (
          <span className={styles['rating']}>{medicine.rating.toFixed(1)}</span>
        ) : null}
      </div>

      {medicine.summary ? <p className={styles['summary']}>{medicine.summary}</p> : null}

      {medicine.tags && medicine.tags.length > 0 ? (
        <div className={styles['tags']}>
          {medicine.tags.map((tag) => (
            <span key={tag} className={styles['tag']}>
              {tag}
            </span>
          ))}
        </div>
      ) : null}

      <div className={styles['footer']}>
        <div className={styles['signals']}>
          {medicine.trendLabel ? <span className={styles['signal']}>{medicine.trendLabel}</span> : null}
          {medicine.priceLabel ? <span className={styles['signal']}>{medicine.priceLabel}</span> : null}
          {medicine.riskLevel ? (
            <span className={`${styles['signal']} ${riskClassMap[medicine.riskLevel]}`}>
              {medicine.riskLevel} risk
            </span>
          ) : null}
        </div>

        <div className={styles['actions']}>
          <NeoButton
            onClick={() => onPrimaryAction?.(medicine.id)}
            size="sm"
            variant="primary"
          >
            {primaryActionLabel}
          </NeoButton>
          <NeoButton
            onClick={() => onSecondaryAction?.(medicine.id)}
            size="sm"
            variant="secondary"
          >
            {secondaryActionLabel}
          </NeoButton>
        </div>
      </div>
    </GlassCard>
  );
}
