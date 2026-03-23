import React, { useState } from 'react';
import { type Medicine } from '../medicine-search/useMedicineSearch';
import { useTrendingManufacturers } from './useMarketIntelligence';
import { Card, CardHeader, CardBody } from '../../shared/Card';
import './styles/AIInsights.css';

interface ManufacturerComparisonProps {
  allMedicines: Medicine[];
  selectedManufacturer?: string;
  onSelectManufacturer?: (manufacturer: string) => void;
}

/**
 * ManufacturerComparison Component
 * Displays comparative analysis of manufacturers and their medicine portfolios
 */
export const ManufacturerComparison: React.FC<ManufacturerComparisonProps> = ({
  allMedicines,
  selectedManufacturer,
  onSelectManufacturer,
}) => {
  const trendingManufacturers = useTrendingManufacturers(allMedicines);
  const [expandedMfg, setExpandedMfg] = useState<string | null>(selectedManufacturer || null);

  if (trendingManufacturers.length === 0) {
    return null;
  }

  const handleSelectManufacturer = (mfg: string) => {
    setExpandedMfg(expandedMfg === mfg ? null : mfg);
    onSelectManufacturer?.(mfg);
  };

  const getRiskClass = (level: string): string => {
    switch (level) {
      case 'high':
        return 'manufacturer-comparison__risk-level--high';
      case 'moderate':
        return 'manufacturer-comparison__risk-level--moderate';
      default:
        return 'manufacturer-comparison__risk-level--low';
    }
  };

  return (
    <div className="manufacturer-comparison">
      <Card className="manufacturer-comparison__card">
        <CardHeader className="manufacturer-comparison__header">
          <h3 className="manufacturer-comparison__title">🏢 Manufacturer Market Analysis</h3>
          <span className="manufacturer-comparison__count">{trendingManufacturers.length} manufacturers</span>
        </CardHeader>

        <CardBody className="manufacturer-comparison__body">
          <div className="manufacturer-comparison__list">
            {trendingManufacturers.map((mfg) => (
              <div
                key={mfg.manufacturer}
                className="manufacturer-comparison__item"
                onClick={() => handleSelectManufacturer(mfg.manufacturer)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    handleSelectManufacturer(mfg.manufacturer);
                  }
                }}
              >
                <div className="manufacturer-comparison__item-header">
                  <h4 className="manufacturer-comparison__item-name">{mfg.manufacturer}</h4>
                  <div className="manufacturer-comparison__item-meta">
                    <span className="manufacturer-comparison__item-badge">
                      {mfg.medicineCount} medicine{mfg.medicineCount !== 1 ? 's' : ''}
                    </span>
                    <span
                      className="manufacturer-comparison__item-badge manufacturer-comparison__item-badge--trending"
                    >
                      {mfg.trendingPercentage}% trending
                    </span>
                  </div>
                </div>

                <div className="manufacturer-comparison__item-stats">
                  <div className="manufacturer-comparison__stat-row">
                    <span className="manufacturer-comparison__stat-label">Segments:</span>
                    <div className="manufacturer-comparison__segment-badges">
                      {mfg.segments.map((seg) => (
                        <span
                          key={seg}
                          className={`manufacturer-comparison__segment-badge ${
                            seg === 'OTC'
                              ? 'manufacturer-comparison__segment-badge--otc'
                              : 'manufacturer-comparison__segment-badge--rx'
                          }`}
                        >
                          {seg}
                        </span>
                      ))}
                    </div>
                  </div>

                  <div className="manufacturer-comparison__stat-row">
                    <span className="manufacturer-comparison__stat-label">Risk Level:</span>
                    <span className={`manufacturer-comparison__risk-level ${getRiskClass(mfg.averageRiskLevel)}`}>
                      {mfg.averageRiskLevel.toUpperCase()}
                    </span>
                  </div>

                  {expandedMfg === mfg.manufacturer && (
                    <div className="manufacturer-comparison__details">
                      <div className="manufacturer-comparison__detail-section">
                        <h5 className="manufacturer-comparison__detail-title">Categories</h5>
                        <div className="manufacturer-comparison__category-list">
                          {mfg.categories.map((cat) => (
                            <span key={cat} className="manufacturer-comparison__category-tag">
                              {cat}
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="manufacturer-comparison__detail-section">
                        <h5 className="manufacturer-comparison__detail-title">Portfolio Strength</h5>
                        <div className="manufacturer-comparison__strength-bar">
                          <div
                            className={`manufacturer-comparison__strength-fill ${
                              mfg.medicineCount >= 8
                                ? 'manufacturer-comparison__strength-fill--high'
                                : mfg.medicineCount >= 4
                                  ? 'manufacturer-comparison__strength-fill--medium'
                                  : 'manufacturer-comparison__strength-fill--low'
                            } ${
                              mfg.trendingPercentage > 30
                                ? 'manufacturer-comparison__strength-fill--positive'
                                : 'manufacturer-comparison__strength-fill--caution'
                            }`}
                          />
                        </div>
                        <span className="manufacturer-comparison__strength-text">
                          {mfg.medicineCount} medicines, {mfg.trendingPercentage}% trendy
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="manufacturer-comparison__insights">
            <h4 className="manufacturer-comparison__insight-title">📊 Market Insights</h4>
            <ul className="manufacturer-comparison__insight-list">
              <li>Top manufacturer: {trendingManufacturers[0]?.manufacturer || 'N/A'}</li>
              <li>Most trending: {trendingManufacturers.find((m) => m.trendingPercentage > 0)?.manufacturer || 'N/A'}</li>
              <li>Average portfolio size: {(trendingManufacturers.reduce((sum, m) => sum + m.medicineCount, 0) / trendingManufacturers.length).toFixed(1)} medicines</li>
            </ul>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default ManufacturerComparison;
