/**
 * Request Cache Utility
 * Implements an in-memory cache for API requests with TTL support
 * Prevents redundant network calls for the same resources
 */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  ttl: number; // Time to live in milliseconds
}

interface CacheConfig {
  maxSize?: number; // Maximum number of entries
  defaultTTL?: number; // Default TTL in milliseconds
}

class RequestCache {
  private cache: Map<string, CacheEntry<unknown>> = new Map();
  private maxSize: number;
  private defaultTTL: number;
  private hits = 0;
  private misses = 0;

  constructor(config: CacheConfig = {}) {
    this.maxSize = config.maxSize || 100;
    this.defaultTTL = config.defaultTTL || 5 * 60 * 1000; // 5 minutes default
  }

  /**
   * Get value from cache if available and not expired
   */
  get<T>(key: string): T | null {
    const entry = this.cache.get(key);

    if (!entry) {
      this.misses++;
      return null;
    }

    // Check if expired
    const now = Date.now();
    if (now - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      this.misses++;
      return null;
    }

    this.hits++;
    return entry.data as T;
  }

  /**
   * Set value in cache
   */
  set<T>(key: string, data: T, ttl: number = this.defaultTTL): void {
    // Implement LRU eviction if cache is full
    if (this.cache.size >= this.maxSize && !this.cache.has(key)) {
      const firstKey = this.cache.keys().next().value;
      if (firstKey !== undefined) {
        this.cache.delete(firstKey);
      }
    }

    this.cache.set(key, {
      data,
      timestamp: Date.now(),
      ttl,
    });
  }

  /**
   * Clear specific entry
   */
  clear(key: string): void {
    this.cache.delete(key);
  }

  /**
   * Clear all entries
   */
  clearAll(): void {
    this.cache.clear();
    this.hits = 0;
    this.misses = 0;
  }

  /**
   * Get cache statistics
   */
  getStats() {
    const total = this.hits + this.misses;
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      hits: this.hits,
      misses: this.misses,
      hitRate: total > 0 ? ((this.hits / total) * 100).toFixed(2) : '0.00',
    };
  }

  /**
   * Clean expired entries
   */
  cleanup(): number {
    const now = Date.now();
    let count = 0;

    for (const [key, entry] of this.cache.entries()) {
      if (now - entry.timestamp > entry.ttl) {
        this.cache.delete(key);
        count++;
      }
    }

    return count;
  }
}

// Export singleton instance
export const requestCache = new RequestCache({
  maxSize: 100,
  defaultTTL: 5 * 60 * 1000, // 5 minutes
});

// Helper function for generating cache keys
export function generateCacheKey(baseUrl: string, params?: Record<string, unknown>): string {
  if (!params || Object.keys(params).length === 0) {
    return baseUrl;
  }

  const queryString = Object.keys(params)
    .sort()
    .map((key) => `${key}=${JSON.stringify(params[key])}`)
    .join('&');

  return `${baseUrl}?${queryString}`;
}

// Hook for React components
import { useCallback } from 'react';

export function useRequestCache() {
  const get = useCallback(<T,>(key: string) => requestCache.get<T>(key), []);
  const set = useCallback(<T,>(key: string, data: T, ttl?: number) => requestCache.set(key, data, ttl), []);
  const clear = useCallback((key: string) => requestCache.clear(key), []);
  const clearAll = useCallback(() => requestCache.clearAll(), []);
  const getStats = useCallback(() => requestCache.getStats(), []);

  return { get, set, clear, clearAll, getStats };
}
