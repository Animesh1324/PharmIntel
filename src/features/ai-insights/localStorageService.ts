import { type Medicine } from '../medicine-search/useMedicineSearch';
import { logger } from '../../utils/logger';

// ============================================
// TYPES
// ============================================

export interface FavoriteMedicine extends Medicine {
  addedAt: number; // timestamp
  notes?: string;
}

export interface SearchHistoryEntry {
  query: string;
  timestamp: number;
  resultCount: number;
  category?: string;
}

export interface SavedComparison {
  id: string;
  medicineIds: number[];
  createdAt: number;
  updatedAt: number;
  notes?: string;
  title?: string;
}

export interface UserPreferences {
  theme?: 'light' | 'dark';
  language?: string;
  defaultSort?: string;
  defaultSortOrder?: 'asc' | 'desc';
}

// ============================================
// LOCAL STORAGE SERVICE
// ============================================

const STORAGE_KEYS = {
  FAVORITES: 'pharmaIntel_favorites',
  SEARCH_HISTORY: 'pharmaIntel_searchHistory',
  SAVED_COMPARISONS: 'pharmaIntel_savedComparisons',
  PREFERENCES: 'pharmaIntel_preferences',
};

class LocalStorageService {
  // ============================================
  // FAVORITES MANAGEMENT
  // ============================================

  /**
   * Add a medicine to favorites
   */
  addFavorite(medicine: Medicine, notes?: string): FavoriteMedicine {
    const favorites = this.getFavorites();
    const exists = favorites.some((m) => m.id === medicine.id);

    if (!exists) {
      const favorite: FavoriteMedicine = {
        ...medicine,
        addedAt: Date.now(),
        notes,
      };
      favorites.push(favorite);
      this.saveFavorites(favorites);
    }

    return { ...medicine, addedAt: Date.now(), notes };
  }

  /**
   * Remove a medicine from favorites
   */
  removeFavorite(medicineId: number): boolean {
    const favorites = this.getFavorites();
    const filtered = favorites.filter((m) => m.id !== medicineId);

    if (filtered.length !== favorites.length) {
      this.saveFavorites(filtered);
      return true;
    }

    return false;
  }

  /**
   * Toggle favorite status of a medicine
   */
  toggleFavorite(medicine: Medicine, notes?: string): { isFavorite: boolean; data: FavoriteMedicine } {
    const favorites = this.getFavorites();
    const isFavorite = favorites.some((m) => m.id === medicine.id);

    if (isFavorite) {
      this.removeFavorite(medicine.id);
      return { isFavorite: false, data: medicine as FavoriteMedicine };
    } else {
      const data = this.addFavorite(medicine, notes);
      return { isFavorite: true, data };
    }
  }

  /**
   * Get all favorites
   */
  getFavorites(): FavoriteMedicine[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.FAVORITES);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      logger.error('Error reading favorites:', { error });
      return [];
    }
  }

  /**
   * Check if medicine is favorited
   */
  isFavorite(medicineId: number): boolean {
    const favorites = this.getFavorites();
    return favorites.some((m) => m.id === medicineId);
  }

  /**
   * Update favorite notes
   */
  updateFavoriteNotes(medicineId: number, notes: string): void {
    const favorites = this.getFavorites();
    const favorite = favorites.find((m) => m.id === medicineId);

    if (favorite) {
      favorite.notes = notes;
      this.saveFavorites(favorites);
    }
  }

  /**
   * Clear all favorites
   */
  clearFavorites(): void {
    localStorage.removeItem(STORAGE_KEYS.FAVORITES);
  }

  /**
   * Public method to save favorites (used for syncing from Firebase)
   */
  public saveFavoritesPublic(data: FavoriteMedicine[]): void {
    this.saveFavorites(data);
  }

  private saveFavorites(data: FavoriteMedicine[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(data));
    } catch (error) {
      logger.error('Error saving favorites:', { error });
    }
  }

  // ============================================
  // SEARCH HISTORY MANAGEMENT
  // ============================================

  /**
   * Add an entry to search history
   */
  addSearchHistory(query: string, resultCount: number, category?: string): void {
    const history = this.getSearchHistory();

    // Add new entry at the beginning
    const entry: SearchHistoryEntry = {
      query,
      timestamp: Date.now(),
      resultCount,
      category,
    };

    history.unshift(entry);

    // Keep only last 100 searches
    const trimmed = history.slice(0, 100);
    this.saveSearchHistory(trimmed);
  }

  /**
   * Get all search history
   */
  getSearchHistory(): SearchHistoryEntry[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      logger.error('Error reading search history:', { error });
      return [];
    }
  }

  /**
   * Get top queries by frequency
   */
  getTopQueries(limit: number = 10): Array<{ query: string; count: number; lastUsed: number }> {
    const history = this.getSearchHistory();
    const queryMap = new Map<string, { count: number; lastUsed: number }>();

    history.forEach((entry) => {
      const existing = queryMap.get(entry.query);
      if (existing) {
        existing.count++;
        existing.lastUsed = Math.max(existing.lastUsed, entry.timestamp);
      } else {
        queryMap.set(entry.query, { count: 1, lastUsed: entry.timestamp });
      }
    });

    return Array.from(queryMap.entries())
      .map(([query, data]) => ({ query, ...data }))
      .sort((a, b) => b.count - a.count || b.lastUsed - a.lastUsed)
      .slice(0, limit);
  }

  /**
   * Get recent searches
   */
  getRecentSearches(limit: number = 20): SearchHistoryEntry[] {
    return this.getSearchHistory().slice(0, limit);
  }

  /**
   * Clear search history
   */
  clearSearchHistory(): void {
    localStorage.removeItem(STORAGE_KEYS.SEARCH_HISTORY);
  }

  private saveSearchHistory(data: SearchHistoryEntry[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(data));
    } catch (error) {
      logger.error('Error saving search history:', { error });
    }
  }

  // ============================================
  // SAVED COMPARISONS MANAGEMENT
  // ============================================

  /**
   * Create a new saved comparison
   */
  createComparison(medicineIds: number[], title?: string, notes?: string): SavedComparison {
    const comparisons = this.getComparisons();
    const id = `comparison_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    const comparison: SavedComparison = {
      id,
      medicineIds,
      createdAt: Date.now(),
      updatedAt: Date.now(),
      title,
      notes,
    };

    comparisons.push(comparison);
    this.saveComparisons(comparisons);

    return comparison;
  }

  /**
   * Update an existing comparison
   */
  updateComparison(id: string, updates: Partial<SavedComparison>): SavedComparison | null {
    const comparisons = this.getComparisons();
    const comparison = comparisons.find((c) => c.id === id);

    if (comparison) {
      Object.assign(comparison, updates, { updatedAt: Date.now() });
      this.saveComparisons(comparisons);
      return comparison;
    }

    return null;
  }

  /**
   * Delete a saved comparison
   */
  deleteComparison(id: string): boolean {
    const comparisons = this.getComparisons();
    const filtered = comparisons.filter((c) => c.id !== id);

    if (filtered.length !== comparisons.length) {
      this.saveComparisons(filtered);
      return true;
    }

    return false;
  }

  /**
   * Get all saved comparisons
   */
  getComparisons(): SavedComparison[] {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.SAVED_COMPARISONS);
      return data ? JSON.parse(data) : [];
    } catch (error) {
      logger.error('Error reading comparisons:', { error });
      return [];
    }
  }

  /**
   * Get a specific comparison by ID
   */
  getComparison(id: string): SavedComparison | null {
    const comparisons = this.getComparisons();
    return comparisons.find((c) => c.id === id) || null;
  }

  /**
   * Clear all saved comparisons
   */
  clearComparisons(): void {
    localStorage.removeItem(STORAGE_KEYS.SAVED_COMPARISONS);
  }

  /**
   * Public method to save comparisons (used for syncing from Firebase)
   */
  public saveComparisonsPublic(data: SavedComparison[]): void {
    this.saveComparisons(data);
  }

  private saveComparisons(data: SavedComparison[]): void {
    try {
      localStorage.setItem(STORAGE_KEYS.SAVED_COMPARISONS, JSON.stringify(data));
    } catch (error) {
      logger.error('Error saving comparisons:', { error });
    }
  }

  // ============================================
  // PREFERENCES MANAGEMENT
  // ============================================

  /**
   * Get user preferences
   */
  getPreferences(): UserPreferences {
    try {
      const data = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
      return data ? JSON.parse(data) : {};
    } catch (error) {
      logger.error('Error reading preferences:', { error });
      return {};
    }
  }

  /**
   * Update user preferences
   */
  updatePreferences(updates: Partial<UserPreferences>): UserPreferences {
    const preferences = this.getPreferences();
    Object.assign(preferences, updates);
    this.savePreferences(preferences);
    return preferences;
  }

  /**
   * Clear all preferences
   */
  clearPreferences(): void {
    localStorage.removeItem(STORAGE_KEYS.PREFERENCES);
  }

  private savePreferences(data: UserPreferences): void {
    try {
      localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(data));
    } catch (error) {
      logger.error('Error saving preferences:', { error });
    }
  }

  // ============================================
  // EXPORT / IMPORT
  // ============================================

  /**
   * Export all data as JSON
   */
  exportAll(): string {
    const data = {
      favorites: this.getFavorites(),
      searchHistory: this.getSearchHistory(),
      comparisons: this.getComparisons(),
      preferences: this.getPreferences(),
      exportedAt: new Date().toISOString(),
    };

    return JSON.stringify(data, null, 2);
  }

  /**
   * Import data from JSON
   */
  importData(jsonString: string): boolean {
    try {
      const data = JSON.parse(jsonString);

      if (data.favorites) this.saveFavorites(data.favorites);
      if (data.searchHistory) this.saveSearchHistory(data.searchHistory);
      if (data.comparisons) this.saveComparisons(data.comparisons);
      if (data.preferences) this.savePreferences(data.preferences);

      return true;
    } catch (error) {
      logger.error('Error importing data:', { error });
      return false;
    }
  }

  /**
   * Download data as file
   */
  downloadAsFile(): void {
    const data = this.exportAll();
    const blob = new Blob([data], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `pharmaIntel_backup_${new Date().toISOString().split('T')[0]}.json`;
    link.click();
    URL.revokeObjectURL(url);
  }

  /**
   * Clear all data
   */
  clearAll(): void {
    this.clearFavorites();
    this.clearSearchHistory();
    this.clearComparisons();
    this.clearPreferences();
  }
}

// Export singleton instance
export const localStorageService = new LocalStorageService();

export default localStorageService;
