import React, { useState, useMemo } from 'react';
import type { FavoriteMedicine } from './localStorageService';
import { localStorageService } from './localStorageService';

interface FavoriteMedicinesProps {
  onSelectMedicine?: (medicine: FavoriteMedicine) => void;
  onRemove?: (medicineId: number) => void;
}

export const FavoriteMedicines: React.FC<FavoriteMedicinesProps> = ({ onSelectMedicine, onRemove }) => {
  const [favorites, setFavorites] = useState<FavoriteMedicine[]>(localStorageService.getFavorites());
  const [viewMode, setViewMode] = useState<'grid' | 'list'>('grid');
  const [sortBy, setSortBy] = useState<'recent' | 'name'>('recent');
  const [editingId, setEditingId] = useState<number | null>(null);
  const [editingNotes, setEditingNotes] = useState<string>('');

  // Sort favorites
  const sortedFavorites = useMemo(() => {
    const sorted = [...favorites];

    if (sortBy === 'recent') {
      sorted.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
    } else if (sortBy === 'name') {
      sorted.sort((a, b) => a.name.localeCompare(b.name));
    }

    return sorted;
  }, [favorites, sortBy]);

  // Handle remove favorite
  const handleRemove = (medicineId: number) => {
    localStorageService.removeFavorite(medicineId);
    setFavorites(localStorageService.getFavorites());
    onRemove?.(medicineId);
  };

  // Handle edit notes
  const handleEditNotes = (medicine: FavoriteMedicine) => {
    setEditingId(medicine.id);
    setEditingNotes(medicine.notes || '');
  };

  // Handle save notes
  const handleSaveNotes = (medicineId: number) => {
    localStorageService.updateFavoriteNotes(medicineId, editingNotes);
    setFavorites(localStorageService.getFavorites());
    setEditingId(null);
  };

  // Handle select medicine
  const handleSelect = (medicine: FavoriteMedicine) => {
    onSelectMedicine?.(medicine);
  };

  // Handle clear all
  const handleClearAll = () => {
    if (window.confirm('Are you sure you want to clear all favorites?')) {
      localStorageService.clearFavorites();
      setFavorites([]);
    }
  };

  // Handle export
  const handleExport = () => {
    localStorageService.downloadAsFile();
  };

  if (favorites.length === 0) {
    return (
      <div className="ai-empty-state">
        <div className="ai-empty-icon">♥️</div>
        <h3 className="ai-empty-title">No Favorite Medicines</h3>
        <p className="ai-empty-message">Add medicines to your favorites to access them quickly.</p>
      </div>
    );
  }

  return (
    <div className="ai-favorites-container">
      {/* Header */}
      <div className="ai-favorites-header">
        <div className="ai-favorites-title-section">
          <h3 className="ai-favorites-title">Favorite Medicines</h3>
          <span className="ai-favorites-count">{favorites.length}</span>
        </div>

        {/* Controls */}
        <div className="ai-favorites-controls">
          <div className="ai-control-group">
            <select value={sortBy} onChange={(e) => setSortBy(e.target.value as 'recent' | 'name')} className="ai-control-select">
              <option value="recent">Recently Added</option>
              <option value="name">Name (A-Z)</option>
            </select>
          </div>

          <div className="ai-control-group">
            <button onClick={() => setViewMode('grid')} className={`ai-view-btn ${viewMode === 'grid' ? 'active' : ''}`} title="Grid view">
              ⊞
            </button>
            <button onClick={() => setViewMode('list')} className={`ai-view-btn ${viewMode === 'list' ? 'active' : ''}`} title="List view">
              ≡
            </button>
          </div>

          <div className="ai-control-group">
            <button onClick={handleExport} className="ai-control-btn" title="Export favorites">
              📥
            </button>
            <button onClick={handleClearAll} className="ai-control-btn ai-danger" title="Clear all favorites">
              🗑️
            </button>
          </div>
        </div>
      </div>

      {/* Favorites Grid/List */}
      <div className={`ai-favorites-view ai-favorites-${viewMode}`}>
        {sortedFavorites.map((medicine) => (
          <div key={medicine.id} className="ai-favorite-card">
            {/* Card Header */}
            <div className="ai-favorite-header">
              <div className="ai-favorite-info" onClick={() => handleSelect(medicine)}>
                <h4 className="ai-favorite-name">{medicine.name}</h4>
                <p className="ai-favorite-dosage">{medicine.dosage}</p>
              </div>

              {/* Quick Actions */}
              <div className="ai-favorite-actions">
                <button
                  onClick={() => handleRemove(medicine.id)}
                  className="ai-action-btn ai-remove-btn"
                  title="Remove from favorites"
                >
                  ✕
                </button>
              </div>
            </div>

            {/* Medicine Details */}
            <div className="ai-favorite-details">
              <div className="ai-detail-item">
                <span className="ai-detail-label">Category:</span>
                <span className="ai-detail-value">{medicine.category}</span>
              </div>

              <div className="ai-detail-item">
                <span className="ai-detail-label">Segment:</span>
                <span className={`ai-segment-badge ai-segment-${medicine.segment}`}>{medicine.segment}</span>
              </div>

              <div className="ai-detail-item">
                <span className="ai-detail-label">Manufacturer:</span>
                <span className="ai-detail-value">{medicine.manufacturer}</span>
              </div>

              {/* Added Date */}
              <div className="ai-detail-item">
                <span className="ai-detail-label">Added:</span>
                <span className="ai-detail-value">{new Date(medicine.addedAt || 0).toLocaleDateString()}</span>
              </div>
            </div>

            {/* Notes Section */}
            <div className="ai-favorite-notes">
              {editingId === medicine.id ? (
                <div className="ai-notes-editor">
                  <textarea
                    value={editingNotes}
                    onChange={(e) => setEditingNotes(e.target.value)}
                    className="ai-notes-input"
                    placeholder="Add personal notes..."
                    rows={3}
                  />
                  <div className="ai-notes-actions">
                    <button onClick={() => handleSaveNotes(medicine.id)} className="ai-save-btn">
                      Save
                    </button>
                    <button onClick={() => setEditingId(null)} className="ai-cancel-btn">
                      Cancel
                    </button>
                  </div>
                </div>
              ) : (
                <div className="ai-notes-display">
                  {medicine.notes ? (
                    <>
                      <p className="ai-notes-text">{medicine.notes}</p>
                      <button onClick={() => handleEditNotes(medicine)} className="ai-edit-btn">
                        ✎ Edit
                      </button>
                    </>
                  ) : (
                    <button onClick={() => handleEditNotes(medicine)} className="ai-add-notes-btn">
                      + Add Notes
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* Footer Stats */}
      {favorites.length > 0 && (
        <div className="ai-favorites-stats">
          <p>
            Total Favorites: <strong>{favorites.length}</strong> | Most Recent:{' '}
            <strong>{new Date(sortedFavorites[0]?.addedAt || 0).toLocaleDateString()}</strong>
          </p>
        </div>
      )}
    </div>
  );
};

export default FavoriteMedicines;
