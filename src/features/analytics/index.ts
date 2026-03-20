/**
 * Analytics Module Exports
 */

export {
  analyticsService,
  type AnalyticsEvent,
  type SearchAnalytics,
  type UsageMetrics,
  type PerformanceMetrics,
  type UserBehaviorPattern,
} from './analyticsService';

export {
  useAnalytics,
  usePerformanceTracking,
  useSearchTracking,
  useBehaviorTracking,
  useAnalyticsSnapshot,
} from './useAnalytics';

export {
  AnalyticsDashboard,
  MetricCard,
  SimpleBarChart,
  SearchStats,
  UsageStats,
  PerformanceStats,
  BehaviorStats,
} from './AnalyticsDashboard';

export {
  trackSearchAnalytics,
  trackFeatureView,
  trackUserInteraction,
  trackErrorOccurrence,
  trackAPICall,
  withPerformanceTracking,
  createBehaviorTracker,
  getCacheMetrics,
  exportSessionAnalytics,
  clearAnalytics,
  getAnalyticsSnapshot,
} from './analyticsIntegration';

export { default as AnalyticsPage } from './AnalyticsPage';
