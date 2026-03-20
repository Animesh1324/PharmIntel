/**
 * Centralized Error Logging Service
 * Handles all application errors with logging, monitoring, and user feedback
 */

interface ErrorContext {
  userId?: string;
  userEmail?: string;
  page?: string;
  action?: string;
  metadata?: Record<string, unknown>;
  timestamp?: Date;
}

interface ErrorLog {
  id: string;
  message: string;
  stack?: string;
  level: 'error' | 'warning' | 'info';
  context?: ErrorContext;
  timestamp: Date;
}

class ErrorLogger {
  private logs: ErrorLog[] = [];
  private maxLogs = 100;
  private isDevelopment = import.meta.env.DEV;

  /**
   * Log an error to the service
   */
  logError(
    error: Error | string,
    context?: ErrorContext,
    level: 'error' | 'warning' | 'info' = 'error'
  ): string {
    const errorId = this.generateId();
    const errorLog: ErrorLog = {
      id: errorId,
      message: error instanceof Error ? error.message : String(error),
      stack: error instanceof Error ? error.stack : undefined,
      level,
      context: {
        ...context,
        timestamp: new Date(),
      },
      timestamp: new Date(),
    };

    this.logs.push(errorLog);

    // Keep only recent logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // Log to console in development
    if (this.isDevelopment) {
      console.group(`[${level.toUpperCase()}] ${errorLog.message}`);
      console.error('ID:', errorId);
      if (errorLog.stack) console.error('Stack:', errorLog.stack);
      if (context) console.error('Context:', context);
      console.groupEnd();
    }

    // Send to remote logging (Firebase or external service)
    this.sendToRemote(errorLog);

    return errorId;
  }

  /**
   * Log a warning
   */
  logWarning(message: string, context?: ErrorContext): string {
    return this.logError(message, context, 'warning');
  }

  /**
   * Log info message
   */
  logInfo(message: string, context?: ErrorContext): string {
    return this.logError(message, context, 'info');
  }

  /**
   * Capture React Error Boundary errors
   */
  captureReactError(error: Error, errorInfo: { componentStack?: string | null }, userId?: string): string {
    return this.logError(error, {
      userId,
      action: 'React Error Boundary',
      metadata: {
        componentStack: errorInfo.componentStack || 'No component stack available',
      },
    });
  }

  /**
   * Capture unhandled promise rejections
   */
  captureUnhandledRejection(reason: unknown): string {
    const error = reason instanceof Error ? reason : new Error(String(reason));
    return this.logError(error, {
      action: 'Unhandled Promise Rejection',
    });
  }

  /**
   * Get all logs
   */
  getLogs(): ErrorLog[] {
    return [...this.logs];
  }

  /**
   * Get logs of specific level
   */
  getLogsByLevel(level: 'error' | 'warning' | 'info'): ErrorLog[] {
    return this.logs.filter((log) => log.level === level);
  }

  /**
   * Clear all logs
   */
  clearLogs(): void {
    this.logs = [];
  }

  /**
   * Export logs as JSON
   */
  exportLogs(): string {
    return JSON.stringify(this.logs, null, 2);
  }

  /**
   * Send error to Firebase or external logging service
   * @private
   */
  private sendToRemote(errorLog: ErrorLog): void {
    // Firebase Crashlytics integration (when Firebase is initialized)
    try {
      const win = window as Window & { __FIREBASE__?: { analytics?: { logEvent: (name: string, data: Record<string, unknown>) => void } } };
      const Firebase = win.__FIREBASE__;
      if (Firebase && Firebase.analytics) {
        Firebase.analytics?.logEvent('app_error', {
          error_id: errorLog.id,
          error_message: errorLog.message,
          error_level: errorLog.level,
          page: errorLog.context?.page,
          user_id: errorLog.context?.userId,
        });
      }
    } catch {
      // Silently fail if Firebase not available
    }

    // In production, you could send to:
    // - Sentry: window.Sentry?.captureException(errorLog)
    // - LogRocket: window.LogRocket?.captureException(errorLog)
    // - Custom backend API
  }

  /**
   * Generate unique ID for error tracking
   * @private
   */
  private generateId(): string {
    return `ERR-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Get stats about logged errors
   */
  getStats(): {
    total: number;
    errors: number;
    warnings: number;
    info: number;
  } {
    return {
      total: this.logs.length,
      errors: this.logs.filter((l) => l.level === 'error').length,
      warnings: this.logs.filter((l) => l.level === 'warning').length,
      info: this.logs.filter((l) => l.level === 'info').length,
    };
  }

  /**
   * Backward-compatible error method (old API)
   * Maintains compatibility with existing code
   */
  error(message: string, context?: string, metadata?: Record<string, unknown>): string {
    return this.logError(message, {
      page: context,
      metadata,
    });
  }

  /**
   * Backward-compatible warning method (old API)
   * Maintains compatibility with existing code
   */
  warning(message: string, context?: string, metadata?: Record<string, unknown>): string {
    return this.logWarning(message, {
      page: context,
      metadata,
    });
  }

  /**
   * Backward-compatible info method (old API)
   * Maintains compatibility with existing code
   */
  info(message: string, context?: string, metadata?: Record<string, unknown>): string {
    return this.logInfo(message, {
      page: context,
      metadata,
    });
  }
}

// Create singleton instance
export const errorLogger = new ErrorLogger();

// Export for use in error boundaries and global error handlers
export type { ErrorLog, ErrorContext };
