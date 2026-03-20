// src/features/pwa/OfflineIndicator.tsx
import { useTranslation } from 'react-i18next';
import { useOfflineSync } from '../hooks/useOfflineSync';
import './OfflineIndicator.css';

/**
 * Offline Indicator Component
 * Shows sync status and pending items when offline
 */
export default function OfflineIndicator() {
  const { t } = useTranslation();
  const { isSyncing, pendingItems, lastSyncedAt } = useOfflineSync();
  const isOnline = navigator.onLine;

  // Don't show if online and no pending sync
  if (isOnline && !isSyncing && pendingItems.favorites === 0 && pendingItems.comparisons === 0) {
    return null;
  }

  const totalPending = pendingItems.favorites + pendingItems.comparisons;

  return (
    <div className={`offline-indicator ${isOnline ? 'online' : 'offline'}`}>
      <div className="offline-indicator-content">
        <span className="offline-indicator-icon">
          {isOnline ? '✓' : '⚠️'}
        </span>
        <div className="offline-indicator-text">
          {isSyncing ? (
            <>
              <p className="offline-indicator-status">
                {t('pwa.syncing') || 'Syncing changes...'}
              </p>
            </>
          ) : !isOnline ? (
            <>
              <p className="offline-indicator-status">
                {t('pwa.offlineMode') || 'You are offline'}
              </p>
              {totalPending > 0 && (
                <p className="offline-indicator-note">
                  {t('pwa.pendingChanges', { count: totalPending }) ||
                    `${totalPending} changes pending sync`}
                </p>
              )}
            </>
          ) : (
            <>
              <p className="offline-indicator-status">
                {t('pwa.syncComplete') || 'Changes synced'}
              </p>
              {lastSyncedAt && (
                <p className="offline-indicator-note">
                  {t('pwa.lastSynced') || 'Last synced'}:{' '}
                  {new Date(lastSyncedAt).toLocaleTimeString()}
                </p>
              )}
            </>
          )}
        </div>
      </div>
    </div>
  );
}
