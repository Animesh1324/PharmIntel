// src/features/hooks/useInstallPrompt.ts
import { useEffect, useState, useCallback } from 'react';
import { logger } from '../../utils/logger';

export interface InstallPromptState {
  canInstall: boolean;
  isInstalled: boolean;
  prompt: BeforeInstallPromptEvent | null;
  installApp: () => Promise<void>;
  dismissPrompt: () => void;
}

export interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

interface NavigatorWithStandalone extends Navigator {
  standalone?: boolean;
}

/**
 * Hook to handle PWA install prompt
 * Shows install button when PWA is installable
 */
export function useInstallPrompt(): InstallPromptState {
  const [canInstall, setCanInstall] = useState(false);
  const [isInstalled, setIsInstalled] = useState(false);
  const [prompt, setPrompt] = useState<BeforeInstallPromptEvent | null>(null);

  // Check if app is already installed
  const checkIfInstalled = useCallback(() => {
    if ('serviceWorker' in navigator) {
      // Check if running in standalone mode (installed PWA)
      const isStandalone =
        (window.navigator as NavigatorWithStandalone).standalone === true ||
        window.matchMedia('(display-mode: standalone)').matches;
      setIsInstalled(isStandalone);
    }
  }, []);

  // Handle beforeinstallprompt event
  const handleBeforeInstallPrompt = useCallback((event: Event) => {
    logger.info('beforeinstallprompt fired');
    event.preventDefault();
    setPrompt(event as BeforeInstallPromptEvent);
    setCanInstall(true);
  }, []);

  // Handle appinstalled event
  const handleAppInstalled = useCallback(() => {
    logger.info('PWA installed');
    setIsInstalled(true);
    setCanInstall(false);
    setPrompt(null);
  }, []);

  // Trigger install prompt
  const installApp = useCallback(async () => {
    if (!prompt) {
      logger.info('Install prompt not available');
      return;
    }

    try {
      await prompt.prompt();
      const { outcome } = await prompt.userChoice;

      if (outcome === 'accepted') {
        logger.info('User accepted install');
        setCanInstall(false);
      } else {
        logger.info('User dismissed install');
      }
      setPrompt(null);
    } catch (error) {
      logger.error('Error installing app:', { error });
    }
  }, [prompt]);

  // Dismiss install prompt
  const dismissPrompt = useCallback(() => {
    setCanInstall(false);
    setPrompt(null);
  }, []);

  // Setup event listeners
  useEffect(() => {
    checkIfInstalled();

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
    window.addEventListener('appinstalled', handleAppInstalled);
    window.addEventListener('displaychange', checkIfInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleAppInstalled);
      window.removeEventListener('displaychange', checkIfInstalled);
    };
  }, [handleBeforeInstallPrompt, handleAppInstalled, checkIfInstalled]);

  return {
    canInstall,
    isInstalled,
    prompt,
    installApp,
    dismissPrompt,
  };
}
