/**
 * Update Notification Service
 * Detects when a new version is available and notifies the user
 */

import { errorLogger } from './errorLogger';

interface UpdateCheckResult {
  updateAvailable: boolean;
  currentVersion: string;
  newVersion?: string;
  releaseNotes?: string;
}

class UpdateNotificationService {
  private checkInterval = 1000 * 60 * 60; // Check every hour
  private updateAvailable = false;
  private listeners: ((available: boolean) => void)[] = [];

  constructor() {
    this.initializeServiceWorkerListener();
  }

  /**
   * Initialize service worker update detection
   */
  private initializeServiceWorkerListener(): void {
    if (!('serviceWorker' in navigator)) {
      errorLogger.logWarning('Service Workers not supported');
      return;
    }

    navigator.serviceWorker.ready
      .then((registration) => {
        // Check for updates immediately
        this.checkForUpdates(registration);

        // Check periodically
        setInterval(() => {
          this.checkForUpdates(registration);
        }, this.checkInterval);

        // Listen for updates
        registration.addEventListener('updatefound', () => {
          const newWorker = registration.installing;
          if (!newWorker) return;

          newWorker.addEventListener('statechange', () => {
            if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
              // New service worker is ready
              this.notifyUpdateAvailable();
              errorLogger.logInfo('New app version available');
            }
          });
        });
      })
      .catch((error) => {
        errorLogger.logWarning(`Service Worker registration failed: ${error.message}`);
      });
  }

  /**
   * Check for updates
   */
  private checkForUpdates(registration: ServiceWorkerRegistration): void {
    registration.update().catch((error) => {
      errorLogger.logWarning(`Failed to check for updates: ${error.message}`);
    });
  }

  /**
   * Notify that an update is available
   */
  private notifyUpdateAvailable(): void {
    this.updateAvailable = true;
    this.listeners.forEach((listener) => listener(true));
  }

  /**
   * Check if update is available
   */
  isUpdateAvailable(): boolean {
    return this.updateAvailable;
  }

  /**
   * Get current app version
   */
  getCurrentVersion(): string {
    const meta = document.querySelector('meta[name="app-version"]');
    return meta?.getAttribute('content') || 'unknown';
  }

  /**
   * Get version info from manifest
   */
  async getVersionInfo(): Promise<UpdateCheckResult> {
    try {
      const response = await fetch('/manifest.json');
      const manifest = await response.json();
      return {
        updateAvailable: this.updateAvailable,
        currentVersion: this.getCurrentVersion(),
        newVersion: manifest.version,
        releaseNotes: manifest.releaseNotes,
      };
    } catch (error) {
      errorLogger.logWarning(
        `Failed to fetch version info: ${error instanceof Error ? error.message : String(error)}`
      );
      return {
        updateAvailable: this.updateAvailable,
        currentVersion: this.getCurrentVersion(),
      };
    }
  }

  /**
   * Refresh app to get new version
   */
  refreshApp(): void {
    if ('serviceWorker' in navigator) {
      navigator.serviceWorker.getRegistrations().then((registrations) => {
        registrations.forEach((registration) => {
          // Unregister service worker
          registration.unregister();
        });
      });
    }

    // Clear cache
    if ('caches' in self) {
      caches.keys().then((cacheNames) => {
        cacheNames.forEach((cacheName) => {
          caches.delete(cacheName);
        });
      });
    }

    // Perform hard refresh
    location.reload();
  }

  /**
   * Subscribe to update notifications
   */
  onUpdateAvailable(callback: (available: boolean) => void): () => void {
    this.listeners.push(callback);
    
    // Return unsubscribe function
    return () => {
      this.listeners = this.listeners.filter((listener) => listener !== callback);
    };
  }

  /**
   * Get release notes
   */
  async getReleaseNotes(): Promise<string> {
    try {
      const response = await fetch('/RELEASES.md');
      return await response.text();
    } catch (error) {
      errorLogger.logWarning(
        `Failed to fetch release notes: ${error instanceof Error ? error.message : String(error)}`
      );
      return 'Release notes not available';
    }
  }

  /**
   * Dismiss update notification (user chooses to stay on current version)
   */
  dismissUpdate(): void {
    localStorage.setItem('pharmaIntel_update_dismissed', new Date().toISOString());
  }

  /**
   * Check if update was recently dismissed
   */
  isUpdateDismissed(): boolean {
    const dismissed = localStorage.getItem('pharmaIntel_update_dismissed');
    if (!dismissed) return false;

    const dismissTime = new Date(dismissed).getTime();
    const now = new Date().getTime();
    const oneDayMs = 24 * 60 * 60 * 1000;

    return now - dismissTime < oneDayMs;
  }
}

export const updateNotificationService = new UpdateNotificationService();
export type { UpdateCheckResult };
