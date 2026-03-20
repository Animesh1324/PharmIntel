import type { HTMLAttributes, MouseEvent, ReactNode } from 'react';
import styles from './BottomNav.module.css';

export interface BottomNavItem {
  id: string;
  label: string;
  icon?: ReactNode;
  href?: string;
  badge?: number | string;
  disabled?: boolean;
}

export interface BottomNavProps extends Omit<HTMLAttributes<HTMLElement>, 'onChange'> {
  items: BottomNavItem[];
  activeId: string;
  onChange?: (nextValue: string) => void;
  ariaLabel?: string;
}

function renderFallbackIcon(label: string) {
  return label.slice(0, 2).toUpperCase();
}

export function BottomNav({
  items,
  activeId,
  onChange,
  ariaLabel = 'Bottom navigation',
  className,
  ...props
}: BottomNavProps) {
  return (
    <nav className={[styles['root'], className || ''].filter(Boolean).join(' ')} aria-label={ariaLabel} {...props}>
      <div className={styles['shell']}>
        <div className={styles['list']}>
          {items.map((item) => {
            const isActive = item.id === activeId;
            const classes = [styles['item'], isActive ? styles['active'] : '']
              .filter(Boolean)
              .join(' ');

            const handleClick = (event: MouseEvent<HTMLAnchorElement | HTMLButtonElement>) => {
              if (item.disabled) {
                event.preventDefault();
                return;
              }

              onChange?.(item.id);
            };

            const sharedContent = (
              <>
                <span className={styles['iconBubble']} aria-hidden="true">
                  {item.icon || renderFallbackIcon(item.label)}
                </span>
                <span className={styles['label']}>{item.label}</span>
                {item.badge !== undefined ? <span className={styles['badge']}>{item.badge}</span> : null}
              </>
            );

            if (item.href) {
              return (
                <a
                  key={item.id}
                  className={classes}
                  href={item.disabled ? undefined : item.href}
                  onClick={handleClick}
                >
                  {sharedContent}
                </a>
              );
            }

            return (
              <button
                key={item.id}
                className={classes}
                disabled={item.disabled}
                onClick={handleClick}
                type="button"
              >
                {sharedContent}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}
