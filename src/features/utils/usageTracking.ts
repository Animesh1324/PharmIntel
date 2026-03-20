/**
 * Usage Tracking Service
 * Privacy-safe tracking of user interactions and patterns
 * Does NOT collect: personal identifiers, detailed keystroke data, page content
 * Collects: Feature usage, navigation patterns, search queries (aggregated)
 */

import { logger } from '../../utils/logger';

export interface UsageEvent {
  eventType: 'navigation' | 'search' | 'view' | 'interaction' | 'error';
  featureName: string;
  timestamp: string;
  metadata?: Record<string, string | number | boolean>;
}

class UsageTracker {
  private events: UsageEvent[] = [];
  private maxEvents = 1000;
  private sessionId: string;

  constructor() {
    this.sessionId = this.generateSessionId();
  }

  private generateSessionId(): string {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  /**
   * Track a user event
   * Privacy-safe: aggregates data without storing personal information
   */
  trackEvent(
    eventType: 'navigation' | 'search' | 'view' | 'interaction' | 'error',
    featureName: string,
    metadata?: Record<string, string | number | boolean>
  ): void {
    const event: UsageEvent = {
      eventType,
      featureName,
      timestamp: new Date().toISOString(),
      metadata: {
        ...metadata,
        // Don't store sensitive data
        sessionId: this.sessionId,
      },
    };

    this.events.push(event);

    // Keep only recent events
    if (this.events.length > this.maxEvents) {
      this.events = this.events.slice(-this.maxEvents);
    }

    if (process.env['NODE_ENV'] === 'development') {
      logger.info(`[Usage] ${eventType}: ${featureName}`, metadata);
    }
  }

  /**
   * Track page navigation
   */
  trackNavigation(routePath: string): void {
    this.trackEvent('navigation', 'navigation', { route: routePath });
  }

  /**
   * Track search queries (aggregated, no query content in basic tracking)
   */
  trackSearch(queryLength: number, resultCount: number): void {
    this.trackEvent('search', 'medicine_search', {
      queryLength,
      resultCount,
    });
  }

  /**
   * Track feature view
   */
  trackFeatureView(featureName: string): void {
    this.trackEvent('view', featureName);
  }

  /**
   * Track user interaction (non-identifying)
   */
  trackInteraction(featureName: string, action: string): void {
    this.trackEvent('interaction', featureName, { action });
  }

  /**
   * Track errors (without sensitive details)
   */
  trackError(featureName: string, errorType: string): void {
    this.trackEvent('error', featureName, { errorType });
  }

  /**
   * Get usage statistics (aggregated, privacy-safe)
   */
  getUsageStats(): {
    totalEvents: number;
    eventsByType: Record<string, number>;
    eventsByFeature: Record<string, number>;
    navigatedRoutes: Set<string>;
  } {
    const stats = {
      totalEvents: this.events.length,
      eventsByType: {} as Record<string, number>,
      eventsByFeature: {} as Record<string, number>,
      navigatedRoutes: new Set<string>(),
    };

    for (const event of this.events) {
      // Count by event type
      stats.eventsByType[event.eventType] = (stats.eventsByType[event.eventType] || 0) + 1;

      // Count by feature
      stats.eventsByFeature[event.featureName] =
        (stats.eventsByFeature[event.featureName] || 0) + 1;

      // Track navigated routes
      if (event.eventType === 'navigation' && event.metadata && event.metadata['route']) {
        stats.navigatedRoutes.add(String(event.metadata['route']));
      }
    }

    return stats;
  }

  /**
   * Get feature usage ranking
   */
  getFeatureRanking(): Array<{ feature: string; count: number }> {
    const stats = this.getUsageStats();
    return Object.entries(stats.eventsByFeature)
      .map(([feature, count]) => ({ feature, count }))
      .sort((a, b) => b.count - a.count);
  }

  /**
   * Get recent events
   */
  getRecentEvents(limit: number = 50): UsageEvent[] {
    return this.events.slice(-limit);
  }

  /**
   * Clear all events
   */
  clearEvents(): void {
    this.events = [];
  }

  /**
   * Get session ID
   */
  getSessionId(): string {
    return this.sessionId;
  }
}

export const usageTracker = new UsageTracker();

/**
 * React hook for usage tracking
 */
export function useUsageTracking(featureName: string) {
  return {
    trackView: () => usageTracker.trackFeatureView(featureName),
    trackInteraction: (action: string) => usageTracker.trackInteraction(featureName, action),
    trackError: (errorType: string) => usageTracker.trackError(featureName, errorType),
    trackSearch: (queryLength: number, resultCount: number) =>
      usageTracker.trackSearch(queryLength, resultCount),
  };
}
