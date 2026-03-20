/**
 * Analytics Integration Module
 * Integrates analytics tracking into various features throughout the app
 */

import { logger } from '../../utils/logger';
import { analyticsService } from './analyticsService';
import { cachedFetch, type FetchOptions } from '../utils/cachedFetch';
import { generateCacheKey, requestCache } from '../utils/requestCache';

/**
 * Track search interaction
 */
export function trackSearchAnalytics(
  query: string,
  resultCount: number,
  durationMs: number,
  success = true
) {
  try {
    analyticsService.trackSearch(query, resultCount, durationMs, success);
  } catch (error) {
    logger.warn('Failed to track search analytics:', { error });
  }
}

/**
 * Track feature view
 */
export function trackFeatureView(featureName: string, metadata?: Record<string, unknown>) {
  try {
    analyticsService.trackEvent('view', featureName, metadata || {});
  } catch (error) {
    logger.warn('Failed to track feature view:', { error });
  }
}

/**
 * Track user interaction
 */
export function trackUserInteraction(
  action: string,
  target: string,
  metadata?: Record<string, unknown>
) {
  try {
    analyticsService.trackEvent('click', target, {
      action,
      ...metadata,
    });
  } catch (error) {
    logger.warn('Failed to track user interaction:', { error });
  }
}

/**
 * Track error occurrence
 */
export function trackErrorOccurrence(
  error: Error | string,
  context?: string,
  metadata?: Record<string, unknown>
) {
  try {
    const errorMsg = typeof error === 'string' ? error : error.message;
    analyticsService.trackEvent('error', context || 'unknown', {
      error: errorMsg,
      ...metadata,
    });
  } catch (err) {
    logger.warn('Failed to track error:', { error: err });
  }
}

/**
 * Track API call with cache metrics
 */
export async function trackAPICall<T>(
  url: string,
  options: FetchOptions = {}
): Promise<{ data: T; cached: boolean; duration: number }> {
  const startTime = performance.now();
  const method = options.method ?? 'GET';
  const cacheEnabled = options.cache?.enabled !== false && method === 'GET';
  const cacheKey = cacheEnabled ? generateCacheKey(url, options.params) : null;
  const cachedBeforeRequest = cacheKey ? requestCache.get<T>(cacheKey) !== null : false;
  
  try {
    const data = await cachedFetch<T>(url, options);
    const duration = performance.now() - startTime;
    
    analyticsService.trackEvent('feature-use', 'api-call', {
      url,
      cached: cachedBeforeRequest,
      duration: Math.round(duration),
    });
    
    return { data, cached: cachedBeforeRequest, duration: Math.round(duration) };
  } catch (error) {
    const duration = performance.now() - startTime;
    trackErrorOccurrence(
      error instanceof Error ? error : new Error(String(error)),
      'api-call',
      { url, duration: Math.round(duration) }
    );
    throw error;
  }
}

/**
 * Performance monitoring wrapper
 */
export function withPerformanceTracking< FN extends (...args: unknown[]) => Promise<unknown>>(
  fn: FN,
  name: string
): FN {
  return (async (...args: unknown[]) => {
    const startTime = performance.now();
    try {
      const result = await fn(...args);
      const duration = performance.now() - startTime;
      
      analyticsService.trackPerformance(name, {
        loadTime: Math.round(duration),
        renderTime: 0,
        cacheHitRate: 0,
      });
      
      return result;
    } catch (error) {
      const duration = performance.now() - startTime;
      trackErrorOccurrence(
        error instanceof Error ? error : new Error(String(error)),
        name,
        {
          performanceTracking: true,
          duration: Math.round(duration),
        }
      );
      throw error;
    }
  }) as FN;
}

/**
 * Create a behavior pattern tracker
 */
export function createBehaviorTracker(initialPath: string[] = []) {
  const path = [...initialPath];
  const startTime = Date.now();

  return {
    addStep: (step: string) => {
      path.push(step);
    },
    complete: (success = true) => {
      const duration = Date.now() - startTime;
      analyticsService.trackBehaviorPattern(path, duration, success);
    },
    getPath: () => [...path],
  };
}

/**
 * Monitor cache effectiveness
 */
export function getCacheMetrics() {
  const snapshot = analyticsService.getAnalyticsSnapshot();
  const searchMetrics = snapshot.search;
  const perfMetrics = snapshot.performance;

  return {
    searchSuccessRate: searchMetrics.successRate,
    avgSearchTime: searchMetrics.averageSearchTime,
    cacheHitRate: perfMetrics.averageCacheHitRate,
    totalMetrics: {
      searches: snapshot.usage.totalSearches,
      features: snapshot.usage.totalFeatureViews,
      errors: snapshot.usage.totalErrors,
    },
  };
}

/**
 * Export session analytics
 */
export function exportSessionAnalytics() {
  return analyticsService.exportData();
}

/**
 * Clear all analytics data
 */
export function clearAnalytics() {
  analyticsService.clearData();
}

/**
 * Get analytics snapshot
 */
export function getAnalyticsSnapshot() {
  return analyticsService.getAnalyticsSnapshot();
}
