/**
 * API Cache Layer
 * Caches external API responses for 24 hours to reduce API calls
 */

import { logger } from '../utils/logger';

/* eslint-disable @typescript-eslint/no-explicit-any */

interface CacheEntry<T> {
  data: T;
  timestamp: number;
  expiresAt: number;
}

interface CacheOptions {
  ttl?: number; // Time to live in milliseconds (default: 24 hours)
  storage?: 'memory' | 'localStorage';
}

const DEFAULT_TTL = 24 * 60 * 60 * 1000; // 24 hours
const CACHE_PREFIX = 'pharma_api_cache_';

class APICache {
  private memoryCache: Map<string, CacheEntry<any>> = new Map();
  private storageType: 'memory' | 'localStorage';

  constructor(storage: 'memory' | 'localStorage' = 'localStorage') {
    this.storageType = storage;
    
    // Clean expired entries on initialization
    if (storage === 'localStorage') {
      this.cleanExpiredLocalStorage();
    }
  }

  /**
   * Get cached data if available and not expired
   */
  get<T>(key: string): T | null {
    if (this.storageType === 'memory') {
      return this.getFromMemory<T>(key);
    } else {
      return this.getFromLocalStorage<T>(key);
    }
  }

  /**
   * Set data in cache with TTL
   */
  set<T>(key: string, data: T, ttl: number = DEFAULT_TTL): void {
    const entry: CacheEntry<T> = {
      data,
      timestamp: Date.now(),
      expiresAt: Date.now() + ttl,
    };

    if (this.storageType === 'memory') {
      this.memoryCache.set(key, entry);
    } else {
      try {
        localStorage.setItem(CACHE_PREFIX + key, JSON.stringify(entry));
      } catch (error) {
        logger.warn('localStorage cache set failed:', { error });
        // Fallback to memory
        this.memoryCache.set(key, entry);
      }
    }
  }

  /**
   * Check if key exists and is not expired
   */
  has(key: string): boolean {
    return this.get(key) !== null;
  }

  /**
   * Delete specific cache entry
   */
  delete(key: string): void {
    if (this.storageType === 'memory') {
      this.memoryCache.delete(key);
    } else {
      localStorage.removeItem(CACHE_PREFIX + key);
    }
  }

  /**
   * Clear all cache entries
   */
  clear(): void {
    if (this.storageType === 'memory') {
      this.memoryCache.clear();
    } else {
      // Remove only pharma API cache keys
      const keys = Object.keys(localStorage);
      keys.forEach((key) => {
        if (key.startsWith(CACHE_PREFIX)) {
          localStorage.removeItem(key);
        }
      });
    }
  }

  /**
   * Get cache statistics
   */
  getStats(): {
    totalEntries: number;
    memorySize: number;
    oldestEntry: number | null;
    newestEntry: number | null;
  } {
    let totalEntries = 0;
    let oldestEntry: number | null = null;
    let newestEntry: number | null = null;

    if (this.storageType === 'memory') {
      totalEntries = this.memoryCache.size;
      this.memoryCache.forEach((entry) => {
        if (!oldestEntry || entry.timestamp < oldestEntry) {
          oldestEntry = entry.timestamp;
        }
        if (!newestEntry || entry.timestamp > newestEntry) {
          newestEntry = entry.timestamp;
        }
      });
    } else {
      const keys = Object.keys(localStorage);
      keys.forEach((key) => {
        if (key.startsWith(CACHE_PREFIX)) {
          totalEntries++;
          try {
            const entry = JSON.parse(localStorage.getItem(key) || '{}');
            if (!oldestEntry || entry.timestamp < oldestEntry) {
              oldestEntry = entry.timestamp;
            }
            if (!newestEntry || entry.timestamp > newestEntry) {
              newestEntry = entry.timestamp;
            }
          } catch {
            // Ignore invalid entries
          }
        }
      });
    }

    return {
      totalEntries,
      memorySize: this.memoryCache.size,
      oldestEntry,
      newestEntry,
    };
  }

  // Private methods

  private getFromMemory<T>(key: string): T | null {
    const entry = this.memoryCache.get(key);
    if (!entry) return null;

    if (Date.now() > entry.expiresAt) {
      this.memoryCache.delete(key);
      return null;
    }

    return entry.data as T;
  }

  private getFromLocalStorage<T>(key: string): T | null {
    try {
      const item = localStorage.getItem(CACHE_PREFIX + key);
      if (!item) return null;

      const entry: CacheEntry<T> = JSON.parse(item);

      if (Date.now() > entry.expiresAt) {
        localStorage.removeItem(CACHE_PREFIX + key);
        return null;
      }

      return entry.data;
    } catch (error) {
      logger.warn('localStorage cache get failed:', { error });
      return null;
    }
  }

  private cleanExpiredLocalStorage(): void {
    const keys = Object.keys(localStorage);
    keys.forEach((key) => {
      if (key.startsWith(CACHE_PREFIX)) {
        try {
          const item = localStorage.getItem(key);
          if (item) {
            const entry = JSON.parse(item);
            if (Date.now() > entry.expiresAt) {
              localStorage.removeItem(key);
            }
          }
        } catch {
          // Remove invalid entries
          localStorage.removeItem(key);
        }
      }
    });
  }
}

/**
 * Wrapper for async API calls with caching
 */
export async function cachedAPICall<T>(
  key: string,
  fetcher: () => Promise<T>,
  options: CacheOptions = {}
): Promise<T> {
  const cache = apiCache;
  const ttl = options.ttl || DEFAULT_TTL;

  // Check cache first
  const cached = cache.get<T>(key);
  if (cached !== null) {
    logger.info(`[Cache HIT] ${key}`);
    return cached;
  }

  // Fetch from API
  logger.info(`[Cache MISS] ${key} - fetching from API`);
  const data = await fetcher();

  // Store in cache
  cache.set(key, data, ttl);

  return data;
}

/**
 * Generate cache key for API calls
 */
export function generateCacheKey(
  service: string,
  method: string,
  ...params: any[]
): string {
  const paramStr = params.map((p) => JSON.stringify(p)).join('_');
  return `${service}_${method}_${paramStr}`;
}

// Singleton instance
export const apiCache = new APICache('localStorage');

// Export for testing
export { APICache };
