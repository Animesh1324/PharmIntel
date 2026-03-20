import React, { useState } from 'react';
import { type Medicine } from '../medicine-search/useMedicineSearch';
import { useTrendingClasses, useMarketOverview } from './useMarketIntelligence';
import { Card, CardHeader, CardBody } from '../../shared/Card';
import './styles/AIInsights.css';

interface TrendingClassesProps {
  allMedicines: Medicine[];
  onSelectCategory?: (category: string) => void;
}

/**
 * TrendingClasses Component
 * Displays trending drug classes and categories in the market
 */
export const TrendingClasses: React.FC<TrendingClassesProps> = ({ allMedicines, onSelectCategory }) => {
  const trendingClasses = useTrendingClasses(allMedicines);
  const overview = useMarketOverview(allMedicines);
  const [expandedCategory, setExpandedCategory] = useState<string | null>(null);

  if (trendingClasses.length === 0) {
    return null;
  }

  const handleSelectCategory = (category: string) => {
    setExpandedCategory(expandedCategory === category ? null : category);
    onSelectCategory?.(category);
  };

  // Get top 5 trending classes
  const topTrending = trendingClasses.slice(0, 5);

  return (
    <div className="trending-classes">
      <Card className="trending-classes__card">
        <CardHeader className="trending-classes__header">
          <h3 className="trending-classes__title">📈 Trending Drug Classes</h3>
          <div className="trending-classes__trend-indicator">
            Market Trend: <strong>{overview.marketGrowthTrend.toUpperCase()}</strong>
            <span
              style={{
                marginLeft: 8,
                fontSize: 20,
                display: 'inline-block',
              }}
            >
              {overview.marketGrowthTrend === 'rising'
                ? '📊'
                : overview.marketGrowthTrend === 'stable'
                  ? '➡️'
                  : '📉'}
            </span>
          </div>
        </CardHeader>

        <CardBody className="trending-classes__body">
          {/* Market Overview Stats */}
          <div className="trending-classes__stats-grid">
            <div className="trending-classes__stat-card">
              <div className="trending-classes__stat-label">Total Medicines</div>
              <div className="trending-classes__stat-value">{overview.totalMedicines}</div>
            </div>
            <div className="trending-classes__stat-card">
              <div className="trending-classes__stat-label">Trending</div>
              <div className="trending-classes__stat-value">{overview.trendingCount}</div>
            </div>
            <div className="trending-classes__stat-card">
              <div className="trending-classes__stat-label">OTC %</div>
              <div className="trending-classes__stat-value">{overview.otcPercentage}%</div>
            </div>
            <div className="trending-classes__stat-card">
              <div className="trending-classes__stat-label">Rx %</div>
              <div className="trending-classes__stat-value">{overview.rxPercentage}%</div>
            </div>
          </div>

          {/* Top Trending Classes List */}
          <div className="trending-classes__list">
            {topTrending.map((trendClass, index) => (
              <div key={trendClass.category} className="trending-classes__item">
                <div
                  className="trending-classes__item-header"
                  onClick={() => handleSelectCategory(trendClass.category)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      handleSelectCategory(trendClass.category);
                    }
                  }}
                >
                  <div className="trending-classes__item-rank">#{index + 1}</div>
                  <div className="trending-classes__item-title">{trendClass.category}</div>
                  <div className="trending-classes__item-badges">
                    <span className="trending-classes__item-badge trending-classes__item-badge--trend">
                      {trendClass.trendingCount}/{trendClass.totalCount} trending
                    </span>
                    <span className="trending-classes__item-badge">{trendClass.trendingPercentage}%</span>
                  </div>
                </div>

                {/* Progress Bar */}
                <div className="trending-classes__progress-bar">
                  <div
                    className="trending-classes__progress-fill"
                    style={{
                      width: `${trendClass.trendingPercentage}%`,
                      background:
                        trendClass.trendingPercentage >= 50
                          ? '#10b981'
                          : trendClass.trendingPercentage >= 25
                            ? '#f59e0b'
                            : '#ef4444',
                    }}
                  />
                </div>

                {/* Expanded Details */}
                {expandedCategory === trendClass.category && (
                  <div className="trending-classes__details">
                    <div className="trending-classes__detail-row">
                      <span className="trending-classes__detail-label">Top Manufacturer:</span>
                      <span className="trending-classes__detail-value">{trendClass.topManufacturer}</span>
                    </div>
                    <div className="trending-classes__detail-row">
                      <span className="trending-classes__detail-label">Total Medicines:</span>
                      <span className="trending-classes__detail-value">{trendClass.totalCount}</span>
                    </div>
                    <div className="trending-classes__detail-row">
                      <span className="trending-classes__detail-label">Description:</span>
                      <span className="trending-classes__detail-value">{trendClass.description}</span>
                    </div>

                    {/* Trending Medicines in This Class */}
                    <div className="trending-classes__medicines-list">
                      <h5 className="trending-classes__medicines-title">
                        Trending Medicines ({trendClass.trendingCount})
                      </h5>
                      <div className="trending-classes__medicines">
                        {trendClass.medicines
                          .filter((m) => m.isTrending)
                          .map((med) => (
                            <span key={med.id} className="trending-classes__medicine-tag">
                              {med.name}
                            </span>
                          ))}
                      </div>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* Market Insights */}
          <div className="trending-classes__insights">
            <h4 className="trending-classes__insight-title">💡 Key Insights</h4>
            <ul className="trending-classes__insight-list">
              <li>
                Hottest category: <strong>{topTrending[0]?.category || 'N/A'}</strong> ({topTrending[0]?.trendingPercentage || 0}% trending)
              </li>
              <li>
                Total drug classes: <strong>{trendingClasses.length}</strong>
              </li>
              <li>
                Market growth: <strong>{overview.marketGrowthTrend.toUpperCase()}</strong> ({overview.trendingCount} trending medicines)
              </li>
              <li>
                OTC dominance: <strong>{overview.otcPercentage}%</strong> of market
              </li>
            </ul>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default TrendingClasses;
