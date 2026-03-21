/**
 * Health Check Monitoring Service
 * Monitors app health, Firebase connectivity, and performance
 */

import { errorLogger } from './errorLogger';

interface WindowWithFirebase extends Window {
  __FIREBASE__?: unknown;
}

interface PerformanceWithMemory extends Performance {
  memory?: {
    usedJSHeapSize: number;
    jsHeapSizeLimit: number;
  };
}

interface HealthCheckResult {
  status: 'healthy' | 'degraded' | 'unhealthy';
  timestamp: Date;
  services: {
    firebase: ServiceStatus;
    database: ServiceStatus;
    storage: ServiceStatus;
    network: ServiceStatus;
  };
  performance: {
    loadTime: number;
    apiResponseTime: number;
    memoryUsage?: number;
  };
  details: string[];
}

interface ServiceStatus {
  status: 'ok' | 'warning' | 'error';
  latency: number;
  message: string;
}

class HealthCheckService {
  private checkInterval = 1000 * 60 * 5; // Check every 5 minutes
  private lastCheckResult: HealthCheckResult | null = null;
  private listeners: ((result: HealthCheckResult) => void)[] = [];
  private performanceMarks: Map<string, number> = new Map();
  private intervalId: number | null = null;

  constructor() {
    this.initializeHealthChecks();
  }

  /**
   * Initialize periodic health checks
   */
  private initializeHealthChecks(): void {
    // Initial check
    this.performHealthCheck();

    // Periodic checks
    this.intervalId = window.setInterval(() => {
      this.performHealthCheck();
    }, this.checkInterval);

    window.addEventListener('beforeunload', () => this.teardown());
  }

  /**
   * Perform comprehensive health check
   */
  async performHealthCheck(): Promise<HealthCheckResult> {
    const startTime = performance.now();

    try {
      const [firebaseStatus, databaseStatus, storageStatus, networkStatus] = await Promise.all([
        this.checkFirebase(),
        this.checkDatabase(),
        this.checkStorage(),
        this.checkNetwork(),
      ]);

      const loadTime = performance.now() - startTime;

      // Determine overall health
      const allStatuses = [firebaseStatus, databaseStatus, storageStatus, networkStatus];
      const hasErrors = allStatuses.some((s) => s.status === 'error');
      const hasWarnings = allStatuses.some((s) => s.status === 'warning');
      const overallStatus: 'healthy' | 'degraded' | 'unhealthy' = hasErrors
        ? 'unhealthy'
        : hasWarnings
          ? 'degraded'
          : 'healthy';

      const result: HealthCheckResult = {
        status: overallStatus,
        timestamp: new Date(),
        services: {
          firebase: firebaseStatus,
          database: databaseStatus,
          storage: storageStatus,
          network: networkStatus,
        },
        performance: {
          loadTime,
          apiResponseTime: firebaseStatus.latency,
          memoryUsage: this.getMemoryUsage(),
        },
        details: this.generateHealthDetails(allStatuses),
      };

      this.lastCheckResult = result;
      this.notifyListeners(result);

      if (overallStatus !== 'healthy') {
        errorLogger.logWarning(`App health: ${overallStatus}`, {
          metadata: { healthCheck: result },
        });
      }

      return result;
    } catch (error) {
      const result: HealthCheckResult = {
        status: 'unhealthy',
        timestamp: new Date(),
        services: {
          firebase: { status: 'error', latency: 0, message: 'Check failed' },
          database: { status: 'error', latency: 0, message: 'Check failed' },
          storage: { status: 'error', latency: 0, message: 'Check failed' },
          network: { status: 'error', latency: 0, message: 'Check failed' },
        },
        performance: {
          loadTime: performance.now() - startTime,
          apiResponseTime: 0,
        },
        details: [`Health check failed: ${error instanceof Error ? error.message : String(error)}`],
      };

      this.lastCheckResult = result;
      this.notifyListeners(result);

      errorLogger.logError(
        error instanceof Error ? error : 'Health check failed',
        { action: 'health_check_error' }
      );

      return result;
    }
  }

  /**
   * Check Firebase connectivity
   */
  private async checkFirebase(): Promise<ServiceStatus> {
    const startTime = performance.now();

    try {
      // Attempt to get Firebase config
      const Firebase = (window as WindowWithFirebase).__FIREBASE__;
      if (!Firebase) {
        return {
          status: 'warning',
          latency: 0,
          message: 'Firebase not initialized',
        };
      }

      const latency = performance.now() - startTime;
      return {
        status: 'ok',
        latency,
        message: 'Firebase connected',
      };
    } catch (error) {
      return {
        status: 'error',
        latency: performance.now() - startTime,
        message: `Firebase error: ${error instanceof Error ? error.message : 'Unknown'}`,
      };
    }
  }

  /**
   * Check database connectivity
   */
  private async checkDatabase(): Promise<ServiceStatus> {
    const startTime = performance.now();

    try {
      // Check if IndexedDB is available
      if (!window.indexedDB) {
        return {
          status: 'warning',
          latency: 0,
          message: 'IndexedDB not available',
        };
      }

      // Try to open database
      const db = await new Promise<IDBDatabase>((resolve, reject) => {
        const request = indexedDB.open('pharmaintel_check');
        const timeout = setTimeout(() => reject(new Error('Database timeout')), 5000);

        request.onerror = () => {
          clearTimeout(timeout);
          reject(request.error);
        };
        request.onsuccess = () => {
          clearTimeout(timeout);
          resolve(request.result);
        };
      });

      db.close();
      const latency = performance.now() - startTime;

      return {
        status: 'ok',
        latency,
        message: 'Database connected',
      };
    } catch (error) {
      return {
        status: 'error',
        latency: performance.now() - startTime,
        message: `Database error: ${error instanceof Error ? error.message : 'Unknown'}`,
      };
    }
  }

  /**
   * Check storage availability
   */
  private async checkStorage(): Promise<ServiceStatus> {
    const startTime = performance.now();

    try {
      // Check localStorage
      const testKey = '_pharmaintel_health_check';
      const testValue = `${Date.now()}`;

      localStorage.setItem(testKey, testValue);
      const retrieved = localStorage.getItem(testKey);
      localStorage.removeItem(testKey);

      if (retrieved !== testValue) {
        return {
          status: 'warning',
          latency: performance.now() - startTime,
          message: 'Storage integrity check failed',
        };
      }

      // Check storage quota if available
      if (navigator.storage && navigator.storage.estimate) {
        const estimate = await navigator.storage.estimate();
        const percentUsed = (estimate.usage! / estimate.quota!) * 100;

        if (percentUsed > 90) {
          return {
            status: 'warning',
            latency: performance.now() - startTime,
            message: `Storage ${percentUsed.toFixed(0)}% full`,
          };
        }
      }

      const latency = performance.now() - startTime;
      return {
        status: 'ok',
        latency,
        message: 'Storage OK',
      };
    } catch (error) {
      return {
        status: 'error',
        latency: performance.now() - startTime,
        message: `Storage error: ${error instanceof Error ? error.message : 'Unknown'}`,
      };
    }
  }

  /**
   * Check network connectivity
   */
  private async checkNetwork(): Promise<ServiceStatus> {
    const startTime = performance.now();

    try {
      // Use navigator.onLine as first check
      if (!navigator.onLine) {
        return {
          status: 'error',
          latency: 0,
          message: 'No network connection',
        };
      }

      // Try a HEAD request to detect actual connectivity
      const response = await fetch('/', { method: 'HEAD', signal: AbortSignal.timeout(5000) });
      const latency = performance.now() - startTime;

      if (response.ok || response.status === 304) {
        return {
          status: 'ok',
          latency,
          message: 'Network OK',
        };
      } else {
        return {
          status: 'warning',
          latency,
          message: `Network response: ${response.status}`,
        };
      }
    } catch (error) {
      return {
        status: 'error',
        latency: performance.now() - startTime,
        message: `Network error: ${error instanceof Error ? error.message : 'Unknown'}`,
      };
    }
  }

  /**
   * Get memory usage if available
   */
  private getMemoryUsage(): number | undefined {
    const perf = performance as PerformanceWithMemory;
    if (perf.memory) {
      return (perf.memory.usedJSHeapSize / perf.memory.jsHeapSizeLimit) * 100;
    }
    return undefined;
  }

  /**
   * Generate human-readable health details
   */
  private generateHealthDetails(statuses: ServiceStatus[]): string[] {
    return statuses
      .filter((s) => s.status !== 'ok')
      .map((s) => s.message);
  }

  /**
   * Get last health check result
   */
  getLastHealthCheck(): HealthCheckResult | null {
    return this.lastCheckResult;
  }

  /**
   * Subscribe to health check updates
   */
  onHealthCheckUpdate(callback: (result: HealthCheckResult) => void): () => void {
    this.listeners.push(callback);

    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter((listener) => listener !== callback);
    };
  }

  /**
   * Notify all listeners
   */
  private notifyListeners(result: HealthCheckResult): void {
    this.listeners.forEach((listener) => listener(result));
  }

  /**
   * Stop background health checks (cleanup for app shutdown/tests)
   */
  teardown(): void {
    if (this.intervalId !== null) {
      clearInterval(this.intervalId);
      this.intervalId = null;
    }
  }

  /**
   * Record performance mark
   */
  recordMark(name: string): void {
    this.performanceMarks.set(name, performance.now());
  }

  /**
   * Measure time between marks
   */
  measureMark(startName: string, endName?: string): number {
    const startTime = this.performanceMarks.get(startName);
    if (!startTime) return 0;

    if (endName) {
      const endTime = this.performanceMarks.get(endName);
      return endTime ? endTime - startTime : 0;
    }

    return performance.now() - startTime;
  }

  /**
   * Get health status as emoji
   */
  getStatusEmoji(): string {
    switch (this.lastCheckResult?.status) {
      case 'healthy':
        return '🟢';
      case 'degraded':
        return '🟡';
      case 'unhealthy':
        return '🔴';
      default:
        return '⚪';
    }
  }
}

export const healthCheckService = new HealthCheckService();
export type { HealthCheckResult, ServiceStatus };
