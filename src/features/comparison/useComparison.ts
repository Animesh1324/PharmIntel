// src/features/comparison/useComparison.ts
import { useEffect, useState, useCallback } from 'react';
import { localStorageService } from '../ai-insights/localStorageService';
import type { Medicine } from '../medicine-search/useMedicineSearch';
import { logger } from '../../utils/logger';

export interface ComparisonItem {
  id: number;
  name: string;
  dosage?: string;
  category?: string;
  segment?: string;
  manufacturer?: string;
  uses?: string;
  sideEffects?: string;
  source?: string;
  isFavorite: boolean;
}

export interface ComparisonData {
  medicines: ComparisonItem[];
  sharedId?: string;
  createdAt: number;
  name?: string;
}

/**
 * Hook to manage medicine comparisons
 * Fetches medicines data and tracks comparison state
 */
export function useComparison(medicineIds: number[]): {
  medicines: ComparisonItem[];
  loading: boolean;
  error: Error | null;
  addMedicine: (id: number) => void;
  removeMedicine: (id: number) => void;
  toggleFavorite: (id: number, name: string) => void;
  saveComparison: (name?: string) => void;
  exportData: () => ComparisonData;
} {
  const [medicines, setMedicines] = useState<ComparisonItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Fetch medicines data
  useEffect(() => {
    const fetchMedicines = async () => {
      try {
        setLoading(true);
        setError(null);

        const fetchedMedicines: ComparisonItem[] = [];

        for (const id of medicineIds) {
          try {
            const response = await fetch(`/api/medicines/${id}`);
            if (response.ok) {
              const medicine = await response.json();
              const isFav = localStorageService.isFavorite(id);
              fetchedMedicines.push({
                id: medicine.id,
                name: medicine.name,
                dosage: medicine.dosage,
                category: medicine.category,
                segment: medicine.segment,
                manufacturer: medicine.manufacturer,
                uses: medicine.uses,
                sideEffects: medicine.sideEffects,
                source: medicine.source,
                isFavorite: isFav,
              });
            }
          } catch (err) {
            logger.error(`Failed to fetch medicine ${id}:`, { error: err });
          }
        }

        setMedicines(fetchedMedicines);
      } catch (err) {
        const error = err instanceof Error ? err : new Error('Failed to fetch medicines');
        setError(error);
      } finally {
        setLoading(false);
      }
    };

    if (medicineIds.length > 0) {
      fetchMedicines();
    } else {
      setMedicines([]);
      setLoading(false);
    }
  }, [medicineIds]);

  const addMedicine = useCallback((id: number) => {
    if (!medicines.find((m) => m.id === id)) {
      // In real app, would fetch the medicine
      logger.info('Add medicine:', { id });
    }
  }, [medicines]);

  const removeMedicine = useCallback((id: number) => {
    setMedicines((prev) => prev.filter((m) => m.id !== id));
  }, []);

  const toggleFavorite = useCallback((id: number, name: string) => {
    localStorageService.toggleFavorite({ id, name } as Medicine);
    setMedicines((prev) =>
      prev.map((m) => (m.id === id ? { ...m, isFavorite: !m.isFavorite } : m))
    );
  }, []);

  const saveComparison = useCallback(
    (name?: string) => {
      const medicineIds = medicines.map((m) => m.id);
      localStorageService.createComparison(medicineIds, name);
    },
    [medicines]
  );

  const exportData = useCallback((): ComparisonData => {
    return {
      medicines,
      createdAt: Date.now(),
      name: `Comparison - ${medicines.map((m) => m.name).join(', ')}`,
    };
  }, [medicines]);

  return {
    medicines,
    loading,
    error,
    addMedicine,
    removeMedicine,
    toggleFavorite,
    saveComparison,
    exportData,
  };
}
