import type { HTMLAttributes, ReactNode } from 'react';
import styles from './Tabs.module.css';

export interface TabItem {
  id: string;
  label: string;
  badge?: number | string;
  icon?: ReactNode;
  disabled?: boolean;
}

export interface TabsProps extends HTMLAttributes<HTMLDivElement> {
  items: TabItem[];
  value: string;
  onValueChange: (nextValue: string) => void;
  ariaLabel?: string;
  stretch?: boolean;
}

export function Tabs({
  items,
  value,
  onValueChange,
  ariaLabel = 'Tabs',
  stretch = false,
  className,
  ...props
}: TabsProps) {
  return (
    <div className={[styles['root'], className || ''].filter(Boolean).join(' ')} {...props}>
      <div
        className={[styles['list'], stretch ? styles['stretch'] : ''].filter(Boolean).join(' ')}
        role="tablist"
        aria-label={ariaLabel}
      >
        {items.map((item) => {
          const isActive = item.id === value;
          const classes = [
            styles['tab'],
            isActive ? styles['active'] : '',
            item.disabled ? styles['disabled'] : '',
          ]
            .filter(Boolean)
            .join(' ');

          return (
            <button
              key={item.id}
              className={classes}
              disabled={item.disabled}
              onClick={() => onValueChange(item.id)}
              role="tab"
              {/* eslint-disable-next-line jsx-a11y/aria-proptypes */}
              aria-selected={isActive}
              type="button"
            >
              {item.icon}
              <span>{item.label}</span>
              {item.badge !== undefined ? <span className={styles['badge']}>{item.badge}</span> : null}
            </button>
          );
        })}
      </div>
    </div>
  );
}
