/**
 * Centralized Logger Service
 * Replaces console.log with structured logging
 */

type LogLevel = 'debug' | 'info' | 'warn' | 'error';

interface LogContext {
  [key: string]: unknown;
}

class Logger {
  private isDevelopment: boolean;
  private isProduction: boolean;

  constructor() {
    this.isDevelopment = import.meta.env.DEV;
    this.isProduction = import.meta.env.PROD;
  }

  /**
   * Debug level logging (development only)
   */
  debug(message: string, context?: LogContext): void {
    if (this.isDevelopment) {
      console.debug(`[DEBUG] ${message}`, context || '');
    }
  }

  /**
   * Info level logging
   */
  info(message: string, context?: LogContext): void {
    if (this.isDevelopment) {
      console.log(`[INFO] ${message}`, context || '');
    }
    // In production, send to logging service (Sentry, etc.)
    if (this.isProduction) {
      this.sendToService('info', message, context);
    }
  }

  /**
   * Warning level logging
   */
  warn(message: string, context?: LogContext): void {
    console.warn(`[WARN] ${message}`, context || '');
    if (this.isProduction) {
      this.sendToService('warn', message, context);
    }
  }

  /**
   * Error level logging
   */
  error(message: string, context?: LogContext): void {
    console.error(`[ERROR] ${message}`, context || '');
    if (this.isProduction) {
      this.sendToService('error', message, context);
    }
  }

  /**
   * Send logs to external service in production
   */
  private sendToService(level: LogLevel, message: string, context?: LogContext): void {
    // TODO: Integrate with Sentry or other logging service
    // For now, just store in browser (could send to backend)
    try {
      const logEntry = {
        level,
        message,
        context,
        timestamp: new Date().toISOString(),
        userAgent: navigator.userAgent,
        url: window.location.href,
      };

      // Store in localStorage for debugging (limit to 100 entries)
      const logs = this.getStoredLogs();
      logs.push(logEntry);
      if (logs.length > 100) {
        logs.shift(); // Remove oldest
      }
      localStorage.setItem('pharma_logs', JSON.stringify(logs));
    } catch (error) {
      // Fail silently
      console.error('Failed to store log', error);
    }
  }

  /**
   * Get stored logs (for debugging)
   */
  getStoredLogs(): unknown[] {
    try {
      const stored = localStorage.getItem('pharma_logs');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  }

  /**
   * Clear stored logs
   */
  clearStoredLogs(): void {
    localStorage.removeItem('pharma_logs');
  }
}

// Export singleton instance
export const logger = new Logger();

// Export for testing
export { Logger };
