/**
 * Analytics Hook for AushadhiAI
 * Provides easy-to-use React hook for tracking analytics events
 */

import React, { useEffect, useCallback, useRef } from 'react';
import { analyticsService } from './analyticsService';

interface UseAnalyticsOptions {
  featureName?: string;
  trackPageView?: boolean;
  trackInteractions?: boolean;
}

/**
 * Hook to track analytics events from React components
 */
export function useAnalytics(options: UseAnalyticsOptions = {}) {
  const {
    featureName = 'component',
    trackPageView = true,
  } = options;

  const startTimeRef = useRef<number | null>(null);
  const interactionCountRef = useRef<number>(0);

  // Initialize startTime in effect to avoid impure function call during render
  useEffect(() => {
    if (startTimeRef.current === null) {
      startTimeRef.current = Date.now();
    }
  }, []);

  // Track page view when component mounts
  useEffect(() => {
    if (trackPageView) {
      analyticsService.trackEvent('view', featureName, {
        timestamp: Date.now(),
      });
    }

    return () => {
      // Track component unmount (feature interaction completion)
      if (trackPageView && startTimeRef.current !== null) {
        const duration = Date.now() - startTimeRef.current;
        analyticsService.trackBehaviorPattern([featureName], duration, true);
      }
    };
  }, [featureName, trackPageView]);

  /**
   * Track a search action
   */
  const trackSearch = useCallback(
    (query: string, resultCount: number, duration: number, success = true) => {
      analyticsService.trackSearch(query, resultCount, duration, success);
      interactionCountRef.current += 1;
    },
    []
  );

  /**
   * Track a feature usage
   */
  const trackFeatureUse = useCallback((feature: string, data?: Record<string, unknown>) => {
    analyticsService.trackEvent('feature-use', feature, data || {});
    interactionCountRef.current += 1;
  }, []);

  /**
   * Track a click event
   */
  const trackClick = useCallback((element: string, data?: Record<string, unknown>) => {
    analyticsService.trackEvent('click', element, data || {});
    interactionCountRef.current += 1;
  }, []);

  /**
   * Track an error
   */
  const trackError = useCallback((error: Error | string, context?: Record<string, unknown>) => {
    const errorMsg = typeof error === 'string' ? error : error.message;
    analyticsService.trackEvent('error', featureName, {
      error: errorMsg,
      ...context,
    });
    interactionCountRef.current += 1;
  }, [featureName]);

  /**
   * Track performance metric for current page/component
   */
  const trackPerformance = useCallback(
    (metrics: {
      loadTime?: number;
      renderTime?: number;
      cacheHitRate?: number;
      lcp?: number;
      fid?: number;
      cls?: number;
    }) => {
      analyticsService.trackPerformance(featureName, {
        loadTime: metrics.loadTime || 0,
        renderTime: metrics.renderTime || 0,
        cacheHitRate: metrics.cacheHitRate || 0,
        lcp: metrics.lcp,
        fid: metrics.fid,
        cls: metrics.cls,
      });
    },
    [featureName]
  );

  /**
   * Track custom event
   */
  const trackEvent = useCallback(
    (eventType: 'search' | 'view' | 'click' | 'error' | 'performance' | 'feature-use',
     data: Record<string, unknown>) => {
      analyticsService.trackEvent(eventType, featureName, data);
      interactionCountRef.current += 1;
    },
    [featureName]
  );

  /**
   * Get current session info
   */
  const getSessionInfo = useCallback(() => {
    const snapshot = analyticsService.getAnalyticsSnapshot();
    return {
      uptime: snapshot.sessionInfo.uptime,
      interactions: interactionCountRef.current,
      metrics: snapshot.usage,
    };
  }, []);

  return {
    trackSearch,
    trackFeatureUse,
    trackClick,
    trackError,
    trackPerformance,
    trackEvent,
    getSessionInfo,
  };
}

/**
 * Hook to measure and track rendering performance
 */
export function usePerformanceTracking(componentName: string) {
  const { trackPerformance } = useAnalytics({ featureName: componentName });
  const startTimeRef = useRef<number | null>(null);

  useEffect(() => {
    // Initialize on mount to avoid impure function in render
    if (startTimeRef.current === null) {
      startTimeRef.current = performance.now();
    }

    const renderTime = startTimeRef.current !== null 
      ? performance.now() - startTimeRef.current 
      : 0;

    // Get Core Web Vitals if available
    const navigationTiming = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming | undefined;
    
    let lcp: number | undefined;

    // Try to measure LCP
    try {
      const lcpEntries = performance.getEntriesByType('largest-contentful-paint');
      if (lcpEntries && lcpEntries.length > 0) {
        lcp = (lcpEntries[lcpEntries.length - 1] as PerformanceEntryList[0]).startTime;
      }
    } catch {
      // Ignore browsers that do not support this performance entry type.
    }

    trackPerformance({
      loadTime: navigationTiming?.loadEventEnd || 0,
      renderTime,
      cacheHitRate: 0.8, // Placeholder, can be updated with actual cache metrics
      lcp,
      fid: undefined, // FID requires user interaction tracking
      cls: undefined, // CLS requires layout shift observation
    });
  }, [trackPerformance, componentName]);
}

/**
 * Hook to track search interaction patterns
 */
export function useSearchTracking() {
  const { trackSearch, trackFeatureUse } = useAnalytics({ featureName: 'search-feature' });

  const trackSearchQuery = useCallback(
    (query: string, resultCount: number, durationMs: number, success = true) => {
      trackSearch(query, resultCount, durationMs, success);
      trackFeatureUse('search-query', {
        query,
        resultCount,
        duration: durationMs,
        success,
      });
    },
    [trackSearch, trackFeatureUse]
  );

  return { trackSearchQuery };
}

/**
 * Hook to track user behavior patterns
 */
export function useBehaviorTracking() {
  const pathRef = useRef<string[]>([]);
  const startTimeRef = useRef<number | null>(null);

  // Initialize on effect to avoid impure function call during render
  useEffect(() => {
    if (startTimeRef.current === null) {
      startTimeRef.current = Date.now();
    }
  }, []);

  const recordStep = useCallback((step: string) => {
    pathRef.current.push(step);
  }, []);

  const completePath = useCallback((success = true) => {
    const duration = startTimeRef.current !== null 
      ? Date.now() - startTimeRef.current 
      : 0;
    if (pathRef.current.length > 0) {
      analyticsService.trackBehaviorPattern(pathRef.current, duration, success);
    }
    pathRef.current = [];
    startTimeRef.current = Date.now();
  }, []);

  return { recordStep, completePath };
}

/**
 * Hook to get real-time analytics data
 */
export function useAnalyticsSnapshot() {
  const [snapshot, setSnapshot] = React.useState(() => 
    analyticsService.getAnalyticsSnapshot()
  );

  useEffect(() => {
    const interval = setInterval(() => {
      setSnapshot(analyticsService.getAnalyticsSnapshot());
    }, 5000); // Update every 5 seconds

    return () => clearInterval(interval);
  }, []);

  return snapshot;
}
