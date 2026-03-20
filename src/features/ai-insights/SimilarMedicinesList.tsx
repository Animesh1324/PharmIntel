import React from 'react';
import { type Medicine } from '../medicine-search/useMedicineSearch';
import { useRelatedMedicines, useSimilarMedicinesByCategory } from './useAIInsights';
import { Card, CardHeader, CardBody } from '../../shared/Card';
import './styles/AIInsights.css';

interface SimilarMedicinesListProps {
  medicine: Medicine | null;
  allMedicines: Medicine[];
  onSelectMedicine?: (medicine: Medicine) => void;
}

/**
 * SimilarMedicinesList Component
 * Displays medicines similar to the selected one based on related IDs and category
 */
export const SimilarMedicinesList: React.FC<SimilarMedicinesListProps> = ({
  medicine,
  allMedicines,
  onSelectMedicine,
}) => {
  const relatedByCategory = useSimilarMedicinesByCategory(medicine, allMedicines);
  const relatedById = useRelatedMedicines(medicine?.relatedMedicines || [], allMedicines);

  // Combine and dedupe
  const allRelated = Array.from(
    new Map([...relatedByCategory, ...relatedById].map((m) => [m.id, m])).values()
  ).slice(0, 6);

  if (!medicine || allRelated.length === 0) {
    return null;
  }

  return (
    <div className="similar-medicines">
      <Card className="similar-medicines__card">
        <CardHeader className="similar-medicines__header">
          <h3 className="similar-medicines__title">🔗 Similar Medicines</h3>
          <p className="similar-medicines__subtitle">
            Other options in the {medicine.category} category
          </p>
        </CardHeader>

        <CardBody className="similar-medicines__body">
          <div className="similar-medicines__list">
            {allRelated.map((relatedMedicine) => (
              <div
                key={relatedMedicine.id}
                className="similar-medicines__item"
                onClick={() => onSelectMedicine?.(relatedMedicine)}
                role="button"
                tabIndex={0}
                onKeyPress={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    onSelectMedicine?.(relatedMedicine);
                  }
                }}
              >
                <div className="similar-medicines__item-header">
                  <h4 className="similar-medicines__item-name">{relatedMedicine.name}</h4>
                  <span className="similar-medicines__item-dosage">{relatedMedicine.dosage}</span>
                </div>

                <p className="similar-medicines__item-category">{relatedMedicine.category}</p>

                <div className="similar-medicines__item-meta">
                  {relatedMedicine.segment && (
                    <span className={`similar-medicines__item-badge similar-medicines__item-badge--${relatedMedicine.segment.toLowerCase()}`}>
                      {relatedMedicine.segment}
                    </span>
                  )}
                  {relatedMedicine.manufacturer && (
                    <span className="similar-medicines__item-manufacturer">
                      {relatedMedicine.manufacturer}
                    </span>
                  )}
                </div>

                <p className="similar-medicines__item-uses">{relatedMedicine.uses}</p>

                {relatedMedicine.isTrending && (
                  <div className="similar-medicines__trending">📈 Currently Trending</div>
                )}
              </div>
            ))}
          </div>

          <p className="similar-medicines__note">
            💡 Click on a medicine to view its detailed insights and safety information.
          </p>
        </CardBody>
      </Card>
    </div>
  );
};

export default SimilarMedicinesList;
