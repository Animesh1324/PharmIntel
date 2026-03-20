// src/features/pwa/service-worker-register.ts
/**
 * Service Worker Registration
 * Should be imported in main.tsx early on
 */

import { logger } from '../../utils/logger';

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

export async function registerServiceWorker(): Promise<ServiceWorkerRegistration | null> {
  if (!import.meta.env.PROD) {
    return null;
  }

  if (!('serviceWorker' in navigator)) {
    logger.info('Service Workers not supported');
    return null;
  }

  try {
    const registration = await navigator.serviceWorker.register('/service-worker.js', {
      scope: '/',
      updateViaCache: 'none', // Always check for updates
    });

    logger.info('Service Worker registered:', { registration });

    // Check for updates periodically
    setInterval(() => {
      registration.update();
    }, 60 * 60 * 1000); // Check every hour

    // Listen for update available
    registration.addEventListener('updatefound', () => {
      const newWorker = registration.installing;
      if (!newWorker) return;

      newWorker.addEventListener('statechange', () => {
        if (newWorker.state === 'installed' && navigator.serviceWorker.controller) {
          // New service worker is ready but waiting
          logger.info('New Service Worker waiting to activate');
          newWorker.postMessage({ type: 'SKIP_WAITING' });
        }
      });
    });

    return registration;
  } catch (error) {
    logger.error('Service Worker registration failed:', { error });
    return null;
  }
}

/**
 * Check if app is installable as PWA
 */
export function isPWAInstallable(): boolean {
  return 'serviceWorker' in navigator;
}

/**
 * Check if currently running as installed PWA
 */
export function isRunningAsPWA(): boolean {
  return (
    (window.navigator as NavigatorWithStandalone).standalone === true ||
    window.matchMedia('(display-mode: standalone)').matches ||
    window.matchMedia('(display-mode: window-controls-overlay)').matches
  );
}

/**
 * Request notification permission
 */
export async function requestNotificationPermission(): Promise<NotificationPermission> {
  if (!('Notification' in window)) {
    return 'denied';
  }

  if (Notification.permission !== 'default') {
    return Notification.permission;
  }

  return Notification.requestPermission();
}
