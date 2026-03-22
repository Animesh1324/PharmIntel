/**
 * Error Logging Service
 * Centralized error logging with privacy-safe data collection
 * Logs to console in development, can be extended for backend in production
 */

import { logger } from '../../utils/logger';

export interface ErrorLog {
  timestamp: string;
  level: 'error' | 'warning' | 'info';
  message: string;
  context?: string;
  stack?: string;
  metadata?: Record<string, unknown>;
}

class ErrorLogger {
  private logs: ErrorLog[] = [];
  private maxLogs = 100;

  log(
    message: string,
    level: 'error' | 'warning' | 'info' = 'error',
    context?: string,
    metadata?: Record<string, unknown>
  ): void {
    const errorLog: ErrorLog = {
      timestamp: new Date().toISOString(),
      level,
      message,
      context,
      metadata,
    };

    this.logs.push(errorLog);

    // Keep only recent logs
    if (this.logs.length > this.maxLogs) {
      this.logs = this.logs.slice(-this.maxLogs);
    }

    // Log to console in development
    if (import.meta.env.DEV) {
      if (level === 'error') {
        logger.error(`[${context || 'App'}] ${message}`, metadata);
      } else {
        logger.warn(`[${context || 'App'}] ${message}`, metadata);
      }
    }
  }

  error(message: string, context?: string, metadata?: Record<string, unknown>): void {
    this.log(message, 'error', context, metadata);
  }

  warning(message: string, context?: string, metadata?: Record<string, unknown>): void {
    this.log(message, 'warning', context, metadata);
  }

  info(message: string, context?: string, metadata?: Record<string, unknown>): void {
    this.log(message, 'info', context, metadata);
  }

  getLogs(): ErrorLog[] {
    return [...this.logs];
  }

  clearLogs(): void {
    this.logs = [];
  }
}

export const errorLogger = new ErrorLogger();
