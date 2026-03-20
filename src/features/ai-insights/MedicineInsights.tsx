import React from 'react';
import { type Medicine } from '../medicine-search/useMedicineSearch';
import { useAIInsights, useRiskAnalysis } from './useAIInsights';
import { Alert } from '../../shared/Alert';
import { Card, CardHeader, CardBody, CardFooter } from '../../shared/Card';
import './styles/AIInsights.css';

interface MedicineInsightsProps {
  medicine: Medicine | null;
  onClose?: () => void;
}

/**
 * MedicineInsights Component
 * Displays AI-augmented insights about why a medicine is used and key risk information
 */
export const MedicineInsights: React.FC<MedicineInsightsProps> = ({ medicine, onClose }) => {
  const insights = useAIInsights(medicine);
  const riskAnalysis = useRiskAnalysis(medicine);

  if (!medicine || !insights || !riskAnalysis) {
    return null;
  }

  return (
    <div className="medicine-insights">
      <Card className="medicine-insights__card">
        <CardHeader className="medicine-insights__header">
          <h2 className="medicine-insights__title">{medicine.name}</h2>
          <div className="medicine-insights__meta">
            <span className="medicine-insights__dosage">{medicine.dosage}</span>
            {medicine.segment && (
              <span className={`medicine-insights__badge medicine-insights__badge--${medicine.segment.toLowerCase()}`}>
                {medicine.segment === 'OTC' ? 'Over-the-Counter' : 'Prescription'}
              </span>
            )}
            {insights.isTrending && (
              <span className="medicine-insights__badge medicine-insights__badge--trending">Trending</span>
            )}
          </div>
        </CardHeader>

        <CardBody className="medicine-insights__body">
          {/* Why Used Section */}
          <section className="medicine-insights__section">
            <h3 className="medicine-insights__subtitle">💊 Why This Medicine Is Used</h3>
            <div className="medicine-insights__content">
              <p className="medicine-insights__text">{insights.whyUsed}</p>
              <div className="medicine-insights__tags">
                <span className="medicine-insights__tag">{insights.usageCategory}</span>
                <span className="medicine-insights__tag medicine-insights__tag--muted">
                  {medicine.category}
                </span>
              </div>
            </div>
          </section>

          {/* Risk Highlights Section */}
          {insights.riskHighlights.length > 0 && (
            <section className="medicine-insights__section">
              <h3 className="medicine-insights__subtitle">⚠️ Important Safety Considerations</h3>
              <div className="medicine-insights__risks">
                {insights.riskHighlights.map((risk, idx) => (
                  <Alert
                    key={idx}
                    variant="warning"
                    title="Safety Note"
                    className="medicine-insights__risk-alert"
                  >
                    {risk}
                  </Alert>
                ))}
              </div>
            </section>
          )}

          {/* Warnings Section */}
          {riskAnalysis.warnings.length > 0 && (
            <section className="medicine-insights__section">
              <h3 className="medicine-insights__subtitle">🚨 Important Warnings</h3>
              <div className="medicine-insights__warnings">
                {riskAnalysis.warnings.map((warning, idx) => (
                  <div key={idx} className="medicine-insights__warning">
                    <span className="medicine-insights__warning-icon">⚠️</span>
                    <span className="medicine-insights__warning-text">{warning}</span>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* Additional Info */}
          <section className="medicine-insights__section">
            <h3 className="medicine-insights__subtitle">ℹ️ Additional Information</h3>
            <div className="medicine-insights__info-grid">
              <div className="medicine-insights__info-item">
                <span className="medicine-insights__info-label">Manufacturer:</span>
                <span className="medicine-insights__info-value">{medicine.manufacturer}</span>
              </div>
              <div className="medicine-insights__info-item">
                <span className="medicine-insights__info-label">Segment:</span>
                <span className="medicine-insights__info-value">
                  {medicine.segment === 'OTC' ? 'Over-the-Counter' : 'Prescription'}
                </span>
              </div>
              <div className="medicine-insights__info-item">
                <span className="medicine-insights__info-label">Side Effects:</span>
                <span className="medicine-insights__info-value">{medicine.sideEffects}</span>
              </div>
            </div>
          </section>

          {/* Disclaimer */}
          <div className="medicine-insights__disclaimer">
            <p className="medicine-insights__disclaimer-text">
              This information is for educational purposes only and should not replace professional medical advice.
              Always consult with a qualified healthcare provider before starting, stopping, or changing any medication.
            </p>
          </div>
        </CardBody>

        {onClose && (
          <CardFooter className="medicine-insights__footer">
            <button onClick={onClose} className="medicine-insights__close-button">
              Close
            </button>
          </CardFooter>
        )}
      </Card>
    </div>
  );
};

export default MedicineInsights;
