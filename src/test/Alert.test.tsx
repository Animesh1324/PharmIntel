import { describe, it, expect, vi } from 'vitest';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { Alert, AlertSuccess, AlertError, AlertWarning, AlertInfo } from '../shared/Alert';

describe('Alert Component', () => {
  it('should render alert with message', () => {
    render(<Alert>This is an alert</Alert>);
    expect(screen.getByText('This is an alert')).toBeInTheDocument();
  });

  it('should display title when provided', () => {
    render(<Alert title="Alert Title">Message</Alert>);
    expect(screen.getByText('Alert Title')).toBeInTheDocument();
  });

  it('should apply variant classes', () => {
    const { container } = render(<Alert variant="error">Error message</Alert>);
    const alert = container.querySelector('.alert--error');
    expect(alert).toBeInTheDocument();
  });

  it('should render dismiss button when isDismissible is true', () => {
    render(
      <Alert isDismissible={true} onDismiss={vi.fn()}>
        Dismissible alert
      </Alert>
    );
    expect(screen.getByLabelText('Dismiss alert')).toBeInTheDocument();
  });

  it('should call onDismiss when close button is clicked', async () => {
    const handleDismiss = vi.fn();
    render(
      <Alert isDismissible={true} onDismiss={handleDismiss}>
        Alert
      </Alert>
    );

    const closeButton = screen.getByLabelText('Dismiss alert');
    await userEvent.click(closeButton);

    expect(handleDismiss).toHaveBeenCalledTimes(1);
  });

  it('should render custom icon when provided', () => {
    render(
      <Alert icon={<span data-testid="custom-icon">🎯</span>}>
        Custom icon alert
      </Alert>
    );
    expect(screen.getByTestId('custom-icon')).toBeInTheDocument();
  });

  it('should have proper accessibility attributes', () => {
    const { container } = render(<Alert variant="error">Error</Alert>);
    const alert = container.querySelector('[role="alert"]');
    expect(alert).toHaveAttribute('aria-live', 'assertive');
  });

  it('should have polite aria-live for non-error variants', () => {
    const { container } = render(<Alert variant="info">Info</Alert>);
    const alert = container.querySelector('[role="alert"]');
    expect(alert).toHaveAttribute('aria-live', 'polite');
  });
});

describe('Alert Convenience Components', () => {
  it('should render AlertSuccess with success variant', () => {
    const { container } = render(<AlertSuccess>Success!</AlertSuccess>);
    expect(container.querySelector('.alert--success')).toBeInTheDocument();
  });

  it('should render AlertError with error variant', () => {
    const { container } = render(<AlertError>Error!</AlertError>);
    expect(container.querySelector('.alert--error')).toBeInTheDocument();
  });

  it('should render AlertWarning with warning variant', () => {
    const { container } = render(<AlertWarning>Warning!</AlertWarning>);
    expect(container.querySelector('.alert--warning')).toBeInTheDocument();
  });

  it('should render AlertInfo with info variant', () => {
    const { container } = render(<AlertInfo>Info!</AlertInfo>);
    expect(container.querySelector('.alert--info')).toBeInTheDocument();
  });
});
