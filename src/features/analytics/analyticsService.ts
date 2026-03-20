/**
 * Analytics Service for AushadhiAI
 * Tracks user interactions, search patterns, performance metrics, and user behavior
 */

import { logger } from '../../utils/logger';

export interface AnalyticsEvent {
  type: 'search' | 'view' | 'click' | 'error' | 'performance' | 'feature-use';
  feature: string;
  data: Record<string, unknown>;
  timestamp: number;
  duration?: number;
}

export interface SearchAnalytics {
  query: string;
  resultCount: number;
  timestamp: number;
  duration: number;
  success: boolean;
  filters?: Record<string, unknown>;
}

export interface UsageMetrics {
  totalSearches: number;
  totalFeatureViews: number;
  totalErrors: number;
  averageSearchDuration: number;
  topSearches: Array<{ query: string; count: number }>;
  topFeatures: Array<{ feature: string; count: number }>;
  topErrors: Array<{ error: string; count: number }>;
  errorRate: number;
  sessionDuration: number;
  lastActivity: number;
}

export interface PerformanceMetrics {
  pageName: string;
  loadTime: number;
  renderTime: number;
  lcp?: number; // Largest Contentful Paint
  fid?: number; // First Input Delay
  cls?: number; // Cumulative Layout Shift
  cacheHitRate: number;
  timestamp: number;
}

export interface UserBehaviorPattern {
  featurePath: string[];
  frequency: number;
  averageDuration: number;
  successRate: number;
  timestamp: number;
}

export class AnalyticsServiceClass {
  private events: AnalyticsEvent[] = [];
  private searchAnalytics: SearchAnalytics[] = [];
  private performanceMetrics: PerformanceMetrics[] = [];
  private userBehaviors: Map<string, UserBehaviorPattern> = new Map();
  private sessionStartTime = Date.now();
  private maxEvents = 1000;

  constructor() {
    this.initializeFromStorage();
  }

  /**
   * Track a user interaction event
   */
  trackEvent(
    type: AnalyticsEvent['type'],
    feature: string,
    data: Record<string, unknown>,
    duration?: number
  ): void {
    const event: AnalyticsEvent = {
      type,
      feature,
      data,
      timestamp: Date.now(),
      duration,
    };

    this.events.push(event);

    // Keep array size manageable
    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(-this.maxEvents);
    }

    this.persistToStorage();
  }

  /**
   * Track search queries and results
   */
  trackSearch(
    query: string,
    resultCount: number,
    duration: number,
    success = true,
    filters?: Record<string, unknown>
  ): void {
    const searchLog: SearchAnalytics = {
      query,
      resultCount,
      timestamp: Date.now(),
      duration,
      success,
      filters,
    };

    this.searchAnalytics.push(searchLog);
    this.trackEvent('search', 'medicine-search', {
      query,
      resultCount,
      duration,
      success,
    });

    if (this.searchAnalytics.length > this.maxEvents) {
      this.searchAnalytics = this.searchAnalytics.slice(-this.maxEvents);
    }

    this.persistToStorage();
  }

  /**
   * Track performance metrics for pages
   */
  trackPerformance(
    pageName: string,
    metrics: Omit<PerformanceMetrics, 'pageName' | 'timestamp'>
  ): void {
    const perfMetric: PerformanceMetrics = {
      ...metrics,
      pageName,
      timestamp: Date.now(),
    };

    this.performanceMetrics.push(perfMetric);

    if (this.performanceMetrics.length > this.maxEvents) {
      this.performanceMetrics = this.performanceMetrics.slice(-this.maxEvents);
    }

    this.persistToStorage();
  }

  /**
   * Track user behavior patterns
   */
  trackBehaviorPattern(featurePath: string[], duration: number, success = true): void {
    const pathKey = featurePath.join('->');
    
    if (this.userBehaviors.has(pathKey)) {
      const existing = this.userBehaviors.get(pathKey)!;
      existing.frequency += 1;
      existing.averageDuration = (existing.averageDuration + duration) / 2;
      existing.successRate = success ? 
        (existing.successRate * (existing.frequency - 1) + 1) / existing.frequency :
        (existing.successRate * (existing.frequency - 1)) / existing.frequency;
      existing.timestamp = Date.now();
    } else {
      this.userBehaviors.set(pathKey, {
        featurePath,
        frequency: 1,
        averageDuration: duration,
        successRate: success ? 1 : 0,
        timestamp: Date.now(),
      });
    }

    this.persistToStorage();
  }

  /**
   * Get comprehensive usage metrics
   */
  getUsageMetrics(): UsageMetrics {
    const searches = this.searchAnalytics.filter(s => s.success);
    const featureViews = this.events.filter(e => e.type === 'view');
    const errors = this.events.filter(e => e.type === 'error');

    // Top searches
    const searchMap = new Map<string, number>();
    searches.forEach(s => {
      searchMap.set(s.query, (searchMap.get(s.query) || 0) + 1);
    });
    const topSearches = Array.from(searchMap.entries())
      .map(([query, count]) => ({ query, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Top features
    const featureMap = new Map<string, number>();
    featureViews.forEach(e => {
      featureMap.set(e.feature, (featureMap.get(e.feature) || 0) + 1);
    });
    const topFeatures = Array.from(featureMap.entries())
      .map(([feature, count]) => ({ feature, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    // Top errors
    const errorMap = new Map<string, number>();
    errors.forEach(e => {
      const errorMsg = String(e.data['error'] || 'Unknown');
      errorMap.set(errorMsg, (errorMap.get(errorMsg) || 0) + 1);
    });
    const topErrors = Array.from(errorMap.entries())
      .map(([error, count]) => ({ error, count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 10);

    const avgSearchDuration = searches.length > 0
      ? searches.reduce((sum, s) => sum + s.duration, 0) / searches.length
      : 0;

    const errorRate = this.events.length > 0 ? errors.length / this.events.length : 0;
    const sessionDuration = Date.now() - this.sessionStartTime;

    return {
      totalSearches: searches.length,
      totalFeatureViews: featureViews.length,
      totalErrors: errors.length,
      averageSearchDuration: Math.round(avgSearchDuration),
      topSearches,
      topFeatures,
      topErrors,
      errorRate: Number((errorRate * 100).toFixed(2)),
      sessionDuration,
      lastActivity: Math.max(...this.events.map(e => e.timestamp), Date.now()),
    };
  }

  /**
   * Get search effectiveness metrics
   */
  getSearchMetrics() {
    const searches = this.searchAnalytics;
    const successfulSearches = searches.filter(s => s.success);
    const failedSearches = searches.filter(s => !s.success);

    return {
      totalQueries: searches.length,
      successfulQueries: successfulSearches.length,
      failedQueries: failedSearches.length,
      successRate: searches.length > 0
        ? Number(((successfulSearches.length / searches.length) * 100).toFixed(2))
        : 0,
      averageResultsPerSearch: successfulSearches.length > 0
        ? Number(
            (
              successfulSearches.reduce((sum, s) => sum + s.resultCount, 0) /
              successfulSearches.length
            ).toFixed(2)
          )
        : 0,
      averageSearchTime: searches.length > 0
        ? searches.reduce((sum, s) => sum + s.duration, 0) / searches.length
        : 0,
      queries: searches.map(s => ({
        query: s.query,
        count: searches.filter(x => x.query === s.query).length,
        avgResultCount: Number(
          (
            searches
              .filter(x => x.query === s.query)
              .reduce((sum, x) => sum + x.resultCount, 0) / 
            searches.filter(x => x.query === s.query).length
          ).toFixed(2)
        ),
      }))
        .filter((v, i, a) => a.findIndex(t => t.query === v.query) === i)
        .sort((a, b) => b.count - a.count)
        .slice(0, 20),
    };
  }

  /**
   * Get performance trends
   */
  getPerformanceTrends() {
    const metrics = this.performanceMetrics;
    
    return {
      totalMetricsRecorded: metrics.length,
      averageLoadTime: metrics.length > 0
        ? metrics.reduce((sum, m) => sum + m.loadTime, 0) / metrics.length
        : 0,
      averageRenderTime: metrics.length > 0
        ? metrics.reduce((sum, m) => sum + m.renderTime, 0) / metrics.length
        : 0,
      averageCacheHitRate: metrics.length > 0
        ? metrics.reduce((sum, m) => sum + m.cacheHitRate, 0) / metrics.length
        : 0,
      pageMetrics: Array.from(
        new Map(metrics.map(m => [m.pageName, m])).entries()
      ).map(([page, metric]) => ({
        page,
        loadTime: metric.loadTime,
        renderTime: metric.renderTime,
        cacheHitRate: metric.cacheHitRate,
        lcp: metric.lcp,
        fid: metric.fid,
        cls: metric.cls,
      })),
    };
  }

  /**
   * Get user behavior insights
   */
  getBehaviorInsights() {
    const behaviors = Array.from(this.userBehaviors.values())
      .sort((a, b) => b.frequency - a.frequency)
      .slice(0, 20);

    return {
      totalPatterns: this.userBehaviors.size,
      topPatterns: behaviors,
      averagePatternSuccessRate: behaviors.length > 0
        ? behaviors.reduce((sum, b) => sum + b.successRate, 0) / behaviors.length
        : 0,
      commonPaths: behaviors.map(b => ({
        path: b.featurePath.join(' → '),
        frequency: b.frequency,
        avgDuration: Math.round(b.averageDuration),
        successRate: Number((b.successRate * 100).toFixed(2)),
      })),
    };
  }

  /**
   * Get complete analytics snapshot
   */
  getAnalyticsSnapshot() {
    return {
      usage: this.getUsageMetrics(),
      search: this.getSearchMetrics(),
      performance: this.getPerformanceTrends(),
      behavior: this.getBehaviorInsights(),
      sessionInfo: {
        startTime: this.sessionStartTime,
        uptime: Date.now() - this.sessionStartTime,
        lastUpdated: Date.now(),
      },
    };
  }

  /**
   * Clear all analytics data
   */
  clearData(): void {
    this.events = [];
    this.searchAnalytics = [];
    this.performanceMetrics = [];
    this.userBehaviors.clear();
    this.sessionStartTime = Date.now();
    localStorage.removeItem('pharmaintel-analytics');
  }

  /**
   * Export analytics data as JSON
   */
  exportData() {
    return {
      snapshot: this.getAnalyticsSnapshot(),
      rawEvents: this.events,
      searchAnalytics: this.searchAnalytics,
      performanceMetrics: this.performanceMetrics,
      behaviorPatterns: Array.from(this.userBehaviors.entries()),
      exportedAt: new Date().toISOString(),
    };
  }

  /**
   * Persist analytics to localStorage
   */
  private persistToStorage(): void {
    try {
      const data = {
        events: this.events,
        searchAnalytics: this.searchAnalytics,
        performanceMetrics: this.performanceMetrics,
        sessionStartTime: this.sessionStartTime,
      };
      localStorage.setItem('pharmaintel-analytics', JSON.stringify(data));
    } catch (error) {
      logger.warn('Could not save analytics to localStorage:', { error });
    }
  }

  /**
   * Load analytics from localStorage
   */
  private initializeFromStorage(): void {
    try {
      const stored = localStorage.getItem('pharmaintel-analytics');
      if (stored) {
        const data = JSON.parse(stored);
        this.events = data.events || [];
        this.searchAnalytics = data.searchAnalytics || [];
        this.performanceMetrics = data.performanceMetrics || [];
        this.sessionStartTime = data.sessionStartTime || Date.now();
      }
    } catch (error) {
      logger.warn('Could not load analytics from localStorage:', { error });
    }
  }
}

// Singleton instance
export const analyticsService = new AnalyticsServiceClass();
