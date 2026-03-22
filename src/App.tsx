import React, { useEffect, useMemo, useRef, useState } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import AppLayout from './app/AppLayout';
import routes from './app/routes';
import Toast from './shared/Toast';
import ErrorBoundary from './shared/ErrorBoundary';
import InstallPrompt from './features/pwa/InstallPrompt';
import OfflineIndicator from './features/pwa/OfflineIndicator';
import FeedbackModal from './features/feedback/FeedbackModal';
import UpdateNotificationBanner from './features/update-notification/UpdateNotificationBanner';
import { errorLogger } from './features/services/errorLogger';
import { ALL_LANGUAGES } from './i18n/i18n';

const TOAST_DURATION = 2600;

type PharmaIntelGlobal = {
  openFeedback: () => void;
  closeFeedback: () => void;
  showToast: (message: string) => void;
  getHealthStatus: () => unknown;
};

/**
 * Main App component
 * Sets up routing structure with AppLayout wrapper
 * AppLayout provides consistent header and layout for all routes
 */
const App: React.FC = () => {
  const { i18n } = useTranslation();

  const [toastMessage, setToastMessage] = useState('');
  const [toastVisible, setToastVisible] = useState(false);
  const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
  const toastTimeoutRef = useRef<number | null>(null);

  const clearToastTimeout = () => {
    if (toastTimeoutRef.current) {
      window.clearTimeout(toastTimeoutRef.current);
      toastTimeoutRef.current = null;
    }
  };

  const showToast = React.useCallback((message: string) => {
    clearToastTimeout();
    setToastMessage(message);
    setToastVisible(true);

    toastTimeoutRef.current = window.setTimeout(() => {
      setToastVisible(false);
      toastTimeoutRef.current = null;
    }, TOAST_DURATION);
  }, []);

  const dismissToast = React.useCallback(() => {
    clearToastTimeout();
    setToastVisible(false);
  }, []);

  const routeElements = useMemo(
    () =>
      routes.map((route) => (
        <Route key={route.path} path={route.path} element={route.element} />
      )),
    []
  );

  useEffect(() => {
    let unsubscribeHealthCheck: (() => void) | undefined;
    let getHealthStatus = () => null as unknown;

    const handleLanguageChanged = (lng: string) => {
      const tForLang = i18n.getFixedT(lng);
      // Get the full language name from ALL_LANGUAGES
      const langInfo = ALL_LANGUAGES.find(l => l.code === lng);
      const languageName = langInfo?.name || lng;
      showToast(tForLang('header.languageChanged', { language: languageName }));
    };

    i18n.on('languageChanged', handleLanguageChanged);

    const initializeHealthCheck = async () => {
      const { healthCheckService } = await import('./features/services/healthCheckService');
      getHealthStatus = () => healthCheckService.getLastHealthCheck();

      unsubscribeHealthCheck = healthCheckService.onHealthCheckUpdate((result) => {
        if (result.status !== 'healthy') {
          errorLogger.logInfo(`Health check: ${result.status}`, {
            metadata: {
              status: result.status,
              timestamp: result.timestamp,
              details: result.details || {},
            },
          });
        }
      });
    };

    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(() => {
        void initializeHealthCheck();
      });
    } else {
      globalThis.setTimeout(() => {
        void initializeHealthCheck();
      }, 0);
    }

    // Capture unhandled promise rejections
    const handleUnhandledRejection = (event: PromiseRejectionEvent) => {
      errorLogger.captureUnhandledRejection(event.reason);
    };
    window.addEventListener('unhandledrejection', handleUnhandledRejection);

    // Allow feedback modal to be triggered from anywhere
    const appWindow = window as Window & { __AUSHADHIAI__?: PharmaIntelGlobal; __PHARMAINTEL__?: PharmaIntelGlobal };
    const globalApi: PharmaIntelGlobal = {
      openFeedback: () => setFeedbackModalOpen(true),
      closeFeedback: () => setFeedbackModalOpen(false),
      showToast,
      getHealthStatus: () => getHealthStatus(),
    };
    appWindow.__AUSHADHIAI__ = globalApi;
    appWindow.__PHARMAINTEL__ = globalApi;

    return () => {
      i18n.off('languageChanged', handleLanguageChanged);
      unsubscribeHealthCheck?.();
      window.removeEventListener('unhandledrejection', handleUnhandledRejection);
      clearToastTimeout();
    };
  }, [i18n, showToast]);

  return (
    <ErrorBoundary>
      <>
        <UpdateNotificationBanner />
        <Router>
          <Routes>
            {/* All routes render within AppLayout for consistent header and layout */}
            <Route element={<AppLayout />}>
              {/* Map all routes from the centralized routes configuration */}
              {routeElements}
            </Route>
          </Routes>
        </Router>
        <Toast message={toastMessage} visible={toastVisible} onDismiss={dismissToast} />
        <FeedbackModal
          isOpen={feedbackModalOpen}
          onClose={() => setFeedbackModalOpen(false)}
        />
        <InstallPrompt />
        <OfflineIndicator />
      </>
    </ErrorBoundary>
  );
};

export default App;
