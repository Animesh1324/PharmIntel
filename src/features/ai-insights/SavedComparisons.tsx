import React, { useState, useMemo } from 'react';
import type { SavedComparison } from './localStorageService';
import { localStorageService } from './localStorageService';
import { type Medicine } from '../medicine-search/useMedicineSearch';
import mockMedicinesData from '../../shared/data/mockMedicines.json';

const mockMedicines = mockMedicinesData as Medicine[];

interface SavedComparisonsProps {
  onLoadComparison?: (medicineIds: number[]) => void;
  medicines?: Medicine[];
}

export const SavedComparisons: React.FC<SavedComparisonsProps> = ({ onLoadComparison, medicines = mockMedicines }) => {
  const [comparisons, setComparisons] = useState<SavedComparison[]>(localStorageService.getComparisons());
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editingTitle, setEditingTitle] = useState<string>('');
  const [editingNotes, setEditingNotes] = useState<string>('');

  // Get selected comparison
  const selectedComparison = useMemo(() => {
    return comparisons.find((c) => c.id === selectedId);
  }, [comparisons, selectedId]);

  // Get medicines for selected comparison
  const selectedMedicines = useMemo(() => {
    if (!selectedComparison) return [];
    return selectedComparison.medicineIds.map((id) => medicines.find((m: Medicine) => m.id === id)).filter((m: Medicine | undefined) => m !== undefined) as Medicine[];
  }, [selectedComparison, medicines]);

  // Handle delete comparison
  const handleDelete = (id: string) => {
    if (window.confirm('Are you sure you want to delete this comparison?')) {
      localStorageService.deleteComparison(id);
      setComparisons(localStorageService.getComparisons());
      if (selectedId === id) setSelectedId(null);
    }
  };

  // Handle edit mode
  const handleEditStart = (comparison: SavedComparison) => {
    setEditingId(comparison.id);
    setEditingTitle(comparison.title || 'Comparison');
    setEditingNotes(comparison.notes || '');
  };

  // Handle save edit
  const handleSaveEdit = () => {
    if (editingId) {
      localStorageService.updateComparison(editingId, {
        title: editingTitle,
        notes: editingNotes,
      });
      setComparisons(localStorageService.getComparisons());
      setEditingId(null);
    }
  };

  // Handle load comparison
  const handleLoadComparison = (medicineIds: number[]) => {
    onLoadComparison?.(medicineIds);
  };

  // Handle export comparison
  const handleExportComparison = (comparison: SavedComparison) => {
    const data = {
      title: comparison.title,
      medicines: selectedMedicines,
      notes: comparison.notes,
      createdAt: new Date(comparison.createdAt).toISOString(),
      updatedAt: new Date(comparison.updatedAt).toISOString(),
    };

    const json = JSON.stringify(data, null, 2);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `comparison_${comparison.id.split('_')[1]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  };

  // Handle clear all
  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to delete all comparisons?')) {
      localStorageService.clearComparisons();
      setComparisons([]);
      setSelectedId(null);
    }
  };

  // Empty state
  if (comparisons.length === 0) {
    return (
      <div className="ai-empty-state">
        <div className="ai-empty-icon">⚖️</div>
        <h3 className="ai-empty-title">No Saved Comparisons</h3>
        <p className="ai-empty-message">Save medicine comparisons to review them later and track changes over time.</p>
      </div>
    );
  }

  return (
    <div className="ai-comparisons-container">
      {/* Main Layout: List + Detail */}
      <div className="ai-comparisons-layout">
        {/* Left: Comparison List */}
        <div className="ai-comparisons-sidebar">
          <div className="ai-comparisons-header">
            <h3 className="ai-comparisons-title">Saved Comparisons</h3>
            <span className="ai-comparisons-count">{comparisons.length}</span>
            <button onClick={handleClearAll} className="ai-clear-comparisons-btn" title="Delete all comparisons">
              🗑️
            </button>
          </div>

          <div className="ai-comparisons-list">
            {comparisons.map((comparison) => (
              <button
                key={comparison.id}
                onClick={() => setSelectedId(comparison.id)}
                className={`ai-comparison-item ${selectedId === comparison.id ? 'active' : ''}`}
              >
                <div className="ai-comparison-item-main">
                  <p className="ai-comparison-item-title">{comparison.title || 'Comparison'}</p>
                  <p className="ai-comparison-item-meta">{comparison.medicineIds.length} medicines</p>
                  <p className="ai-comparison-item-date">{new Date(comparison.updatedAt).toLocaleDateString()}</p>
                </div>

                <div className="ai-comparison-item-actions">
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      handleDelete(comparison.id);
                    }}
                    className="ai-delete-comparison-btn"
                    title="Delete"
                  >
                    ✕
                  </button>
                </div>
              </button>
            ))}
          </div>
        </div>

        {/* Right: Comparison Detail */}
        {selectedComparison && (
          <div className="ai-comparison-detail">
            {/* Header */}
            {editingId === selectedComparison.id ? (
              <div className="ai-detail-edit-mode">
                <input
                  type="text"
                  value={editingTitle}
                  onChange={(e) => setEditingTitle(e.target.value)}
                  className="ai-edit-input"
                  placeholder="Comparison title..."
                />
                <div className="ai-detail-edit-actions">
                  <button onClick={handleSaveEdit} className="ai-save-btn">
                    Save
                  </button>
                  <button onClick={() => setEditingId(null)} className="ai-cancel-btn">
                    Cancel
                  </button>
                </div>
              </div>
            ) : (
              <div className="ai-detail-header">
                <h4 className="ai-detail-title">{selectedComparison.title || 'Comparison'}</h4>
                <div className="ai-detail-header-actions">
                  <button
                    onClick={() => handleEditStart(selectedComparison)}
                    className="ai-edit-btn"
                    title="Edit title"
                  >
                    ✎
                  </button>
                  <button
                    onClick={() => handleExportComparison(selectedComparison)}
                    className="ai-export-btn"
                    title="Export comparison"
                  >
                    📥
                  </button>
                </div>
              </div>
            )}

            {/* Meta Info */}
            <div className="ai-detail-meta">
              <p>
                <span>Created:</span> {new Date(selectedComparison.createdAt).toLocaleDateString()}
              </p>
              <p>
                <span>Updated:</span> {new Date(selectedComparison.updatedAt).toLocaleDateString()}
              </p>
            </div>

            {/* Medicines Comparison Grid */}
            <div className="ai-detail-medicines">
              <h5 className="ai-medicines-subtitle">Medicines in Comparison ({selectedMedicines.length})</h5>

              <div className="ai-medicines-grid">
                {selectedMedicines.map((medicine) => (
                  <div key={medicine.id} className="ai-compare-medicine-card">
                    <div className="ai-medicine-header">
                      <h6 className="ai-medicine-name">{medicine.name}</h6>
                      <button
                        onClick={() => handleLoadComparison([medicine.id])}
                        className="ai-view-medicine-btn"
                        title="View medicine"
                      >
                        →
                      </button>
                    </div>

                    <div className="ai-medicine-info">
                      <p>
                        <span className="ai-info-label">Dosage:</span> {medicine.dosage}
                      </p>
                      <p>
                        <span className="ai-info-label">Category:</span> {medicine.category}
                      </p>
                      <p>
                        <span className="ai-info-label">Segment:</span> {medicine.segment}
                      </p>
                      <p>
                        <span className="ai-info-label">Manufacturer:</span> {medicine.manufacturer}
                      </p>
                    </div>

                    <div className="ai-medicine-tags">
                      {medicine.isTrending && <span className="ai-tag ai-trending">Trending</span>}
                      {medicine.riskPatterns && medicine.riskPatterns.length > 0 && (
                        <span className="ai-tag ai-risk">⚠️ Risks</span>
                      )}
                    </div>
                  </div>
                ))}
              </div>

              {/* Load Comparison Action */}
              <button
                onClick={() => handleLoadComparison(selectedComparison.medicineIds)}
                className="ai-load-comparison-btn"
              >
                📊 Load Full Comparison
              </button>
            </div>

            {/* Notes Section */}
            <div className="ai-detail-notes">
              <h5 className="ai-notes-subtitle">Comparison Notes</h5>
              {editingId === selectedComparison.id ? (
                <textarea
                  value={editingNotes}
                  onChange={(e) => setEditingNotes(e.target.value)}
                  className="ai-notes-textarea"
                  placeholder="Add notes about this comparison..."
                  rows={4}
                />
              ) : (
                <p className="ai-notes-display">{selectedComparison.notes || 'No notes added yet.'}</p>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default SavedComparisons;
