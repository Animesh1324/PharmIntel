import React from 'react';
import { type Medicine } from '../medicine-search/useMedicineSearch';
import { useRiskAnalysis } from './useAIInsights';
import { Alert } from '../../shared/Alert';
import { Card, CardHeader, CardBody } from '../../shared/Card';
import './styles/AIInsights.css';

interface RiskHighlightsProps {
  medicine: Medicine | null;
}

/**
 * RiskHighlights Component
 * Displays risk patterns and patterns identified from known usage patterns
 */
export const RiskHighlights: React.FC<RiskHighlightsProps> = ({ medicine }) => {
  const riskAnalysis = useRiskAnalysis(medicine);

  if (!medicine || !riskAnalysis || riskAnalysis.riskPatterns.length === 0) {
    return null;
  }

  const riskSeverity = riskAnalysis.riskLevel === 'high' ? 'error' : 'warning';

  return (
    <div className="risk-highlights">
      <Card className="risk-highlights__card">
        <CardHeader className="risk-highlights__header">
          <h3 className="risk-highlights__title">🔍 Risk Pattern Analysis</h3>
          <div className={`risk-highlights__severity risk-highlights__severity--${riskAnalysis.riskLevel}`}>
            Risk Level: <strong>{riskAnalysis.riskLevel.toUpperCase()}</strong>
          </div>
        </CardHeader>

        <CardBody className="risk-highlights__body">
          {/* Risk Categories */}
          {riskAnalysis.riskCategories.length > 0 && (
            <section className="risk-highlights__section">
              <h4 className="risk-highlights__subtitle">Risk Categories</h4>
              <div className="risk-highlights__categories">
                {riskAnalysis.riskCategories.map((category) => (
                  <span key={category} className="risk-highlights__category-tag">
                    {category}
                  </span>
                ))}
              </div>
            </section>
          )}

          {/* Detailed Risk Patterns */}
          <section className="risk-highlights__section">
            <h4 className="risk-highlights__subtitle">Known Risk Patterns</h4>
            <div className="risk-highlights__patterns">
              {riskAnalysis.riskPatterns.map((pattern, idx) => (
                <Alert
                  key={idx}
                  variant={riskSeverity}
                  className="risk-highlights__pattern-alert"
                >
                  {pattern}
                </Alert>
              ))}
            </div>
          </section>

          {/* Interaction Warnings */}
          {riskAnalysis.riskPatterns.some(
            (p) =>
              p.toLowerCase().includes('interaction') ||
              p.toLowerCase().includes('contraindication')
          ) && (
            <section className="risk-highlights__section">
              <h4 className="risk-highlights__subtitle">⚠️ Possible Drug Interactions</h4>
              <p className="risk-highlights__text">
                This medicine may interact with other medications. Review all your current medications with
                your healthcare provider.
              </p>
            </section>
          )}

          {/* Medical Supervision Note */}
          <div className="risk-highlights__note">
            <p>
              🩺 <strong>Medical Supervision:</strong> This medicine has reported risk patterns that require
              healthcare provider monitoring. Do not self-medicate.
            </p>
          </div>
        </CardBody>
      </Card>
    </div>
  );
};

export default RiskHighlights;
