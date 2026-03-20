/**
 * Performance Monitoring Service
 * Tracks performance metrics for components and operations
 * Privacy-safe: only tracks timing data, no user-identifying information
 */

import { logger } from '../../utils/logger';

export interface PerformanceMetric {
  name: string;
  duration: number; // milliseconds
  timestamp: string;
  component?: string;
  metadata?: Record<string, unknown>;
}

class PerformanceMonitor {
  private metrics: PerformanceMetric[] = [];
  private maxMetrics = 500;
  private timers: Map<string, number> = new Map();

  /**
   * Start tracking a performance metric
   */
  startTimer(label: string): void {
    this.timers.set(label, performance.now());
  }

  /**
   * End tracking and record the metric
   */
  endTimer(
    label: string,
    component?: string,
    metadata?: Record<string, unknown>
  ): number | null {
    const startTime = this.timers.get(label);
    if (!startTime) {
      logger.warn(`No timer found for label: ${label}`);
      return null;
    }

    const duration = performance.now() - startTime;
    this.timers.delete(label);

    const metric: PerformanceMetric = {
      name: label,
      duration,
      timestamp: new Date().toISOString(),
      component,
      metadata,
    };

    this.metrics.push(metric);

    // Keep only recent metrics
    if (this.metrics.length > this.maxMetrics) {
      this.metrics = this.metrics.slice(-this.maxMetrics);
    }

    return duration;
  }

  /**
   * Measure a function's execution time
   */
  async measure<T>(
    label: string,
    fn: () => Promise<T>,
    component?: string
  ): Promise<T> {
    this.startTimer(label);
    try {
      const result = await fn();
      this.endTimer(label, component);
      return result;
    } catch (error) {
      this.endTimer(label, component, { error: true });
      throw error;
    }
  }

  /**
   * Get average duration for a metric name
   */
  getAverageDuration(name: string): number {
    const matchingMetrics = this.metrics.filter((m) => m.name === name);
    if (matchingMetrics.length === 0) return 0;

    const total = matchingMetrics.reduce((sum, m) => sum + m.duration, 0);
    return total / matchingMetrics.length;
  }

  /**
   * Get all metrics for a component
   */
  getComponentMetrics(component: string): PerformanceMetric[] {
    return this.metrics.filter((m) => m.component === component);
  }

  /**
   * Get all collected metrics
   */
  getMetrics(): PerformanceMetric[] {
    return [...this.metrics];
  }

  /**
   * Get metrics summary
   */
  getSummary(): Record<string, { count: number; avgDuration: number }> {
    const summary: Record<string, { count: number; avgDuration: number }> = {};

    for (const metric of this.metrics) {
      if (!summary[metric.name]) {
        summary[metric.name] = { count: 0, avgDuration: 0 };
      }
      const entry = summary[metric.name];
      if (entry) {
        entry.count += 1;
      }
    }

    for (const name in summary) {
      const entry = summary[name];
      if (entry) {
        entry.avgDuration = this.getAverageDuration(name);
      }
    }

    return summary;
  }

  /**
   * Clear all metrics
   */
  clearMetrics(): void {
    this.metrics = [];
    this.timers.clear();
  }
}

export const performanceMonitor = new PerformanceMonitor();

/**
 * React hook for performance monitoring
 */
export function usePerformanceMonitor(componentName: string) {
  return {
    startTimer: (label: string) => performanceMonitor.startTimer(`${componentName}:${label}`),
    endTimer: (label: string, metadata?: Record<string, unknown>) =>
      performanceMonitor.endTimer(`${componentName}:${label}`, componentName, metadata),
    measure: <T,>(label: string, fn: () => Promise<T>) =>
      performanceMonitor.measure(`${componentName}:${label}`, fn, componentName),
  };
}
