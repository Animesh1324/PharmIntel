import { useState, useCallback, useMemo } from 'react';
import type { Medicine } from './useMedicineSearch';

export interface SearchFilters {
  segments: string[];
  categories: string[];
  manufacturers: string[];
  trending: boolean | null;
}

export interface FilterOption {
  value: string;
  label: string;
  count: number;
}

/**
 * Hook to manage search filters for medicine filtering
 * Provides filter state and utility functions
 */
export const useSearchFilters = (medicines: Medicine[]) => {
  const [filters, setFilters] = useState<SearchFilters>({
    segments: [],
    categories: [],
    manufacturers: [],
    trending: null,
  });

  // Extract unique filter options from medicines
  const filterOptions = useMemo(() => {
    const segments = new Map<string, number>();
    const categories = new Map<string, number>();
    const manufacturers = new Map<string, number>();
    let trendingCount = 0;

    medicines.forEach((medicine) => {
      // Count segments
      if (medicine.segment) {
        segments.set(medicine.segment, (segments.get(medicine.segment) ?? 0) + 1);
      }

      // Count categories
      if (medicine.category) {
        categories.set(medicine.category, (categories.get(medicine.category) ?? 0) + 1);
      }

      // Count manufacturers
      if (medicine.manufacturer) {
        manufacturers.set(medicine.manufacturer, (manufacturers.get(medicine.manufacturer) ?? 0) + 1);
      }

      // Count trending
      if (medicine.isTrending) {
        trendingCount += 1;
      }
    });

    return {
      segments: Array.from(segments.entries())
        .map(([value, count]) => ({ value, label: value, count }))
        .sort((a, b) => a.label.localeCompare(b.label)),
      categories: Array.from(categories.entries())
        .map(([value, count]) => ({ value, label: value, count }))
        .sort((a, b) => a.label.localeCompare(b.label)),
      manufacturers: Array.from(manufacturers.entries())
        .map(([value, count]) => ({ value, label: value, count }))
        .sort((a, b) => a.label.localeCompare(b.label)),
      trendingCount,
    };
  }, [medicines]);

  // Apply filters to medicines
  const filteredMedicines = useMemo(() => {
    return medicines.filter((medicine) => {
      // Filter by segment
      if (filters.segments.length > 0 && medicine.segment) {
        if (!filters.segments.includes(medicine.segment)) {
          return false;
        }
      }

      // Filter by category
      if (filters.categories.length > 0 && medicine.category) {
        if (!filters.categories.includes(medicine.category)) {
          return false;
        }
      }

      // Filter by manufacturer
      if (filters.manufacturers.length > 0 && medicine.manufacturer) {
        if (!filters.manufacturers.includes(medicine.manufacturer)) {
          return false;
        }
      }

      // Filter by trending
      if (filters.trending !== null) {
        if (medicine.isTrending !== filters.trending) {
          return false;
        }
      }

      return true;
    });
  }, [medicines, filters]);

  const toggleSegment = useCallback((segment: string) => {
    setFilters((prev) => ({
      ...prev,
      segments: prev.segments.includes(segment)
        ? prev.segments.filter((s) => s !== segment)
        : [...prev.segments, segment],
    }));
  }, []);

  const toggleCategory = useCallback((category: string) => {
    setFilters((prev) => ({
      ...prev,
      categories: prev.categories.includes(category)
        ? prev.categories.filter((c) => c !== category)
        : [...prev.categories, category],
    }));
  }, []);

  const toggleManufacturer = useCallback((manufacturer: string) => {
    setFilters((prev) => ({
      ...prev,
      manufacturers: prev.manufacturers.includes(manufacturer)
        ? prev.manufacturers.filter((m) => m !== manufacturer)
        : [...prev.manufacturers, manufacturer],
    }));
  }, []);

  const toggleTrending = useCallback(() => {
    setFilters((prev) => ({
      ...prev,
      trending: prev.trending === null ? true : prev.trending === true ? false : null,
    }));
  }, []);

  const clearAllFilters = useCallback(() => {
    setFilters({
      segments: [],
      categories: [],
      manufacturers: [],
      trending: null,
    });
  }, []);

  const hasActiveFilters = useMemo(
    () =>
      filters.segments.length > 0 ||
      filters.categories.length > 0 ||
      filters.manufacturers.length > 0 ||
      filters.trending !== null,
    [filters]
  );

  return {
    filters,
    filterOptions,
    filteredMedicines,
    toggleSegment,
    toggleCategory,
    toggleManufacturer,
    toggleTrending,
    clearAllFilters,
    hasActiveFilters,
  };
};
