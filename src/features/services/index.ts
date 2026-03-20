/**
 * Services Module Index
 * Centralized exports for all application services
 */

export { errorLogger } from './errorLogger';
export type { ErrorLog, ErrorContext } from './errorLogger';

export { healthCheckService } from './healthCheckService';
export type { HealthCheckResult } from './healthCheckService';

export { updateNotificationService } from './updateNotificationService';

export * from './localStorageService';

export * from './aiInsights';
export * from './marketIntelligence';
