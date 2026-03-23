import React from 'react';
import { useTranslation } from 'react-i18next';
import { analyticsService } from './analyticsService';
import styles from './AnalyticsDashboard.module.css';

interface MetricCardProps {
  label: string;
  value: string | number;
  unit?: string;
  trend?: 'up' | 'down' | 'stable';
  icon?: string;
}

export function MetricCard({ label, value, unit, trend, icon }: MetricCardProps) {
  return (
    <div className={`${styles['metricCard']} ${trend ? styles[`trend-${trend}`] : ''}`}>
      {icon && <span className={styles['icon']}>{icon}</span>}
      <div className={styles['metricContent']}>
        <div className={styles['metricLabel']}>{label}</div>
        <div className={styles['metricValue']}>
          {value}
          {unit && <span className={styles['unit']}>{unit}</span>}
        </div>
      </div>
    </div>
  );
}

interface StatChartProps {
  title: string;
  data: Array<{ label: string; value: number }>;
  maxItems?: number;
}

export function SimpleBarChart({ title, data, maxItems = 10 }: StatChartProps) {
  const displayData = data.slice(0, maxItems);
  const maxValue = Math.max(...displayData.map((d) => d.value), 1);
  type BarWidthClass =
    | 'barWidth10'
    | 'barWidth20'
    | 'barWidth30'
    | 'barWidth40'
    | 'barWidth50'
    | 'barWidth60'
    | 'barWidth70'
    | 'barWidth80'
    | 'barWidth90'
    | 'barWidth100';

  const getBarWidthClass = (value: number): BarWidthClass => {
    const pct = Math.max(0, Math.min(100, Math.round((value / maxValue) * 100)));
    if (pct <= 10) return 'barWidth10';
    if (pct <= 20) return 'barWidth20';
    if (pct <= 30) return 'barWidth30';
    if (pct <= 40) return 'barWidth40';
    if (pct <= 50) return 'barWidth50';
    if (pct <= 60) return 'barWidth60';
    if (pct <= 70) return 'barWidth70';
    if (pct <= 80) return 'barWidth80';
    if (pct <= 90) return 'barWidth90';
    return 'barWidth100';
  };

  return (
    <div className={styles['chartContainer']}>
      <h3 className={styles['chartTitle']}>{title}</h3>
      <div className={styles['chartBars']}>
        {displayData.map((item, idx) => (
          <div key={idx} className={styles['barItem']}>
            <div className={styles['barLabel']}>{item.label}</div>
            <div className={styles['barWrapper']}>
              <div
                className={`${styles['bar']} ${styles[getBarWidthClass(item.value)] || ''}`}
              />
              <span className={styles['barValue']}>{item.value}</span>
            </div>
          </div>
        ))}
        {displayData.length === 0 && <div className={styles['emptyState']}>No data available</div>}
      </div>
    </div>
  );
}

interface SearchStatsProps {
  topSearches: Array<{ query: string; count: number }>;
  successRate: number;
  totalQueries: number;
}

export function SearchStats({ topSearches, successRate, totalQueries }: SearchStatsProps) {
  const { t } = useTranslation();

  return (
    <div className={styles['statsPanel']}>
      <h3 className={styles['panelTitle']}>{t('analytics.searchAnalytics')}</h3>

      <div className={styles['statsGrid']}>
        <MetricCard label={t('analytics.totalQueries')} value={totalQueries} icon="Q" />
        <MetricCard
          label={t('analytics.successRate')}
          value={successRate.toFixed(1)}
          unit="%"
          trend={successRate > 80 ? 'up' : successRate > 60 ? 'stable' : 'down'}
          icon="OK"
        />
      </div>

      {topSearches.length > 0 && (
        <SimpleBarChart
          title={t('analytics.topSearches')}
          data={topSearches.map((s) => ({ label: s.query, value: s.count }))}
          maxItems={5}
        />
      )}
    </div>
  );
}

interface UsageStatsProps {
  totalSearches: number;
  totalFeatureViews: number;
  totalErrors: number;
  errorRate: number;
  averageSearchDuration: number;
  topFeatures: Array<{ feature: string; count: number }>;
}

export function UsageStats({
  totalSearches,
  totalFeatureViews,
  totalErrors,
  errorRate,
  averageSearchDuration,
  topFeatures,
}: UsageStatsProps) {
  const { t } = useTranslation();

  return (
    <div className={styles['statsPanel']}>
      <h3 className={styles['panelTitle']}>{t('analytics.usageMetrics')}</h3>

      <div className={styles['statsGrid']}>
        <MetricCard label={t('analytics.searches')} value={totalSearches} trend="up" icon="S" />
        <MetricCard label={t('analytics.featureViews')} value={totalFeatureViews} icon="FV" />
        <MetricCard
          label={t('analytics.errors')}
          value={totalErrors}
          trend={errorRate > 10 ? 'down' : 'stable'}
          icon="ER"
        />
        <MetricCard
          label={t('analytics.avgSearchTime')}
          value={averageSearchDuration}
          unit="ms"
          icon="MS"
        />
      </div>

      {topFeatures.length > 0 && (
        <SimpleBarChart
          title={t('analytics.topFeatures')}
          data={topFeatures.map((f) => ({ label: f.feature, value: f.count }))}
          maxItems={5}
        />
      )}
    </div>
  );
}

interface PerformanceStatsProps {
  averageLoadTime: number;
  averageRenderTime: number;
  averageCacheHitRate: number;
  pageMetrics: Array<{
    page: string;
    loadTime: number;
    renderTime: number;
    cacheHitRate: number;
  }>;
}

export function PerformanceStats({
  averageLoadTime,
  averageRenderTime,
  averageCacheHitRate,
  pageMetrics,
}: PerformanceStatsProps) {
  const { t } = useTranslation();

  return (
    <div className={styles['statsPanel']}>
      <h3 className={styles['panelTitle']}>{t('analytics.performanceMetrics')}</h3>

      <div className={styles['statsGrid']}>
        <MetricCard
          label={t('analytics.avgLoadTime')}
          value={averageLoadTime.toFixed(0)}
          unit="ms"
          trend={averageLoadTime < 2000 ? 'up' : 'down'}
          icon="LT"
        />
        <MetricCard
          label={t('analytics.avgRenderTime')}
          value={averageRenderTime.toFixed(0)}
          unit="ms"
          icon="RT"
        />
        <MetricCard
          label={t('analytics.cacheHitRate')}
          value={(averageCacheHitRate * 100).toFixed(1)}
          unit="%"
          trend={averageCacheHitRate > 0.7 ? 'up' : 'stable'}
          icon="CH"
        />
      </div>

      {pageMetrics.length > 0 && (
        <SimpleBarChart
          title={t('analytics.pageLoadTimes')}
          data={pageMetrics.map((p) => ({ label: p.page, value: Math.round(p.loadTime) }))}
          maxItems={5}
        />
      )}
    </div>
  );
}

interface BehaviorStatsProps {
  topPatterns: Array<{
    path: string;
    frequency: number;
    avgDuration: number;
    successRate: number;
  }>;
  averageSuccessRate: number;
}

export function BehaviorStats({ topPatterns, averageSuccessRate }: BehaviorStatsProps) {
  const { t } = useTranslation();

  return (
    <div className={styles['statsPanel']}>
      <h3 className={styles['panelTitle']}>{t('analytics.userBehavior')}</h3>

      <div className={styles['statsGrid']}>
        <MetricCard
          label={t('analytics.avgSuccessRate')}
          value={averageSuccessRate.toFixed(1)}
          unit="%"
          trend={averageSuccessRate > 80 ? 'up' : 'stable'}
          icon="SR"
        />
        <MetricCard label={t('analytics.commonPaths')} value={topPatterns.length} icon="UP" />
      </div>

      {topPatterns.length > 0 && (
        <div className={styles['pathsList']}>
          <h4 className={styles['listTitle']}>{t('analytics.commonUserPaths')}</h4>
          <div className={styles['paths']}>
            {topPatterns.slice(0, 8).map((pattern, idx) => (
              <div key={idx} className={styles['pathItem']}>
                <div className={styles['pathName']}>{pattern.path}</div>
                <div className={styles['pathStats']}>
                  <span className={styles['stat']}>
                    {t('analytics.frequency')}: {pattern.frequency}
                  </span>
                  <span className={styles['stat']}>
                    {t('analytics.success')}: {pattern.successRate.toFixed(0)}%
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

interface AnalyticsDashboardProps {
  compact?: boolean;
}

export function AnalyticsDashboard({ compact = false }: AnalyticsDashboardProps) {
  const { t } = useTranslation();
  const [refreshCount, setRefreshCount] = React.useState(0);
  const [snapshot, setSnapshot] = React.useState(() => analyticsService.getAnalyticsSnapshot());

  React.useEffect(() => {
    const interval = setInterval(() => setRefreshCount((c) => c + 1), 10000);
    return () => clearInterval(interval);
  }, []);

  React.useEffect(() => {
    setSnapshot(analyticsService.getAnalyticsSnapshot());
  }, [refreshCount]);

  const handleExport = () => {
    const data = analyticsService.exportData();
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analytics-${new Date().toISOString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClear = () => {
    if (confirm(t('analytics.confirmClear'))) {
      analyticsService.clearData();
      setRefreshCount((c) => c + 1);
    }
  };

  const uptime = new Date(snapshot.sessionInfo.uptime);
  const uptimeStr = `${uptime.getUTCHours()}h ${uptime.getUTCMinutes()}m`;

  return (
    <div className={styles['dashboard']}>
      <div className={styles['dashboardHeader']}>
        <div className={styles['heroCopy']}>
          <span className={styles['eyebrow']}>Insights Workspace</span>
          <h2 className={styles['title']}>{t('analytics.dashboard')}</h2>
          <p className={styles['description']}>
            Review product usage, performance health, and search behavior in a calmer clinical
            dashboard with clear hierarchy and lightweight motion.
          </p>
        </div>
        <div className={styles['headerMeta']}>
          <span className={styles['metaPill']}>
            {t('analytics.uptime')}: {uptimeStr}
          </span>
          <span className={styles['metaPill']}>
            {t('analytics.lastUpdated')}:{' '}
            {new Date(snapshot.sessionInfo.lastUpdated).toLocaleTimeString()}
          </span>
        </div>
        <div className={styles['actions']}>
          <button className={styles['button']} onClick={handleExport} type="button">
            {t('analytics.export')}
          </button>
          <button className={`${styles['button']} ${styles['buttonSecondary']}`} onClick={handleClear} type="button">
            {t('analytics.clear')}
          </button>
        </div>
      </div>

      <div className={styles['content']}>
        {!compact && (
          <>
            <UsageStats {...snapshot.usage} />
            <SearchStats
              topSearches={snapshot.search.queries}
              successRate={snapshot.search.successRate}
              totalQueries={snapshot.search.totalQueries}
            />
            <PerformanceStats {...snapshot.performance} />
            <BehaviorStats
              topPatterns={snapshot.behavior.commonPaths}
              averageSuccessRate={snapshot.behavior.averagePatternSuccessRate * 100}
            />
          </>
        )}
      </div>
    </div>
  );
}
