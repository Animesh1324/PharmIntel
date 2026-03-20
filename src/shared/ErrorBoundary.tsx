/**
 * Error Boundary Component
 * Catches React component errors and displays user-friendly error UI
 * Includes error logging and recovery mechanisms
 */

import React, { Component } from 'react';
import { trackErrorOccurrence } from '../features/analytics/analyticsIntegration';
import { errorLogger } from '../features/services/errorLogger';
import { logger } from '../utils/logger';
import styles from './ErrorBoundary.module.css';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  error: Error | null;
  errorCount: number;
}

class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { 
      hasError: false, 
      error: null,
      errorCount: 0 
    };
  }

  static getDerivedStateFromError(error: Error): Partial<ErrorBoundaryState> {
    return { 
      hasError: true, 
      error,
      errorCount: 1
    };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo): void {
    // Log error details for debugging
    logger.error('🔴 ErrorBoundary caught an error:', {
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack,
    });

    // Log to error logger service
    errorLogger.captureReactError(error, errorInfo);

    // Track error in analytics (non-blocking)
    try {
      trackErrorOccurrence(error, 'ErrorBoundary', {
        componentStack: errorInfo.componentStack,
        timestamp: new Date().toISOString(),
      });
    } catch (analyticsError) {
      logger.error('Failed to track error:', { error: analyticsError });
    }
  }

  handleReset = (): void => {
    this.setState({ 
      hasError: false, 
      error: null
    });
  };

  handleReload = (): void => {
    window.location.reload();
  };

  render(): React.ReactNode {
    if (this.state.hasError && this.state.error) {
      return (
        <div className={styles['error-boundary-container']}>
          <div className={styles['error-boundary-card']}>
            <div className={styles['error-boundary-icon-container']}>
              <span className={styles['error-boundary-icon']}>⚠️</span>
            </div>
            
            <h1 className={styles['error-boundary-title']}>Something Went Wrong</h1>
            
            <p className={styles['error-boundary-description']}>
              We encountered an unexpected error. Our team has been notified and we're working on a fix.
            </p>

            {/* Error details (dev mode only) */}
            {import.meta.env.DEV && (
              <details className={styles['error-boundary-details']}>
                <summary className={styles['error-boundary-summary']}>Error Details (Development)</summary>
                <div className={styles['error-boundary-error-message']}>
                  <p><strong>Error:</strong> {this.state.error.message}</p>
                  {this.state.error.stack && (
                    <pre className={styles['error-boundary-stack']}>
                      {this.state.error.stack}
                    </pre>
                  )}
                </div>
              </details>
            )}

            <div className={styles['error-boundary-actions']}>
              <button 
                onClick={this.handleReset}
                className={`${styles['error-boundary-button']} ${styles['error-boundary-button-primary']}`}
              >
                Try Again
              </button>
              
              <button 
                onClick={this.handleReload}
                className={`${styles['error-boundary-button']} ${styles['error-boundary-button-secondary']}`}
              >
                Reload Page
              </button>
            </div>

            <p className={styles['error-boundary-support']}>
              If this problem persists, please contact support or try again later.
            </p>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}

export default ErrorBoundary;
