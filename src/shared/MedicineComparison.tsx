import React, { useState } from 'react';
import { useUsageTracking } from '../features/utils/usageTracking';
import { compareMedicineInsights } from '../features/services/aiInsights';
import { addToFavorites, removeFromFavorites, isFavorite } from '../features/services/localStorageService';
import styles from './MedicineComparison.module.css';

interface Medicine {
  id: number;
  name: string;
  dosage: string;
  category: string;
  uses: string;
  sideEffects: string;
  source: string;
  explanation: string;
  manufacturer: string;
  segment: string;
  isTrending: boolean;
  riskPatterns: string[];
  relatedMedicines: number[];
}

interface MedicineComparisonProps {
  medicines: Medicine[];
  onClose?: () => void;
}

const MedicineComparison: React.FC<MedicineComparisonProps> = ({
  medicines,
  onClose,
}) => {
  const tracking = useUsageTracking('MedicineComparison');
  const [favorites, setFavorites] = useState<Set<number>>(
    new Set(medicines.map(m => (isFavorite(m.id) ? m.id : null)).filter((id): id is number => id !== null))
  );

  const handleExport = () => {
    tracking.trackInteraction('export_comparison');

    const exportData = medicines
      .map(m => `${m.name} (${m.dosage})\n${m.explanation}\n\nSide Effects: ${m.sideEffects}\n`)
      .join('\n---\n\n');

    const blob = new Blob([exportData], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `medicine-comparison-${Date.now()}.txt`;
    link.click();
    URL.revokeObjectURL(url);
  };

  const toggleFavorite = (medicineId: number, medicineName: string) => {
    tracking.trackInteraction(`toggle_favorite_${medicineId}`);

    if (isFavorite(medicineId)) {
      removeFromFavorites(medicineId);
      setFavorites(prev => {
        const newSet = new Set(prev);
        newSet.delete(medicineId);
        return newSet;
      });
    } else {
      addToFavorites(medicineId, medicineName);
      setFavorites(prev => new Set(prev).add(medicineId));
    }
  };

  const comparisonInsights =
    medicines.length === 2 && medicines[0] && medicines[1]
      ? compareMedicineInsights(medicines[0].id, medicines[1].id, medicines)
      : null;

  if (medicines.length === 0) {
    return (
      <div className={styles['container']}>
        <p className={styles['emptyMessage']}>
          Select medicines to compare
        </p>
      </div>
    );
  }

  return (
    <div className={styles['container']} role="region" aria-labelledby="comparison-title">
      <div className={styles['header']}>
        <h2 className={styles['title']} id="comparison-title">
          Compare{medicines.length > 1 ? ` ${medicines.length} Medicines` : ' Medicine'}
        </h2>
        {onClose && (
          <button
            className={styles['closeButton']}
            onClick={() => {
              tracking.trackInteraction('close_comparison');
              onClose();
            }}
            aria-label="Close comparison"
          >
            Close
          </button>
        )}
      </div>

      <div className={styles['comparisonGrid']}>
        {medicines.map(medicine => (
          <div key={medicine.id} className={styles['medicineCard']} role="article">
            <div className={styles['medicineHeader']}>
              <div className={styles['medicineName']}>{medicine.name}</div>
              <div className={styles['medicineMetadata']}>
                <span>{medicine.dosage}</span>
                <span className={`${styles['badge']} ${medicine.segment === 'OTC' ? styles['otcBadge'] : styles['rxBadge']}`}>
                  {medicine.segment}
                </span>
                {medicine.isTrending && (
                  <span className={`${styles['badge']} ${styles['trendingBadge']}`}>
                    Trending
                  </span>
                )}
              </div>
            </div>

            <div className={styles['section']}>
              <div className={styles['sectionLabel']}>Category</div>
              <div className={styles['sectionContent']}>{medicine.category}</div>
            </div>

            <div className={styles['section']}>
              <div className={styles['sectionLabel']}>Manufacturer</div>
              <div className={styles['sectionContent']}>{medicine.manufacturer}</div>
            </div>

            <div className={styles['section']}>
              <div className={styles['sectionLabel']}>Why It's Used</div>
              <div className={styles['sectionContent']}>{medicine.explanation}</div>
            </div>

            <div className={styles['section']}>
              <div className={styles['sectionLabel']}>Primary Uses</div>
              <div className={styles['sectionContent']}>{medicine.uses}</div>
            </div>

            <div className={styles['section']}>
              <div className={styles['sectionLabel']}>Side Effects</div>
              <div className={styles['sectionContent']}>{medicine.sideEffects}</div>
            </div>

            {medicine.riskPatterns.length > 0 && (
              <div className={styles['section']}>
                <div className={styles['sectionLabel']}>Risk Patterns</div>
                <div>
                  {medicine.riskPatterns.map(pattern => (
                    <span key={pattern} className={styles['riskPattern']}>
                      {pattern}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className={styles['actions']}>
              <button
                className={`${styles['actionButton']} ${favorites.has(medicine.id) ? styles['actionButtonActive'] : ''}`}
                onClick={() => toggleFavorite(medicine.id, medicine.name)}
                aria-label={
                  favorites.has(medicine.id)
                    ? `Remove ${medicine.name} from favorites`
                    : `Add ${medicine.name} to favorites`
                }
              >
                {favorites.has(medicine.id) ? '★ Favorite' : '☆ Favorite'}
              </button>
            </div>
          </div>
        ))}
      </div>

      {comparisonInsights && medicines.length === 2 && (
        <div className={styles['insights']}>
          <div className={styles['insightsTitle']}>Comparison Insights</div>
          <div className={styles['insightsList']}>
            {comparisonInsights.similarities.length > 0 && (
              <div className={styles['insightItem']}>
                <strong>Similarities:</strong> {comparisonInsights.similarities.join(', ')}
              </div>
            )}
            {comparisonInsights.differences.length > 0 && (
              <div className={styles['insightItem']}>
                <strong>Key Differences:</strong> {comparisonInsights.differences.join(', ')}
              </div>
            )}
          </div>
        </div>
      )}

      <div className={styles['bottomActions']}>
        <button
          className={styles['exportButton']}
          onClick={handleExport}
          aria-label="Export comparison data"
        >
          📥 Export Comparison
        </button>
      </div>
    </div>
  );
};

export default MedicineComparison;

