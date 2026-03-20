/**
 * Performance Configuration
 * Settings for caching, lazy loading, and optimization
 */

/**
 * Cache Configuration
 */
export const CACHE_CONFIG = {
  // Request caching
  REQUEST_CACHE: {
    MAX_SIZE: 100,
    DEFAULT_TTL: 5 * 60 * 1000, // 5 minutes
  },

  // Specific TTLs for different data types
  TTL: {
    MEDICINES: 10 * 60 * 1000, // 10 minutes
    RECOMMENDATIONS: 15 * 60 * 1000, // 15 minutes
    ANALYTICS: 30 * 60 * 1000, // 30 minutes
    USER_PROFILE: 60 * 60 * 1000, // 1 hour
    SEARCH_RESULTS: 5 * 60 * 1000, // 5 minutes
  },

  // Pattern-based cache invalidation
  PATTERNS: {
    MEDICINE_DETAIL: /^\/api\/medicines\/\d+$/,
    SEARCH: /^\/api\/medicines\/search/,
    RECOMMENDATIONS: /^\/api\/recommendations/,
    ANALYTICS: /^\/api\/analytics/,
  },
};

/**
 * Image Loading Configuration
 */
export const IMAGE_CONFIG = {
  // Intersection Observer margin for preloading
  LAZY_LOAD_MARGIN: '50px',

  // Supported image formats in order of preference
  FORMATS: ['webp', 'png', 'jpg'],

  // Image size breakpoints for responsive images
  BREAKPOINTS: {
    SMALL: 320,
    MEDIUM: 640,
    LARGE: 1024,
    XLARGE: 1280,
  },

  // Placeholder blur hash or base64
  PLACEHOLDER: 'data:image/svg+xml,%3Csvg xmlns="http://www.w3.org/2000/svg" width="400" height="300"%3E%3Crect fill="%23f0f0f0" width="400" height="300"/%3E%3C/svg%3E',
};

/**
 * Code Splitting Configuration
 */
export const CODE_SPLIT_CONFIG = {
  // Chunk size warnings (in bytes)
  CHUNK_SIZE_WARNING: 300 * 1024, // 300 KB

  // Lazy-loaded routes
  LAZY_ROUTES: [
    '/medicine/:id',
    '/comparisons',
    '/analytics',
    '/ai-recommendations',
    '/chat-assistant',
  ],

  // Chunk isolation patterns
  CHUNKS: {
    VENDOR: /node_modules/,
    UTILS: /src\/features\/utils/,
    SERVICES: /src\/features\/services/,
    SHARED: /src\/shared/,
  },
};

/**
 * Bundle Analysis Configuration
 */
export const BUNDLE_CONFIG = {
  // Analyze on build (set to false for production)
  ANALYZE: false,

  // Size limits (in KB)
  LIMITS: {
    MAIN: 100,
    VENDOR: 150,
    CHUNK: 50,
  },

  // Gzip compression
  GZIP: true,
  BROTLI: true,
};

/**
 * Performance Monitoring Configuration
 */
export const PERF_CONFIG = {
  // Enable performance monitoring
  ENABLED: true,

  // Core Web Vitals thresholds (in milliseconds)
  THRESHOLDS: {
    LCP: 2500, // Largest Contentful Paint
    FID: 100, // First Input Delay
    CLS: 0.1, // Cumulative Layout Shift
  },

  // Metrics to track
  METRICS: [
    'FCP', // First Contentful Paint
    'LCP', // Largest Contentful Paint
    'FID', // First Input Delay
    'CLS', // Cumulative Layout Shift
    'TTFB', // Time to First Byte
    'DCL', // DOM Content Loaded
  ],

  // Sample rate for analytics (0-1)
  SAMPLE_RATE: 0.1,
};

/**
 * Batch fetching Configuration
 */
export const BATCH_CONFIG = {
  // Maximum URLs per batch
  MAX_BATCH_SIZE: 10,

  // Batch timeout in milliseconds
  BATCH_TIMEOUT: 0, // Immediate

  // Retry configuration
  RETRY: {
    MAX_RETRIES: 3,
    RETRY_DELAY: 1000, // milliseconds
    BACKOFF_MULTIPLIER: 2,
  },
};

/**
 * Network Configuration
 */
export const NETWORK_CONFIG = {
  // Request timeout
  TIMEOUT: 30 * 1000, // 30 seconds

  // Concurrent requests limit
  MAX_CONCURRENT: 6,

  // Prefetch configuration
  PREFETCH: {
    ENABLED: true,
    MARGIN: '2s',
  },

  // Preload configuration
  PRELOAD: {
    ENABLED: true,
    RESOURCES: [
      '/api/medicines',
      '/api/recommendations',
    ],
  },
};

/**
 * Get cache TTL for a given endpoint
 */
export function getCacheTTL(endpoint: string): number {
  for (const [name, pattern] of Object.entries(CACHE_CONFIG.PATTERNS)) {
    if (pattern.test(endpoint)) {
      const key = name.replace('_', '').toUpperCase() as keyof typeof CACHE_CONFIG.TTL;
      return CACHE_CONFIG.TTL[key] || CACHE_CONFIG.REQUEST_CACHE.DEFAULT_TTL;
    }
  }
  return CACHE_CONFIG.REQUEST_CACHE.DEFAULT_TTL;
}

/**
 * Get responsive image size for breakpoint
 */
export function getImageSize(breakpoint: keyof typeof IMAGE_CONFIG.BREAKPOINTS): number {
  return IMAGE_CONFIG.BREAKPOINTS[breakpoint];
}

/**
 * Check if chunk size exceeds limit
 */
export function isChunkSizeWarning(size: number, chunkType: 'MAIN' | 'VENDOR' | 'CHUNK' = 'CHUNK'): boolean {
  return size > (BUNDLE_CONFIG.LIMITS[chunkType] * 1024);
}

/**
 * Get performance threshold for metric
 */
export function getPerfThreshold(metric: keyof typeof PERF_CONFIG.THRESHOLDS): number {
  return PERF_CONFIG.THRESHOLDS[metric];
}
