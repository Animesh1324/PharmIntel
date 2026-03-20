import React from 'react';
import PageWrapper from '../../shared/PageWrapper';
import { AnalyticsDashboard } from './AnalyticsDashboard';
import { useAnalytics } from './useAnalytics';

const AnalyticsPage: React.FC = () => {
  const { trackFeatureUse } = useAnalytics({ featureName: 'analytics-page' });

  React.useEffect(() => {
    trackFeatureUse('analytics-page-view', { timestamp: Date.now() });
  }, [trackFeatureUse]);

  return (
    <PageWrapper fullWidth>
      <AnalyticsDashboard />
    </PageWrapper>
  );
};

export default AnalyticsPage;
