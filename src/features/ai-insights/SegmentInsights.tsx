import React from 'react';
import { type Medicine } from '../medicine-search/useMedicineSearch';
import { useSegmentInsight } from './useMarketIntelligence';
import { Card, CardHeader, CardBody } from '../../shared/Card';
import './styles/AIInsights.css';

interface SegmentInsightsProps {
  allMedicines: Medicine[];
}

/**
 * SegmentInsights Component
 * Displays market insights comparing OTC and Rx segments
 */
export const SegmentInsights: React.FC<SegmentInsightsProps> = ({ allMedicines }) => {
  const otcInsight = useSegmentInsight('OTC', allMedicines);
  const rxInsight = useSegmentInsight('Rx', allMedicines);

  if (!otcInsight || !rxInsight) {
    return null;
  }

  const getRiskColor = (level: string): string => {
    switch (level) {
      case 'high':
        return 'var(--danger)';
      case 'moderate':
        return 'var(--warning)';
      default:
        return 'var(--success)';
    }
  };

  return (
    <div className="segment-insights">
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 16 }}>
        {/* OTC Segment */}
        <Card className="segment-insights__card">
          <CardHeader className="segment-insights__header">
            <h3 className="segment-insights__title">💊 Over-the-Counter (OTC)</h3>
            <div className="segment-insights__percentage" style={{ color: 'var(--success)' }}>
              {otcInsight.percentage}%
            </div>
          </CardHeader>

          <CardBody className="segment-insights__body">
            <div className="segment-insights__stat">
              <span className="segment-insights__stat-label">Available Medicines:</span>
              <span className="segment-insights__stat-value">{otcInsight.totalCount}</span>
            </div>

            <div className="segment-insights__stat">
              <span className="segment-insights__stat-label">Risk Level:</span>
              <span
                className="segment-insights__stat-value"
                style={{ color: getRiskColor(otcInsight.averageRiskLevel) }}
              >
                {otcInsight.averageRiskLevel.charAt(0).toUpperCase() + otcInsight.averageRiskLevel.slice(1)}
              </span>
            </div>

            <div className="segment-insights__section">
              <h4 className="segment-insights__subtitle">Common Categories</h4>
              <div className="segment-insights__tags">
                {otcInsight.commonCategories.map((cat) => (
                  <span key={cat} className="segment-insights__tag">
                    {cat}
                  </span>
                ))}
              </div>
            </div>

            <div className="segment-insights__section">
              <h4 className="segment-insights__subtitle">Top Manufacturers</h4>
              <ul className="segment-insights__list">
                {otcInsight.topManufacturers.map((mfg) => (
                  <li key={mfg} className="segment-insights__list-item">
                    {mfg}
                  </li>
                ))}
              </ul>
            </div>

            <p className="segment-insights__description">{otcInsight.description}</p>
          </CardBody>
        </Card>

        {/* Rx Segment */}
        <Card className="segment-insights__card">
          <CardHeader className="segment-insights__header">
            <h3 className="segment-insights__title">⚕️ Prescription (Rx)</h3>
            <div className="segment-insights__percentage" style={{ color: 'var(--warning)' }}>
              {rxInsight.percentage}%
            </div>
          </CardHeader>

          <CardBody className="segment-insights__body">
            <div className="segment-insights__stat">
              <span className="segment-insights__stat-label">Available Medicines:</span>
              <span className="segment-insights__stat-value">{rxInsight.totalCount}</span>
            </div>

            <div className="segment-insights__stat">
              <span className="segment-insights__stat-label">Risk Level:</span>
              <span
                className="segment-insights__stat-value"
                style={{ color: getRiskColor(rxInsight.averageRiskLevel) }}
              >
                {rxInsight.averageRiskLevel.charAt(0).toUpperCase() + rxInsight.averageRiskLevel.slice(1)}
              </span>
            </div>

            <div className="segment-insights__section">
              <h4 className="segment-insights__subtitle">Common Categories</h4>
              <div className="segment-insights__tags">
                {rxInsight.commonCategories.map((cat) => (
                  <span key={cat} className="segment-insights__tag segment-insights__tag--rx">
                    {cat}
                  </span>
                ))}
              </div>
            </div>

            <div className="segment-insights__section">
              <h4 className="segment-insights__subtitle">Top Manufacturers</h4>
              <ul className="segment-insights__list">
                {rxInsight.topManufacturers.map((mfg) => (
                  <li key={mfg} className="segment-insights__list-item">
                    {mfg}
                  </li>
                ))}
              </ul>
            </div>

            <p className="segment-insights__description">{rxInsight.description}</p>
          </CardBody>
        </Card>
      </div>
    </div>
  );
};

export default SegmentInsights;
