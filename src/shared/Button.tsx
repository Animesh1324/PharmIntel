import React, { type ButtonHTMLAttributes, type ReactNode } from 'react';

// CSS is imported separately to avoid test environment issues
// Import Button.css in your application's main.tsx or App.tsx file
// import '../styles/Button.css';

export type ButtonVariant = 'primary' | 'secondary' | 'danger' | 'success' | 'outline';
export type ButtonSize = 'sm' | 'md' | 'lg';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: ButtonVariant;
  size?: ButtonSize;
  isLoading?: boolean;
  isFullWidth?: boolean;
  icon?: ReactNode;
  iconPosition?: 'left' | 'right';
}

/**
 * Reusable Button Component
 * Supports multiple variants, sizes, loading states, and icons
 */
export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  (
    {
      variant = 'primary',
      size = 'md',
      isLoading = false,
      isFullWidth = false,
      icon,
      iconPosition = 'left',
      disabled,
      className,
      children,
      ...props
    },
    ref
  ) => {
    const buttonClasses = [
      'btn',
      `btn--${variant}`,
      `btn--${size}`,
      isFullWidth && 'btn--full-width',
      isLoading && 'btn--loading',
      disabled && 'btn--disabled',
      className,
    ]
      .filter(Boolean)
      .join(' ');

    return (
      <button
        ref={ref}
        className={buttonClasses}
        disabled={disabled || isLoading}
        {...props}
      >
        {icon && iconPosition === 'left' && <span className="btn__icon btn__icon--left">{icon}</span>}
        <span className="btn__content">{isLoading ? 'Loading...' : children}</span>
        {icon && iconPosition === 'right' && <span className="btn__icon btn__icon--right">{icon}</span>}
      </button>
    );
  }
);

Button.displayName = 'Button';

export default Button;
