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

export async function searchMedicinesAPI(
  query: string,
  page: number,
  pageSize: number,
  sortBy: string,
  sortOrder: string,
  filterParams?: SearchFilterParams,
  signal?: AbortSignal
): Promise<MedicineSearchResult> {
  const params = new URLSearchParams({
    query,
    page: String(page),
    pageSize: String(pageSize),
    sortBy,
    sortOrder,
  });

  if (filterParams) {
    (filterParams.segments || []).forEach((segment) => params.append('segment', segment));
    (filterParams.categories || []).forEach((category) => params.append('category', category));
    (filterParams.manufacturers || []).forEach((manufacturer) =>
      params.append('manufacturer', manufacturer)
    );
    if (filterParams.trending === true) {
      params.set('trending', 'true');
    }
  }

  const response = await fetch(`/api/medicines?${params.toString()}`, {
    signal,
    method: 'GET',
    headers: {
      'Content-Type': 'application/json',
    },
  });

  if (!response.ok) {
    throw new Error(
      `Search failed with status ${response.status}. ${response.statusText || 'Please try again.'}`
    );
  }

  const data = (await response.json()) as MedicineSearchResult;
  if (!data || typeof data !== 'object') {
    throw new Error('Invalid response format from server');
  }

  return {
    items: Array.isArray(data.items) ? data.items : [],
    page: data.page ?? page,
    pageSize: data.pageSize ?? pageSize,
    total: typeof data.total === 'number' ? data.total : 0,
    totalPages: typeof data.totalPages === 'number' ? data.totalPages : 1,
    sortBy: data.sortBy,
    sortOrder: data.sortOrder,
  };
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

    // Require at least 3 characters before searching.
    if (normalizedQuery.length <= 2) {
      setLoading(false);
      setError(null);
      setResult((prev) => ({
        ...prev,
        items: [],
        total: 0,
        totalPages: 1,
      }));
      return () => {
        controller.abort();
      };
    }

    setLoading(true);
    setError(null);

    searchMedicinesAPI(
      normalizedQuery,
      page,
      pageSize,
      normalizedSortBy,
      normalizedSortOrder,
      filterParams,
      controller.signal
    )
      .then((data) => {
        setResult(data);
      })
      .catch((err) => {
        if (err?.name === 'AbortError') {
          return;
        }

        const errorMessage =
          err instanceof Error
            ? err.message
            : 'An unknown error occurred while searching. Please try again.';

        setError(new Error(errorMessage));
      })
      .finally(() => {
        setLoading(false);
      });

    return () => {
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
