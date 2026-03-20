/**
 * Local Storage Service
 * Manages persistent local data: favorites, search history, saved comparisons, and preferences
 * All data is stored client-side (browser localStorage) for privacy
 */

import { logger } from '../../utils/logger';

interface SavedMedicine {
  id: number;
  name: string;
  addedAt: number; // timestamp
  notes: string;
}

interface SearchHistoryEntry {
  query: string;
  timestamp: number;
  resultsCount: number;
}

interface SavedComparison {
  id: string; // UUID-like, e.g., "comp_1234567890"
  name: string;
  medicineIds: number[];
  createdAt: number;
  updatedAt: number;
  notes: string;
}

interface UserPreferences {
  theme: 'light' | 'dark' | 'auto';
  language: 'en' | 'hi';
  defaultSegment: string;
  autoDeleteHistoryDays: number; // 0 = never, 7 = weekly, 30 = monthly
}

// Storage keys
const STORAGE_KEYS = {
  FAVORITES: 'pharmaIntel_favorites',
  SEARCH_HISTORY: 'pharmaIntel_searchHistory',
  SAVED_COMPARISONS: 'pharmaIntel_savedComparisons',
  PREFERENCES: 'pharmaIntel_preferences',
};

// Default preferences
const DEFAULT_PREFERENCES: UserPreferences = {
  theme: 'auto',
  language: 'en',
  defaultSegment: 'all',
  autoDeleteHistoryDays: 0,
};

/**
 * Get all favorite medicines
 */
export function getFavorites(): SavedMedicine[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.FAVORITES);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    logger.error('Error reading favorites from localStorage', { error });
    return [];
  }
}

/**
 * Add a medicine to favorites
 */
export function addToFavorites(
  medicineId: number,
  medicineName: string,
  notes: string = ''
): SavedMedicine {
  const favorites = getFavorites();

  // Check if already exists
  const existing = favorites.find(m => m.id === medicineId);
  if (existing) {
    if (notes) {
      existing.notes = notes;
    }
    saveFavorites(favorites);
    return existing;
  }

  const newFavorite: SavedMedicine = {
    id: medicineId,
    name: medicineName,
    addedAt: Date.now(),
    notes,
  };

  favorites.push(newFavorite);
  saveFavorites(favorites);
  return newFavorite;
}

/**
 * Remove a medicine from favorites
 */
export function removeFromFavorites(medicineId: number): boolean {
  const favorites = getFavorites();
  const filtered = favorites.filter(m => m.id !== medicineId);

  if (filtered.length < favorites.length) {
    saveFavorites(filtered);
    return true;
  }

  return false;
}

/**
 * Check if a medicine is in favorites
 */
export function isFavorite(medicineId: number): boolean {
  return getFavorites().some(m => m.id === medicineId);
}

/**
 * Update notes for a favorite medicine
 */
export function updateFavoriteNotes(
  medicineId: number,
  notes: string
): SavedMedicine | null {
  const favorites = getFavorites();
  const medicine = favorites.find(m => m.id === medicineId);

  if (medicine) {
    medicine.notes = notes;
    medicine.addedAt = Date.now(); // Update timestamp
    saveFavorites(favorites);
    return medicine;
  }

  return null;
}

/**
 * Get search history
 */
export function getSearchHistory(): SearchHistoryEntry[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SEARCH_HISTORY);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    logger.error('Error reading search history from localStorage', { error });
    return [];
  }
}

/**
 * Add search query to history
 */
export function addSearchHistory(
  query: string,
  resultsCount: number
): SearchHistoryEntry {
  // Don't add empty queries or very short ones
  if (!query || query.trim().length < 2) {
    return { query, timestamp: Date.now(), resultsCount };
  }

  const history = getSearchHistory();

  // Check if this query exists recently (last 5 minutes)
  const fiveMinutesAgo = Date.now() - 5 * 60 * 1000;
  const recentSamQuery = history.find(
    h =>
      h.query.toLowerCase() === query.toLowerCase() &&
      h.timestamp > fiveMinutesAgo
  );

  if (recentSamQuery) {
    // Update existing entry
    recentSamQuery.timestamp = Date.now();
    recentSamQuery.resultsCount = resultsCount;
    saveSearchHistory(history);
    return recentSamQuery;
  }

  const entry: SearchHistoryEntry = {
    query,
    timestamp: Date.now(),
    resultsCount,
  };

  history.push(entry);

  // Keep only last 100 entries
  if (history.length > 100) {
    history.shift();
  }

  saveSearchHistory(history);
  return entry;
}

/**
 * Get top search queries (frequency-based)
 */
export function getTopSearchQueries(limit: number = 10): SearchHistoryEntry[] {
  const history = getSearchHistory();

  // Aggregate by query
  const queryMap = new Map<string, { query: string; count: number; lastTimestamp: number }>();

  history.forEach(entry => {
    const key = entry.query.toLowerCase();
    const existing = queryMap.get(key);

    if (existing) {
      existing.count += 1;
      existing.lastTimestamp = Math.max(existing.lastTimestamp, entry.timestamp);
    } else {
      queryMap.set(key, {
        query: entry.query,
        count: 1,
        lastTimestamp: entry.timestamp,
      });
    }
  });

  // Sort by frequency, then by recency
  return Array.from(queryMap.values())
    .sort((a, b) => {
      if (b.count !== a.count) {
        return b.count - a.count;
      }
      return b.lastTimestamp - a.lastTimestamp;
    })
    .slice(0, limit)
    .map(item => ({
      query: item.query,
      timestamp: item.lastTimestamp,
      resultsCount: 0,
    }));
}

/**
 * Clear search history
 */
export function clearSearchHistory(): void {
  localStorage.removeItem(STORAGE_KEYS.SEARCH_HISTORY);
}

/**
 * Get all saved comparisons
 */
export function getSavedComparisons(): SavedComparison[] {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.SAVED_COMPARISONS);
    return data ? JSON.parse(data) : [];
  } catch (error) {
    logger.error('Error reading saved comparisons from localStorage', { error });
    return [];
  }
}

/**
 * Create a new saved comparison
 */
export function createSavedComparison(
  name: string,
  medicineIds: number[],
  notes: string = ''
): SavedComparison {
  // Generate simple ID: comp_timestamp
  const id = `comp_${Date.now()}`;

  const comparison: SavedComparison = {
    id,
    name,
    medicineIds,
    createdAt: Date.now(),
    updatedAt: Date.now(),
    notes,
  };

  const comparisons = getSavedComparisons();
  comparisons.push(comparison);
  saveComparisons(comparisons);

  return comparison;
}

/**
 * Update a saved comparison
 */
export function updateSavedComparison(
  comparisonId: string,
  updates: Partial<Omit<SavedComparison, 'id' | 'createdAt'>>
): SavedComparison | null {
  const comparisons = getSavedComparisons();
  const comparison = comparisons.find(c => c.id === comparisonId);

  if (comparison) {
    Object.assign(comparison, updates);
    comparison.updatedAt = Date.now();
    saveComparisons(comparisons);
    return comparison;
  }

  return null;
}

/**
 * Delete a saved comparison
 */
export function deleteSavedComparison(comparisonId: string): boolean {
  const comparisons = getSavedComparisons();
  const filtered = comparisons.filter(c => c.id !== comparisonId);

  if (filtered.length < comparisons.length) {
    saveComparisons(filtered);
    return true;
  }

  return false;
}

/**
 * Get a specific saved comparison
 */
export function getSavedComparison(comparisonId: string): SavedComparison | null {
  const comparisons = getSavedComparisons();
  return comparisons.find(c => c.id === comparisonId) || null;
}

/**
 * Get user preferences
 */
export function getPreferences(): UserPreferences {
  try {
    const data = localStorage.getItem(STORAGE_KEYS.PREFERENCES);
    return data ? { ...DEFAULT_PREFERENCES, ...JSON.parse(data) } : DEFAULT_PREFERENCES;
  } catch (error) {
    logger.error('Error reading preferences from localStorage', { error });
    return DEFAULT_PREFERENCES;
  }
}

/**
 * Update user preferences
 */
export function updatePreferences(
  updates: Partial<UserPreferences>
): UserPreferences {
  const current = getPreferences();
  const updated = { ...current, ...updates };
  try {
    localStorage.setItem(STORAGE_KEYS.PREFERENCES, JSON.stringify(updated));
  } catch (error) {
    logger.error('Error saving preferences to localStorage', { error });
  }
  return updated;
}

/**
 * Reset all local data (for testing or user request)
 */
export function clearAllData(): void {
  Object.values(STORAGE_KEYS).forEach(key => {
    localStorage.removeItem(key);
  });
}

/**
 * Export all data for backup
 */
export function exportAllData(): {
  favorites: SavedMedicine[];
  searchHistory: SearchHistoryEntry[];
  savedComparisons: SavedComparison[];
  preferences: UserPreferences;
  exportedAt: number;
} {
  return {
    favorites: getFavorites(),
    searchHistory: getSearchHistory(),
    savedComparisons: getSavedComparisons(),
    preferences: getPreferences(),
    exportedAt: Date.now(),
  };
}

/**
 * Import data from backup
 */
export function importData(data: {
  favorites?: SavedMedicine[];
  searchHistory?: SearchHistoryEntry[];
  savedComparisons?: SavedComparison[];
  preferences?: UserPreferences;
}): boolean {
  try {
    if (data.favorites) {
      saveFavorites(data.favorites);
    }
    if (data.searchHistory) {
      saveSearchHistory(data.searchHistory);
    }
    if (data.savedComparisons) {
      saveComparisons(data.savedComparisons);
    }
    if (data.preferences) {
      updatePreferences(data.preferences);
    }
    return true;
  } catch (error) {
    logger.error('Error importing data to localStorage', { error });
    return false;
  }
}

// Helper functions (private)
function saveFavorites(favorites: SavedMedicine[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.FAVORITES, JSON.stringify(favorites));
  } catch (error) {
    logger.error('Error saving favorites to localStorage', { error });
  }
}

function saveSearchHistory(history: SearchHistoryEntry[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SEARCH_HISTORY, JSON.stringify(history));
  } catch (error) {
    logger.error('Error saving search history to localStorage', { error });
  }
}

function saveComparisons(comparisons: SavedComparison[]): void {
  try {
    localStorage.setItem(STORAGE_KEYS.SAVED_COMPARISONS, JSON.stringify(comparisons));
  } catch (error) {
    logger.error('Error saving comparisons to localStorage', { error });
  }
}
