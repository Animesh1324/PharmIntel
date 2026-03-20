// src/features/medicine-search/useMedicineSearch.ts
import { useEffect, useMemo, useState } from 'react';

export interface Medicine {
  id: number;
  name: string;
  dosage?: string;
  category?: string;
  uses?: string;
  sideEffects?: string;
  source?: string;
  explanation?: string;
  manufacturer?: string;
  segment?: 'OTC' | 'Rx';
  isTrending?: boolean;
  riskPatterns?: string[];
  relatedMedicines?: number[];
  imageUrl?: string;
  rating?: number;
  reviewCount?: number;
  inStock?: boolean;
  price?: number;
  [key: string]: unknown;
}

export interface MedicineSearchResult {
  items: Medicine[];
  page: number;
  pageSize: number;
  total: number;
  totalPages: number;
  sortBy?: string;
  sortOrder?: string;
}

export interface MedicineSearchHookResult extends MedicineSearchResult {
  loading: boolean;
  error: Error | null;
}

export interface SearchFilterParams {
  segments?: string[];
  categories?: string[];
  manufacturers?: string[];
  trending?: boolean;
}

/**
 * Hook for searching medicines
 * Handles debouncing, pagination, sorting, filtering, and error states
 * Ensures case-insensitive search and proper query normalization
 */
export function useMedicineSearch(
  query: string,
  page: number,
  pageSize: number,
  sortBy?: string,
  sortOrder?: string,
  filterParams?: SearchFilterParams
): MedicineSearchHookResult {
  const [result, setResult] = useState<MedicineSearchResult>({
    items: [],
    page,
    pageSize,
    total: 0,
    totalPages: 1,
    sortBy,
    sortOrder,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  // Normalize query to handle edge cases (empty, whitespace, etc.)
  const normalizedQuery = useMemo(() => {
    const trimmed = query.trim();
    // Return empty string for empty/whitespace queries
    return trimmed === '' ? '' : trimmed;
  }, [query]);

  const normalizedSortBy = useMemo(() => sortBy ?? 'name', [sortBy]);
  const normalizedSortOrder = useMemo(() => sortOrder ?? 'asc', [sortOrder]);

  useEffect(() => {
    const controller = new AbortController();

    // Debounce timer for smoother UX
    const timer = window.setTimeout(() => {
      // Handle empty query - don't fetch, just reset state
      if (normalizedQuery === '') {
        setResult((prev) => ({ 
          ...prev, 
          items: [], 
          total: 0, 
          totalPages: 1, 
          page: 1 
        }));
        setLoading(false);
        setError(null);
        return;
      }

      setLoading(true);
      setError(null);

      // Build query parameters with proper encoding
      const params = new URLSearchParams({
        query: normalizedQuery,
        page: String(page),
        pageSize: String(pageSize),
        sortBy: normalizedSortBy,
        sortOrder: normalizedSortOrder,
      });

      // Add filter parameters
      if (filterParams) {
        if (filterParams.segments && filterParams.segments.length > 0) {
          filterParams.segments.forEach((segment) => params.append('segment', segment));
        }
        if (filterParams.categories && filterParams.categories.length > 0) {
          filterParams.categories.forEach((category) => params.append('category', category));
        }
        if (filterParams.manufacturers && filterParams.manufacturers.length > 0) {
          filterParams.manufacturers.forEach((manufacturer) => params.append('manufacturer', manufacturer));
        }
        if (filterParams.trending === true) {
          params.set('trending', 'true');
        }
      }

      fetch(
        `/api/medicines?${params.toString()}`,
        {
          signal: controller.signal,
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
        }
      )
        .then((res) => {
          if (!res.ok) {
            throw new Error(
              `Search failed with status ${res.status}. ${res.statusText || 'Please try again.'}`
            );
          }
          return res.json();
        })
        .then((data: MedicineSearchResult) => {
          // Validate response structure
          if (!data || typeof data !== 'object') {
            throw new Error('Invalid response format from server');
          }
          setResult({
            items: Array.isArray(data.items) ? data.items : [],
            page: data.page ?? page,
            pageSize: data.pageSize ?? pageSize,
            total: typeof data.total === 'number' ? data.total : 0,
            totalPages: typeof data.totalPages === 'number' ? data.totalPages : 1,
            sortBy: data.sortBy,
            sortOrder: data.sortOrder,
          });
        })
        .catch((err) => {
          // Don't set error if request was aborted
          if (err.name === 'AbortError') {
            return;
          }

          const errorMessage = err instanceof Error 
            ? err.message 
            : 'An unknown error occurred while searching. Please try again.';
          
          setError(new Error(errorMessage));
          // Reset results on error
          setResult((prev) => ({ ...prev, items: [], total: 0, totalPages: 1 }));
        })
        .finally(() => {
          setLoading(false);
        });
    }, 250); // 250ms debounce delay

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [normalizedQuery, page, pageSize, normalizedSortBy, normalizedSortOrder, filterParams]);

  return { 
    ...result, 
    loading, 
    error,
    page: Math.max(1, result.page), // Ensure page is at least 1
  };
}
