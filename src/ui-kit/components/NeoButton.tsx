import { memo, type ButtonHTMLAttributes, type ReactNode } from 'react';
import styles from './NeoButton.module.css';

type NeoButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type NeoButtonSize = 'sm' | 'md' | 'lg';

export interface NeoButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  children: ReactNode;
  variant?: NeoButtonVariant;
  size?: NeoButtonSize;
  leadingIcon?: ReactNode;
  trailingIcon?: ReactNode;
  loading?: boolean;
  fullWidth?: boolean;
}

function NeoButtonComponent({
  children,
  variant = 'primary',
  size = 'md',
  leadingIcon,
  trailingIcon,
  loading = false,
  fullWidth = false,
  className,
  disabled,
  type = 'button',
  ...props
}: NeoButtonProps) {
  const isDisabled = disabled || loading;
  const classes = `${styles['root']} ${styles[variant]} ${styles[size]} ${fullWidth ? styles['fullWidth'] : ''} ${isDisabled ? styles['disabled'] : ''} ${className || ''}`.trim();

  return (
    <button className={classes} disabled={isDisabled} type={type} {...props}>
      <span className={styles['content']}>
        {loading ? <span className={styles['spinner']} aria-hidden="true" /> : leadingIcon}
        <span>{children}</span>
        {!loading ? trailingIcon : null}
      </span>
    </button>
  );
}

export const NeoButton = memo(NeoButtonComponent);
