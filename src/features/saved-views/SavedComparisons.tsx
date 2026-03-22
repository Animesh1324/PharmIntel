import React, { useState, useEffect } from 'react';
import { useUsageTracking } from '../utils/usageTracking';
import {
  getSavedComparisons,
  deleteSavedComparison,
  updateSavedComparison,
  getSavedComparison,
} from '../services/localStorageService';
import MedicineComparison from '../../shared/MedicineComparison';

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

const STYLES: Record<string, React.CSSProperties> = {
  container: {
    padding: '20px',
  },
  header: {
    marginBottom: '20px',
  },
  title: {
    fontSize: '24px',
    fontWeight: 'bold',
    color: 'var(--text-primary)',
  },
  subtitle: {
    fontSize: '14px',
    color: 'var(--text-secondary)',
    marginTop: '4px',
  },
  emptyState: {
    textAlign: 'center',
    padding: '40px 20px',
    backgroundColor: 'var(--surface-secondary)',
    borderRadius: '8px',
    border: '1px dashed var(--border-soft)',
  },
  emptyIcon: {
    fontSize: '48px',
    marginBottom: '16px',
  },
  emptyText: {
    color: 'var(--text-secondary)',
    marginBottom: '12px',
  },
  comparisonsList: {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
    gap: '16px',
    marginBottom: '20px',
  },
  comparisonCard: {
    backgroundColor: 'var(--surface-tertiary)',
    border: '1px solid var(--border-soft)',
    borderRadius: '8px',
    padding: '16px',
    cursor: 'pointer',
    transition: 'all 0.2s ease',
  },
  comparisonCardHover: {
    boxShadow: 'var(--shadow-md)',
    borderColor: 'var(--accent)',
  },
  comparisonName: {
    fontSize: '16px',
    fontWeight: 'bold',
    color: 'var(--text-primary)',
    marginBottom: '8px',
  },
  medicineCount: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
    marginBottom: '12px',
  },
  medicineList: {
    fontSize: '12px',
    color: 'var(--text-primary)',
    marginBottom: '12px',
    maxHeight: '60px',
    overflowY: 'auto',
  },
  medicineItem: {
    padding: '4px 0',
    borderBottom: '1px solid var(--border-soft)',
  },
  notes: {
    fontSize: '12px',
    color: 'var(--text-secondary)',
    fontStyle: 'italic',
    marginBottom: '12px',
    maxHeight: '40px',
    overflowY: 'auto',
  },
  timestamp: {
    fontSize: '11px',
    color: 'var(--text-tertiary)',
    marginBottom: '12px',
  },
  actions: {
    display: 'flex',
    gap: '8px',
  },
  button: {
    padding: '6px 12px',
    borderRadius: '4px',
    border: '1px solid var(--border-soft)',
    backgroundColor: 'var(--surface-secondary)',
    cursor: 'pointer',
    fontSize: '12px',
    fontWeight: '500',
  },
  loadButton: {
    backgroundColor: 'var(--accent)',
    color: 'white',
    borderColor: 'var(--accent)',
    flex: 1,
  },
  deleteButton: {
    backgroundColor: 'var(--danger)',
    color: 'white',
    borderColor: 'var(--danger)',
    padding: '6px 12px',
  },
  detailView: {
    marginBottom: '20px',
  },
  detailHeader: {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: '16px',
  },
  detailTitle: {
    fontSize: '18px',
    fontWeight: 'bold',
    color: 'var(--text-primary)',
  },
  backButton: {
    padding: '8px 16px',
    backgroundColor: 'var(--surface-secondary)',
    border: '1px solid var(--border-soft)',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
  },
  notesInput: {
    width: '100%',
    padding: '12px',
    borderRadius: '4px',
    border: '1px solid var(--border-soft)',
    fontSize: '14px',
    marginBottom: '12px',
    fontFamily: 'inherit',
    backgroundColor: 'var(--surface-secondary)',
    color: 'var(--text-primary)',
  },
  saveNotesButton: {
    padding: '8px 16px',
    backgroundColor: 'var(--success)',
    color: 'white',
    border: 'none',
    borderRadius: '4px',
    cursor: 'pointer',
    fontSize: '14px',
  },
};

const SavedComparisons: React.FC<SavedComparisonsProps> = ({ allMedicines }) => {
  const tracking = useUsageTracking('SavedComparisons');
  const [comparisons, setComparisons] = useState<SavedComparison[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingNotes, setEditingNotes] = useState<string>('');
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [hoverCard, setHoverCard] = useState(false);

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
      <div style={STYLES['container']}>
        <div style={STYLES['detailView']}>
          <div style={STYLES['detailHeader']}>
            <div>
              <h2 style={STYLES['detailTitle']}>{selectedComparison.name}</h2>
              <p style={STYLES['subtitle']}>
                Created {formatDate(selectedComparison.createdAt)}
              </p>
            </div>
            <button
              style={STYLES['backButton']}
              onClick={() => {
                tracking.trackInteraction('back_to_list');
                setSelectedId(null);
              }}
              aria-label="Back to comparisons list"
            >
              ← Back
            </button>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <label style={{ fontWeight: 'bold', display: 'block', marginBottom: '8px' }}>
              Notes
            </label>
            <textarea
              style={STYLES['notesInput']}
              value={editingNotes}
              onChange={e => setEditingNotes(e.target.value)}
              placeholder="Add notes about this comparison..."
              rows={3}
            />
            <button
              style={STYLES['saveNotesButton']}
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
    <div style={STYLES['container']}>
      <div style={STYLES['header']}>
        <h1 style={STYLES['title']}>Saved Comparisons</h1>
        <p style={STYLES['subtitle']}>
          {comparisons.length} saved comparison{comparisons.length !== 1 ? 's' : ''}
        </p>
      </div>

      {comparisons.length === 0 ? (
        <div style={STYLES['emptyState']}>
          <div style={STYLES['emptyIcon']}>📊</div>
          <p style={STYLES['emptyText']}>No saved comparisons yet</p>
          <small style={{ color: 'var(--text-tertiary)' }}>
            Create a comparison from the medicine search to save it here
          </small>
        </div>
      ) : (
        <div style={STYLES['comparisonsList']}>
          {comparisons.map(comparison => (
            <div
              key={comparison.id}
              style={{
                ...STYLES['comparisonCard'],
                ...(hoveredId === comparison.id && hoverCard ? STYLES['comparisonCardHover'] : {}),
              }}
              role="button"
              tabIndex={0}
              onClick={() => handleSelectComparison(comparison.id)}
              onMouseEnter={() => {
                setHoveredId(comparison.id);
                setHoverCard(true);
              }}
              onMouseLeave={() => {
                setHoveredId(null);
                setHoverCard(false);
              }}
              onKeyDown={e => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleSelectComparison(comparison.id);
                }
              }}
              aria-label={`Open comparison: ${comparison.name}`}
            >
              <div style={STYLES['comparisonName']}>{comparison.name}</div>

              <div style={STYLES['medicineCount']}>
                {comparison.medicineIds.length} medicine{comparison.medicineIds.length !== 1 ? 's' : ''}
              </div>

              <div style={STYLES['medicineList']}>
                {comparison.medicineIds.map((medId, idx) => {
                  const medicine = allMedicines.find(m => m.id === medId);
                  return (
                    <div key={medId} style={STYLES['medicineItem']}>
                      {idx + 1}. {medicine?.name || 'Unknown'}
                    </div>
                  );
                })}
              </div>

              {comparison.notes && (
                <div style={STYLES['notes']}>
                  <strong>Notes:</strong> {comparison.notes}
                </div>
              )}

              <div style={STYLES['timestamp']}>
                {formatDate(comparison.updatedAt)}
              </div>

              <div style={STYLES['actions']}>
                <button
                  style={{ ...STYLES['button'], ...STYLES['loadButton'] }}
                  onClick={() => handleSelectComparison(comparison.id)}
                  aria-label={`View comparison: ${comparison.name}`}
                >
                  View
                </button>
                <button
                  style={{ ...STYLES['button'], ...STYLES['deleteButton'] }}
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
