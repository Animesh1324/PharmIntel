import React, { memo, type InputHTMLAttributes, type ReactNode } from 'react';

export interface FormFieldProps {
  label?: string;
  error?: string;
  hint?: string;
  isRequired?: boolean;
  children: ReactNode;
}

export interface FormInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  isRequired?: boolean;
}

/**
 * Form Field Wrapper Component
 * Handles label, error messages, and hint text
 */
const FormFieldComponent: React.FC<FormFieldProps> = ({
  label,
  error,
  hint,
  isRequired,
  children,
}) => {
  return (
    <div className="form-field">
      {label && (
        <label className="form-field__label">
          {label}
          {isRequired && <span className="form-field__required">*</span>}
        </label>
      )}
      <div className="form-field__input-wrapper">{children}</div>
      {hint && !error && <p className="form-field__hint">{hint}</p>}
      {error && <p className="form-field__error">{error}</p>}
    </div>
  );
};

export const FormField = memo(FormFieldComponent);

/**
 * Form Input Component
 * Combines input with label and error handling
 */
const FormInputComponent = React.forwardRef<HTMLInputElement, FormInputProps>(
  ({ label, error, hint, isRequired, className, ...props }, ref) => {
    const inputClasses = `form-input ${error ? 'form-input--error' : ''} ${className || ''}`.trim();
    return (
      <FormField label={label} error={error} hint={hint} isRequired={isRequired}>
        <input
          ref={ref}
          className={inputClasses}
          aria-describedby={error ? `${props.id}-error` : hint ? `${props.id}-hint` : undefined}
          {...props}
        />
      </FormField>
    );
  }
);

FormInputComponent.displayName = 'FormInput';

export const FormInput = memo(FormInputComponent);

/**
 * Form Wrapper Component
 * Provides consistent form styling and structure
 */
export interface FormProps extends React.FormHTMLAttributes<HTMLFormElement> {
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
}

const FormComponent: React.FC<FormProps> = ({ className, children, ...props }) => {
  const formClasses = `form ${className || ''}`.trim();
  return (
    <form className={formClasses} {...props}>
      {children}
    </form>
  );
};

FormComponent.displayName = 'Form';

export const Form = memo(FormComponent);

export default Form;
