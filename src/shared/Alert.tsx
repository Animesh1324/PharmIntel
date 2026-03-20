import React, { type ReactNode } from 'react';

export type AlertVariant = 'success' | 'error' | 'warning' | 'info';

export interface AlertProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: AlertVariant;
  title?: string;
  children: ReactNode;
  isDismissible?: boolean;
  onDismiss?: () => void;
  icon?: ReactNode;
}

const defaultIcons: Record<AlertVariant, string> = {
  success: '✓',
  error: '✕',
  warning: '⚠',
  info: 'ℹ',
};

/**
 * Alert Component
 * Displays success, error, warning, and info messages
 */
export const Alert: React.FC<AlertProps> = ({
  variant = 'info',
  title,
  children,
  isDismissible = false,
  onDismiss,
  icon,
  className,
  ...props
}) => {
  const alertClasses = [
    'alert',
    `alert--${variant}`,
    isDismissible && 'alert--dismissible',
    className,
  ]
    .filter(Boolean)
    .join(' ');

  return (
    <div
      className={alertClasses}
      role="alert"
      aria-live={variant === 'error' ? 'assertive' : 'polite'}
      {...props}
    >
      <div className="alert__content">
        {icon ? (
          <span className="alert__icon">{icon}</span>
        ) : (
          <span className="alert__icon">{defaultIcons[variant]}</span>
        )}
        <div className="alert__message">
          {title && <h4 className="alert__title">{title}</h4>}
          <p className="alert__text">{children}</p>
        </div>
      </div>
      {isDismissible && onDismiss && (
        <button
          type="button"
          className="alert__close"
          onClick={onDismiss}
          aria-label="Dismiss alert"
        >
          ✕
        </button>
      )}
    </div>
  );
};

Alert.displayName = 'Alert';

export const AlertSuccess: React.FC<Omit<AlertProps, 'variant'>> = (props) => (
  <Alert variant="success" {...props} />
);

export const AlertError: React.FC<Omit<AlertProps, 'variant'>> = (props) => (
  <Alert variant="error" {...props} />
);

export const AlertWarning: React.FC<Omit<AlertProps, 'variant'>> = (props) => (
  <Alert variant="warning" {...props} />
);

export const AlertInfo: React.FC<Omit<AlertProps, 'variant'>> = (props) => (
  <Alert variant="info" {...props} />
);

export default Alert;
