import React, { useState } from 'react';
import { useUsageTracking } from '../features/utils/usageTracking';
import { compareMedicineInsights } from '../features/services/aiInsights';
import { addToFavorites, removeFromFavorites, isFavorite } from '../features/services/localStorageService';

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

const STYLES: Record<string, React.CSSProperties> = {
  container: {
    padding: '20px',
    backgroundColor: 'var(--surface-secondary)',
    borderRadius: '8px',
    marginBottom: '20px',
    border: '1px solid var(--border-soft)',
  },
  header: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '20px',
  },
  title: {
    fontSize: '20px',
    fontWeight: 'bold',
    color: 'var(--text-primary)',
  },
  closeButton: {
    padding: '8px 16px',
    backgroundColor: '#ef4444',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  comparisonGrid: {
    display: 'grid',
    gridTemplateColumns: '1fr 1fr',
    gap: '20px',
    marginBottom: '20px',
  },
  medicineCard: {
    backgroundColor: 'var(--surface-primary)',
    padding: '16px',
    borderRadius: '6px',
    border: '1px solid var(--border-soft)',
  },
  medicineHeader: {
    marginBottom: '16px',
    borderBottom: '2px solid #3b82f6',
    paddingBottom: '12px',
  },
  medicineName: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: 'var(--text-primary)',
  },
  medicineMetadata: {
    display: 'flex',
    gap: '12px',
    fontSize: '12px',
    color: 'var(--text-secondary)',
    marginTop: '8px',
    flexWrap: 'wrap',
  },
  badge: {
    padding: '4px 8px',
    borderRadius: '4px',
    fontSize: '11px',
    fontWeight: 'bold',
  },
  otcBadge: {
    backgroundColor: '#d1fae5',
    color: '#065f46',
  },
  rxBadge: {
    backgroundColor: '#dbeafe',
    color: '#1e40af',
  },
  trendingBadge: {
    backgroundColor: '#fef3c7',
    color: '#92400e',
  },
  section: {
    marginBottom: '16px',
  },
  sectionLabel: {
    fontSize: '12px',
    fontWeight: 'bold',
    color: 'var(--text-secondary)',
    textTransform: 'uppercase',
    marginBottom: '4px',
  },
  sectionContent: {
    fontSize: '14px',
    color: 'var(--text-primary)',
    lineHeight: '1.5',
  },
  riskPattern: {
    display: 'inline-block',
    padding: '6px 10px',
    margin: '4px 4px 4px 0',
    backgroundColor: '#fee2e2',
    color: '#991b1b',
    borderRadius: '4px',
    fontSize: '12px',
  },
  insights: {
    backgroundColor: '#eff6ff',
    padding: '12px',
    borderRadius: '4px',
    borderLeft: '4px solid #3b82f6',
    marginTop: '16px',
  },
  insightsTitle: {
    fontWeight: 'bold',
    color: '#1e40af',
    marginBottom: '8px',
  },
  insightsList: {
    fontSize: '13px',
    color: '#1e3a8a',
    lineHeight: '1.6',
  },
  insightItem: {
    marginBottom: '6px',
  },
  actions: {
    display: 'flex',
    gap: '12px',
    marginTop: '16px',
  },
  actionButton: {
    padding: '8px 12px',
    borderRadius: '4px',
    border: '1px solid var(--border-soft)',
    backgroundColor: 'var(--surface-secondary)',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: '500',
  },
  actionButtonActive: {
    backgroundColor: '#fbbf24',
    borderColor: '#f59e0b',
    color: '#78350f',
  },
  exportButton: {
    padding: '10px 16px',
    backgroundColor: '#10b981',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
    fontWeight: '500',
  },
};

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
      <div style={STYLES['container']}>
        <p style={{ color: 'var(--text-secondary)', textAlign: 'center' }}>
          Select medicines to compare
        </p>
      </div>
    );
  }

  return (
    <div style={STYLES['container']} role="region" aria-labelledby="comparison-title">
      <div style={STYLES['header']}>
        <h2 style={STYLES['title']} id="comparison-title">
          Compare{medicines.length > 1 ? ` ${medicines.length} Medicines` : ' Medicine'}
        </h2>
        {onClose && (
          <button
            style={STYLES['closeButton']}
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

      <div style={STYLES['comparisonGrid']}>
        {medicines.map(medicine => (
          <div key={medicine.id} style={STYLES['medicineCard']} role="article">
            <div style={STYLES['medicineHeader']}>
              <div style={STYLES['medicineName']}>{medicine.name}</div>
              <div style={STYLES['medicineMetadata']}>
                <span>{medicine.dosage}</span>
                <span style={{
                  ...STYLES['badge'],
                  ...(medicine.segment === 'OTC' ? STYLES['otcBadge'] : STYLES['rxBadge']),
                }}>
                  {medicine.segment}
                </span>
                {medicine.isTrending && (
                  <span style={{ ...STYLES['badge'], ...STYLES['trendingBadge'] }}>
                    Trending
                  </span>
                )}
              </div>
            </div>

            <div style={STYLES['section']}>
              <div style={STYLES['sectionLabel']}>Category</div>
              <div style={STYLES['sectionContent']}>{medicine.category}</div>
            </div>

            <div style={STYLES['section']}>
              <div style={STYLES['sectionLabel']}>Manufacturer</div>
              <div style={STYLES['sectionContent']}>{medicine.manufacturer}</div>
            </div>

            <div style={STYLES['section']}>
              <div style={STYLES['sectionLabel']}>Why It's Used</div>
              <div style={STYLES['sectionContent']}>{medicine.explanation}</div>
            </div>

            <div style={STYLES['section']}>
              <div style={STYLES['sectionLabel']}>Primary Uses</div>
              <div style={STYLES['sectionContent']}>{medicine.uses}</div>
            </div>

            <div style={STYLES['section']}>
              <div style={STYLES['sectionLabel']}>Side Effects</div>
              <div style={STYLES['sectionContent']}>{medicine.sideEffects}</div>
            </div>

            {medicine.riskPatterns.length > 0 && (
              <div style={STYLES['section']}>
                <div style={STYLES['sectionLabel']}>Risk Patterns</div>
                <div>
                  {medicine.riskPatterns.map(pattern => (
                    <span key={pattern} style={STYLES['riskPattern']}>
                      {pattern}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div style={STYLES['actions']}>
              <button
                style={{
                  ...STYLES['actionButton'],
                  ...(favorites.has(medicine.id) && STYLES['actionButtonActive']),
                }}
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
        <div style={STYLES['insights']}>
          <div style={STYLES['insightsTitle']}>Comparison Insights</div>
          <div style={STYLES['insightsList']}>
            {comparisonInsights.similarities.length > 0 && (
              <div style={STYLES['insightItem']}>
                <strong>Similarities:</strong> {comparisonInsights.similarities.join(', ')}
              </div>
            )}
            {comparisonInsights.differences.length > 0 && (
              <div style={STYLES['insightItem']}>
                <strong>Key Differences:</strong> {comparisonInsights.differences.join(', ')}
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
        <button
          style={STYLES['exportButton']}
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
