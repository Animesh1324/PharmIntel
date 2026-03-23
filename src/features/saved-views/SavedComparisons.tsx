import React, { useState, useEffect } from 'react';
import { useUsageTracking } from '../utils/usageTracking';
import {
  getSavedComparisons,
  deleteSavedComparison,
  updateSavedComparison,
  getSavedComparison,
} from '../services/localStorageService';
import MedicineComparison from '../../shared/MedicineComparison';
import styles from './SavedComparisons.module.css';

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

interface SavedComparison {
  id: string;
  name: string;
  medicineIds: number[];
  createdAt: number;
  updatedAt: number;
  notes: string;
}

interface SavedComparisonsProps {
  allMedicines: Medicine[];
}

const SavedComparisons: React.FC<SavedComparisonsProps> = ({ allMedicines }) => {
  const tracking = useUsageTracking('SavedComparisons');
  const [comparisons, setComparisons] = useState<SavedComparison[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingNotes, setEditingNotes] = useState<string>('');

  const loadComparisons = () => {
    const saved = getSavedComparisons();
    setComparisons(saved);
  };

  useEffect(() => {
    tracking.trackView();
    loadComparisons();
  }, [tracking]);

  const handleSelectComparison = (id: string) => {
    tracking.trackInteraction(`view_comparison_${id}`);
    const comparison = getSavedComparison(id);
    if (comparison) {
      setSelectedId(id);
      setEditingNotes(comparison.notes);
    }
  };

  const handleDeleteComparison = (id: string, event: React.MouseEvent) => {
    event.stopPropagation();
    tracking.trackInteraction(`delete_comparison_${id}`);

    if (window.confirm('Are you sure you want to delete this comparison?')) {
      deleteSavedComparison(id);
      loadComparisons();
      if (selectedId === id) {
        setSelectedId(null);
      }
    }
  };

  const handleSaveNotes = (id: string) => {
    tracking.trackInteraction(`save_notes_${id}`);
    updateSavedComparison(id, { notes: editingNotes });
    loadComparisons();
  };

  const selectedComparison = selectedId
    ? getSavedComparison(selectedId)
    : null;

  const selectedMedicines = selectedComparison
    ? selectedComparison.medicineIds
      .map(id => allMedicines.find(m => m.id === id))
      .filter((m): m is Medicine => m !== undefined)
    : [];

  const formatDate = (timestamp: number) => {
    return new Date(timestamp).toLocaleDateString(undefined, {
      month: 'short',
      day: 'numeric',
      year: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (selectedComparison && selectedMedicines.length > 0) {
    return (
      <div className={styles['container']}>
        <div className={styles['detailView']}>
          <div className={styles['detailHeader']}>
            <div>
              <h2 className={styles['detailTitle']}>{selectedComparison.name}</h2>
              <p className={styles['subtitle']}>
                Created {formatDate(selectedComparison.createdAt)}
              </p>
            </div>
            <button
              className={styles['backButton']}
              onClick={() => {
                tracking.trackInteraction('back_to_list');
                setSelectedId(null);
              }}
              aria-label="Back to comparisons list"
            >
              ← Back
            </button>
          </div>

          <div className={styles['notesSection']}>
            <label className={styles['notesLabel']}>
              Notes
            </label>
            <textarea
              className={styles['notesInput']}
              value={editingNotes}
              onChange={e => setEditingNotes(e.target.value)}
              placeholder="Add notes about this comparison..."
              rows={3}
            />
            <button
              className={styles['saveNotesButton']}
              onClick={() => handleSaveNotes(selectedComparison.id)}
            >
              💾 Save Notes
            </button>
          </div>

          <MedicineComparison
            medicines={selectedMedicines}
            onClose={() => setSelectedId(null)}
          />
        </div>
      </div>
    );
  }

  return (
    <div className={styles['container']}>
      <div className={styles['header']}>
        <h1 className={styles['title']}>Saved Comparisons</h1>
        <p className={styles['subtitle']}>
          {comparisons.length} saved comparison{comparisons.length !== 1 ? 's' : ''}
        </p>
      </div>

      {comparisons.length === 0 ? (
        <div className={styles['emptyState']}>
          <div className={styles['emptyIcon']}>📊</div>
          <p className={styles['emptyText']}>No saved comparisons yet</p>
          <small className={styles['emptyHint']}>
            Create a comparison from the medicine search to save it here
          </small>
        </div>
      ) : (
        <div className={styles['comparisonsList']}>
          {comparisons.map(comparison => (
            <div
              key={comparison.id}
              className={styles['comparisonCard']}
            >
              <div className={styles['comparisonName']}>{comparison.name}</div>

              <div className={styles['medicineCount']}>
                {comparison.medicineIds.length} medicine{comparison.medicineIds.length !== 1 ? 's' : ''}
              </div>

              <div className={styles['medicineList']}>
                {comparison.medicineIds.map((medId, idx) => {
                  const medicine = allMedicines.find(m => m.id === medId);
                  return (
                    <div key={medId} className={styles['medicineItem']}>
                      {idx + 1}. {medicine?.name || 'Unknown'}
                    </div>
                  );
                })}
              </div>

              {comparison.notes && (
                <div className={styles['notes']}>
                  <strong>Notes:</strong> {comparison.notes}
                </div>
              )}

              <div className={styles['timestamp']}>
                {formatDate(comparison.updatedAt)}
              </div>

              <div className={styles['actions']}>
                <button
                  className={`${styles['button']} ${styles['loadButton']}`}
                  onClick={() => handleSelectComparison(comparison.id)}
                  aria-label={`View comparison: ${comparison.name}`}
                >
                  View
                </button>
                <button
                  className={`${styles['button']} ${styles['deleteButton']}`}
                  onClick={(e) => handleDeleteComparison(comparison.id, e)}
                  aria-label={`Delete comparison: ${comparison.name}`}
                >
                  🗑️
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default SavedComparisons;
