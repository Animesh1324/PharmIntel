// src/service-worker.ts
/// <reference lib="webworker" />

import { logger } from './utils/logger';

declare const self: ServiceWorkerGlobalScope;

// Cache version for easy invalidation
const CACHE_VERSION = 'v1';
const CACHE_NAMES = {
  STATIC: `static-${CACHE_VERSION}`,
  DYNAMIC: `dynamic-${CACHE_VERSION}`,
  IMAGES: `images-${CACHE_VERSION}`,
  API: `api-${CACHE_VERSION}`,
};

// Files to cache on install (app shell)
const STATIC_ASSETS = [
  '/',
  '/index.html',
];

// Pre-cache available locale files (tolerates missing files)
const LOCALE_ASSETS = [
  '/locales/en.json',
  '/locales/hi.json',
  '/locales/as.json',
  '/locales/bn.json',
  '/locales/gu.json',
  '/locales/kn.json',
  '/locales/ml.json',
  '/locales/mr.json',
  '/locales/or.json',
  '/locales/pa.json',
  '/locales/ta.json',
  '/locales/te.json',
  '/locales/ur.json',
];

// Handle install event - cache app shell
self.addEventListener('install', (event: ExtendedEvent) => {
  logger.info('Service Worker installing...');
  event.waitUntil(
    (async () => {
      const cache = await caches.open(CACHE_NAMES.STATIC);
      await cache.addAll(STATIC_ASSETS);

      // Best-effort locale caching without failing install if one is missing
      const localeResults = await Promise.allSettled(
        LOCALE_ASSETS.map((asset) => cache.add(asset))
      );

      const localeFailures = localeResults.filter((result) => result.status === 'rejected');
      if (localeFailures.length > 0) {
        logger.warn('Some locale files were not cached during install', { count: localeFailures.length });
      }

      logger.info('Static assets cached');
      // Skip waiting - activate immediately
      self.skipWaiting();
    })()
  );
});

// Handle activate event - clean up old caches
self.addEventListener('activate', (event: ExtendedEvent) => {
  logger.info('Service Worker activating...');
  event.waitUntil(
    (async () => {
      const cacheNames = await caches.keys();
      // Delete old caches
      await Promise.all(
        cacheNames.map((name) => {
          if (!Object.values(CACHE_NAMES).includes(name)) {
            logger.info('Deleting old cache:', { name });
            return caches.delete(name);
          }
          return Promise.resolve();
        })
      );
      // Claim clients immediately
      await self.clients.claim();
      logger.info('Service Worker activated');
    })()
  );
});

// Handle fetch event - implement caching strategies
self.addEventListener('fetch', (event: FetchEvent) => {
  const { request } = event;
  const url = new URL(request.url);

  // Skip non-GET requests
  if (request.method !== 'GET') {
    return;
  }

  // Skip chrome extensions and other non-http(s) requests
  if (!url.protocol.startsWith('http')) {
    return;
  }

  // Locale JSON - Cache first to improve offline translations
  if (url.pathname.startsWith('/locales/')) {
    event.respondWith(cacheFirstStrategy(request, CACHE_NAMES.STATIC));
    return;
  }

  // API requests - Network first, fallback to cache
  if (url.pathname.startsWith('/api/')) {
    event.respondWith(networkFirstStrategy(request, CACHE_NAMES.API));
    return;
  }

  // Image requests - Cache first, fallback to network
  if (request.destination === 'image' || url.pathname.match(/\.(png|jpg|jpeg|gif|webp|svg)$/)) {
    event.respondWith(cacheFirstStrategy(request, CACHE_NAMES.IMAGES));
    return;
  }

  // JS/CSS bundles - Cache first
  if (request.destination === 'script' || request.destination === 'style') {
    event.respondWith(cacheFirstStrategy(request, CACHE_NAMES.STATIC));
    return;
  }

  // HTML/JSON - Network first, fallback to cache
  event.respondWith(networkFirstStrategy(request, CACHE_NAMES.DYNAMIC));
});

// Handle background sync for offline actions
self.addEventListener('sync', ((event: Event) => {
  const syncEvent = event as SyncEvent;
  logger.info('Background sync event:', { tag: syncEvent.tag });

  if (syncEvent.tag === 'sync-favorites') {
    syncEvent.waitUntil(syncFavorites());
  } else if (syncEvent.tag === 'sync-comparisons') {
    syncEvent.waitUntil(syncComparisons());
  }
}) as EventListener);

// Network first strategy - try network, fallback to cache
async function networkFirstStrategy(request: Request, cacheName: string): Promise<Response> {
  try {
    const response = await fetch(request);

    // Only cache successful responses
    if (response.ok || response.status === 404) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }

    return response;
  } catch {
    logger.info('Network request failed, trying cache:', { url: request.url });
    const cached = await caches.match(request);

    if (cached) {
      return cached;
    }

    // Return offline fallback
    return new Response(
      JSON.stringify({
        error: 'Offline',
        message: 'You are offline. This content is not available.',
      }),
      {
        status: 503,
        statusText: 'Service Unavailable',
        headers: { 'Content-Type': 'application/json' },
      }
    );
  }
}

// Cache first strategy - use cache, fallback to network
async function cacheFirstStrategy(request: Request, cacheName: string): Promise<Response> {
  const cached = await caches.match(request);

  if (cached) {
    return cached;
  }

  try {
    const response = await fetch(request);

    if (response.ok) {
      const cache = await caches.open(cacheName);
      cache.put(request, response.clone());
    }

    return response;
  } catch {
    logger.info('Network failed and no cache available:', { url: request.url });
    return new Response('Offline - Content not available', {
      status: 503,
      statusText: 'Service Unavailable',
    });
  }
}

// Sync favorites when back online
async function syncFavorites(): Promise<void> {
  try {
    // Service workers cannot read window localStorage. Notify clients instead.
    logger.info('Syncing favorites via connected clients');

    // Notify all clients
    const clients = await self.clients.matchAll();
    clients.forEach((client) => {
      client.postMessage({
        type: 'SYNC_COMPLETED',
        data: 'favorites',
      });
    });
  } catch (error) {
    logger.error('Error syncing favorites:', { error });
    throw error; // Retry sync
  }
}

// Sync comparisons when back online
async function syncComparisons(): Promise<void> {
  try {
    // Service workers cannot read window localStorage. Notify clients instead.
    logger.info('Syncing comparisons via connected clients');

    // Notify all clients
    const clients = await self.clients.matchAll();
    clients.forEach((client) => {
      client.postMessage({
        type: 'SYNC_COMPLETED',
        data: 'comparisons',
      });
    });
  } catch (error) {
    logger.error('Error syncing comparisons:', { error });
    throw error; // Retry sync
  }
}

// Type definitions
interface ExtendedEvent extends Event {
  waitUntil(promise: Promise<unknown>): void;
}

interface SyncEvent extends ExtendedEvent {
  tag: string;
}

interface FetchEvent extends Event {
  request: Request;
  respondWith(promise: Promise<Response>): void;
}
