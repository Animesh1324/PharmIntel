/**
 * Cached API Fetcher
 * Wraps fetch with automatic caching based on URL and parameters
 */

import { logger } from '../../utils/logger';
import { requestCache, generateCacheKey } from './requestCache';

interface CacheOptions {
  enabled?: boolean;
  ttl?: number; // Time to live in milliseconds
}

export interface FetchOptions extends Omit<RequestInit, 'cache'> {
  cache?: CacheOptions;
  params?: Record<string, unknown>;
}

/**
 * Cached fetch wrapper
 * Automatically caches GET requests by default
 */
export async function cachedFetch<T>(
  url: string,
  options: FetchOptions = {}
): Promise<T> {
  const { cache: cacheConfig, params, ...fetchOptions } = options;
  const cacheEnabled = cacheConfig?.enabled !== false && (!fetchOptions.method || fetchOptions.method === 'GET');
  const cacheTTL = cacheConfig?.ttl;

  if (cacheEnabled) {
    const cacheKey = generateCacheKey(url, params);

    // Check cache first
    const cached = requestCache.get<T>(cacheKey);
    if (cached) {
      logger.debug(`[Cache HIT] ${url}`);
      return cached;
    }

    // Fetch from network
    const response = await fetch(url, fetchOptions);

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }

    const data = await response.json();

    // Store in cache
    requestCache.set(cacheKey, data as T, cacheTTL);
    logger.debug(`[Cache STORE] ${url}`);

    return data as T;
  }

  // No caching - direct fetch
  const response = await fetch(url, fetchOptions);

  if (!response.ok) {
    throw new Error(`HTTP ${response.status}: ${response.statusText}`);
  }

  return response.json() as Promise<T>;
}

/**
 * Batch fetch multiple URLs with caching
 */
export async function cachedBatchFetch<T>(
  urls: string[],
  options: FetchOptions = {}
): Promise<T[]> {
  const promises = urls.map((url) => cachedFetch<T>(url, options));
  return Promise.all(promises);
}

/**
 * Invalidate cache for a specific URL
 */
export function invalidateCache(url: string): void {
  const cacheKey = generateCacheKey(url);
  requestCache.clear(cacheKey);
  logger.debug(`[Cache INVALIDATE] ${url}`);
}

/**
 * Invalidate all cached data
 */
export function invalidateAllCache(): void {
  requestCache.clearAll();
  logger.debug('[Cache CLEAR ALL]');
}

/**
 * Get current cache statistics
 */
export function getCacheStats() {
  return requestCache.getStats();
}

/**
 * React hook for cached fetching with loading and error states
 */
import { useEffect, useState, useCallback } from 'react';

interface UseCachedFetchState<T> {
  data: T | null;
  loading: boolean;
  error: Error | null;
  refetch: () => Promise<void>;
}

export function useCachedFetch<T>(
  url: string | null,
  options: FetchOptions = {}
): UseCachedFetchState<T> {
  const [data, setData] = useState<T | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    if (!url) {
      setData(null);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const result = await cachedFetch<T>(url, options);
      setData(result);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      logger.error(`[Fetch Error] ${url}:`, { error: error.message, stack: error.stack });
    } finally {
      setLoading(false);
    }
  }, [url, options]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
}

/**
 * React hook for cached batch fetching
 */
export function useCachedBatchFetch<T>(
  urls: string[] | null,
  options: FetchOptions = {}
): UseCachedFetchState<T[]> {
  const [data, setData] = useState<T[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  const fetchData = useCallback(async () => {
    if (!urls || urls.length === 0) {
      setData([]);
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const results = await cachedBatchFetch<T>(urls, options);
      setData(results);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      logger.error('[Batch Fetch Error]:', { error: error.message, stack: error.stack });
    } finally {
      setLoading(false);
    }
  }, [urls, options]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return {
    data,
    loading,
    error,
    refetch: fetchData,
  };
}
