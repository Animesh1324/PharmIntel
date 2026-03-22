// User preferences and profile management
import { LANGUAGE_CODES } from '../../i18n/i18n';

export type LanguageCode = typeof LANGUAGE_CODES[number];

export interface UserPreferences {
  userId: string;
  theme: 'light' | 'dark';
  defaultLanguage: LanguageCode;
  enabledLanguages: LanguageCode[]; // Languages user has enabled for navbar dropdown
  emailNotifications: boolean;
  medicineReminders: boolean;
  pushNotifications: boolean;
  savedMedicines: number[]; // Array of medicine IDs
  searchHistory: string[];
  createdAt: Date;
  updatedAt: Date;
}

// Mock storage for user preferences
const preferencesStorage: Record<string, UserPreferences> = {
  '1': {
    userId: '1',
    theme: 'light',
    defaultLanguage: 'en' as LanguageCode,
    enabledLanguages: ['en', 'hi'] as LanguageCode[],
    emailNotifications: true,
    medicineReminders: true,
    pushNotifications: false,
    savedMedicines: [1, 5, 10],
    searchHistory: ['paracetamol', 'ibuprofen', 'antibiotics'],
    createdAt: new Date('2024-01-01'),
    updatedAt: new Date(),
  },
};

export const preferencesAPI = {
  // Get user preferences
  getPreferences: async (userId: string): Promise<UserPreferences> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    return (
      preferencesStorage[userId] || {
        userId,
        theme: 'light',
        defaultLanguage: 'en' as LanguageCode,
        enabledLanguages: ['en', 'hi'] as LanguageCode[],
        emailNotifications: true,
        medicineReminders: true,
        pushNotifications: false,
        savedMedicines: [],
        searchHistory: [],
        createdAt: new Date(),
        updatedAt: new Date(),
      }
    );
  },

  // Update user preferences
  updatePreferences: async (
    userId: string,
    updates: Partial<UserPreferences>
  ): Promise<UserPreferences> => {
    await new Promise((resolve) => setTimeout(resolve, 300));

    const current = preferencesStorage[userId] || {
      userId,
      theme: 'light',
      defaultLanguage: 'en' as LanguageCode,
      enabledLanguages: ['en', 'hi'] as LanguageCode[],
      emailNotifications: true,
      medicineReminders: true,
      pushNotifications: false,
      savedMedicines: [],
      searchHistory: [],
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    const updated = {
      ...current,
      ...updates,
      updatedAt: new Date(),
    };

    preferencesStorage[userId] = updated;
    return updated;
  },

  // Add medicine to favorites
  saveMedicine: async (userId: string, medicineId: number): Promise<UserPreferences> => {
    const prefs = await preferencesAPI.getPreferences(userId);
    if (!prefs.savedMedicines.includes(medicineId)) {
      prefs.savedMedicines.push(medicineId);
    }
    return preferencesAPI.updatePreferences(userId, prefs);
  },

  // Remove medicine from favorites
  removeMedicine: async (userId: string, medicineId: number): Promise<UserPreferences> => {
    const prefs = await preferencesAPI.getPreferences(userId);
    prefs.savedMedicines = prefs.savedMedicines.filter((id) => id !== medicineId);
    return preferencesAPI.updatePreferences(userId, prefs);
  },

  // Add to search history
  addToSearchHistory: async (userId: string, query: string): Promise<UserPreferences> => {
    const prefs = await preferencesAPI.getPreferences(userId);
    // Keep only unique queries and limit to 20
    const history = [query, ...prefs.searchHistory.filter((q) => q !== query)].slice(0, 20);
    return preferencesAPI.updatePreferences(userId, { searchHistory: history });
  },

  // Clear search history
  clearSearchHistory: async (userId: string): Promise<UserPreferences> => {
    return preferencesAPI.updatePreferences(userId, { searchHistory: [] });
  },
};

// Hook for using preferences
import { useState, useEffect } from 'react';

export const useUserPreferences = (userId: string | undefined) => {
  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    if (!userId) {
      setLoading(false);
      return;
    }

    const loadPreferences = async () => {
      try {
        const prefs = await preferencesAPI.getPreferences(userId);
        setPreferences(prefs);
      } catch (err) {
        setError(err instanceof Error ? err : new Error('Failed to load preferences'));
      } finally {
        setLoading(false);
      }
    };

    loadPreferences();
  }, [userId]);

  const updatePreferences = async (updates: Partial<UserPreferences>) => {
    if (!userId) return;
    try {
      const updated = await preferencesAPI.updatePreferences(userId, updates);
      setPreferences(updated);
    } catch (err) {
      setError(err instanceof Error ? err : new Error('Failed to update preferences'));
    }
  };

  return { preferences, loading, error, updatePreferences };
};
