// src/features/hooks/useOfflineSync.ts
import { useEffect, useState, useCallback } from 'react';
import { logger } from '../../utils/logger';

interface SyncCapableServiceWorkerRegistration extends ServiceWorkerRegistration {
  sync?: {
    register: (tag: string) => Promise<void>;
  };
}

function getPendingItemCount(storageKey: string): number {
  const storedValue = localStorage.getItem(storageKey);
  if (!storedValue) {
    return 0;
  }

  try {
    const parsed = JSON.parse(storedValue);
    return Array.isArray(parsed) ? parsed.length : 0;
  } catch {
    return 0;
  }
}

export interface OfflineSyncStatus {
  isSyncing: boolean;
  lastSyncedAt: number | null;
  pendingItems: {
    favorites: number;
    comparisons: number;
  };
  syncError: Error | null;
}

/**
 * Hook to manage offline sync operations
 * Syncs favorites and comparisons when connection is restored
 */
export function useOfflineSync(): OfflineSyncStatus {
  const [isSyncing, setIsSyncing] = useState(false);
  const [lastSyncedAt, setLastSyncedAt] = useState<number | null>(
    () => {
      const stored = localStorage.getItem('pharmaIntel_lastSyncedAt');
      return stored ? parseInt(stored, 10) : null;
    }
  );
  const [pendingItems, setPendingItems] = useState({
    favorites: 0,
    comparisons: 0,
  });
  const [syncError, setSyncError] = useState<Error | null>(null);

  // Count pending items to sync
  const updatePendingCounts = useCallback(() => {
    setPendingItems({
      favorites: getPendingItemCount('pharmaIntel_pendingSyncFavorites'),
      comparisons: getPendingItemCount('pharmaIntel_pendingSyncComparisons'),
    });
  }, []);

  // Register sync when going online
  const registerSync = useCallback(async (tag: string) => {
    if ('serviceWorker' in navigator && 'SyncManager' in window) {
      try {
        const registration = await navigator.serviceWorker.ready;
        const syncManager = (registration as SyncCapableServiceWorkerRegistration).sync;
        if (syncManager) {
          await syncManager.register(tag);
          logger.info(`Sync registered for: ${tag}`);
        }
      } catch (error) {
        logger.error('Failed to register sync:', { error });
      }
    }
  }, []);

  // Handle online event
  const handleOnline = useCallback(async () => {
    logger.info('Back online - triggering sync');
    setSyncError(null);
    setIsSyncing(true);

    try {
      // Register background sync
      await registerSync('sync-favorites');
      await registerSync('sync-comparisons');

      // Update last synced time
      const now = Date.now();
      setLastSyncedAt(now);
      localStorage.setItem('pharmaIntel_lastSyncedAt', String(now));

      // Clear pending items
      localStorage.removeItem('pharmaIntel_pendingSyncFavorites');
      localStorage.removeItem('pharmaIntel_pendingSyncComparisons');
      setPendingItems({ favorites: 0, comparisons: 0 });

      // Notify user
      if ('Notification' in window && Notification.permission === 'granted') {
        new Notification('Sync Complete', {
          body: 'Your data has been synced with the server.',
          icon: '/favicon.svg',
        });
      }
    } catch (error) {
      const err = error instanceof Error ? error : new Error('Sync failed');
      setSyncError(err);
      logger.error('Sync error:', { error: err });
    } finally {
      setIsSyncing(false);
    }
  }, [registerSync]);

  // Handle offline event
  const handleOffline = useCallback(() => {
    logger.info('Gone offline');
    updatePendingCounts();
  }, [updatePendingCounts]);

  // Listen for online/offline events
  useEffect(() => {
    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);
    updatePendingCounts();

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, [handleOnline, handleOffline, updatePendingCounts]);

  // Listen for SW messages
  useEffect(() => {
    if ('serviceWorker' in navigator) {
      const handleServiceWorkerMessage = (event: MessageEvent<{ type?: string; data?: string }>) => {
        if (event.data.type === 'SYNC_COMPLETED') {
          logger.info('Sync completed for:', { data: event.data.data });
          updatePendingCounts();
        }
      };

      navigator.serviceWorker.addEventListener('message', handleServiceWorkerMessage);

      return () => {
        navigator.serviceWorker.removeEventListener('message', handleServiceWorkerMessage);
      };
    }

    return undefined;
  }, [updatePendingCounts]);

  return {
    isSyncing,
    lastSyncedAt,
    pendingItems,
    syncError,
  };
}
