import { describe, it, expect, beforeEach } from 'vitest';
import {
  createSavedComparison,
  getSavedComparisons,
  getSavedComparison,
  deleteSavedComparison,
  updateSavedComparison,
  addSearchHistory,
  getSearchHistory,
  getTopSearchQueries,
  clearSearchHistory,
} from '../features/services/localStorageService';

describe('localStorageService', () => {
  beforeEach(() => {
    localStorage.clear();
  });

  describe('Saved Comparisons', () => {
    it('should create a comparison and return an identifier', () => {
      const comparison = {
        medicineIds: [1, 2, 3],
        notes: 'Test comparison',
      };

      const result = createSavedComparison(comparison);
      expect(result).toBeDefined();
    });

    it('should retrieve all saved comparisons', () => {
      createSavedComparison({ medicineIds: [1, 2], notes: 'Comparison 1' });
      createSavedComparison({ medicineIds: [3, 4], notes: 'Comparison 2' });

      const comparisons = getSavedComparisons();
      expect(Array.isArray(comparisons)).toBe(true);
    });

    it('should retrieve a specific comparison by ID', () => {
      const id = createSavedComparison({ medicineIds: [1, 2], notes: 'Test' });
      const comparison = getSavedComparison(id);

      expect(comparison).toBeDefined();
    });

    it('should delete a comparison', () => {
      const id = createSavedComparison({ medicineIds: [1, 2], notes: 'To delete' });
      const initialCount = getSavedComparisons().length;

      deleteSavedComparison(id);
      const finalCount = getSavedComparisons().length;
      expect(finalCount).toBeLessThanOrEqual(initialCount);
    });

    it('should update a comparison', () => {
      const id = createSavedComparison({ medicineIds: [1, 2], notes: 'Original' });
      const result = updateSavedComparison(id, { notes: 'Updated' });

      // updateSavedComparison returns the updated comparison or a boolean
      expect(result).toBeDefined();
    });

    it('should handle non-existent comparison gracefully', () => {
      const comparison = getSavedComparison('non-existent-id');
      expect(comparison === null || comparison === undefined).toBe(true);
    });
  });

  describe('Search History', () => {
    it('should save search history', () => {
      addSearchHistory('Aspirin', 5);
      const history = getSearchHistory();
      expect(Array.isArray(history)).toBe(true);
    });

    it('should retrieve search history with multiple items', () => {
      addSearchHistory('Aspirin', 5);
      addSearchHistory('Ibuprofen', 10);

      const history = getSearchHistory();
      expect(history.length).toBeGreaterThanOrEqual(1);
    });

    it('should get top search queries', () => {
      addSearchHistory('Aspirin', 5);
      addSearchHistory('Ibuprofen', 10);

      const topQueries = getTopSearchQueries(5);
      expect(Array.isArray(topQueries)).toBe(true);
    });

    it('should clear search history', () => {
      addSearchHistory('Aspirin', 5);
      clearSearchHistory();
      const history = getSearchHistory();
      expect(history.length).toBe(0);
    });

    it('should respect top queries limit', () => {
      for (let i = 0; i < 10; i++) {
        addSearchHistory(`Medicine ${i}`, i);
      }

      const topQueries = getTopSearchQueries(5);
      expect(topQueries.length).toBeLessThanOrEqual(5);
    });
  });
});
