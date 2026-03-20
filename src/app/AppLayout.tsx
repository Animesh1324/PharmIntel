import React, { useCallback } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Header from '../shared/Header';
import Footer from '../shared/Footer';
import ErrorBoundary from '../shared/ErrorBoundary';
import PageTransition from '../shared/PageTransition';
import styles from './AppLayout.module.css';

type AushadhiAIGlobal = {
  openFeedback?: () => void;
};

/**
 * Main application layout component
 * Provides consistent header and layout structure for all routes
 * Routes are rendered inside <Outlet /> component
 */
const AppLayout: React.FC = () => {
  const location = useLocation();
  const handleFeedbackClick = useCallback(() => {
    // Call the global feedback opener set in App.tsx
    const appWindow = window as Window & {
      __PHARMAINTEL__?: AushadhiAIGlobal;
      __AUSHADHIAI__?: AushadhiAIGlobal;
    };
    const pharmaIntel = appWindow.__PHARMAINTEL__ || appWindow.__AUSHADHIAI__;
    if (pharmaIntel?.openFeedback) {
      pharmaIntel.openFeedback();
    }
  }, []);

  const hideChrome = ['/', '/landing', '/login', '/signup'].includes(location.pathname);

  return (
    <div className={styles['root']}>
      {!hideChrome ? <Header /> : null}

      <main className={`${styles['main']} ${hideChrome ? styles['mainNoChrome'] : ''}`.trim()}>
        <ErrorBoundary>
          <PageTransition>
            <Outlet />
          </PageTransition>
        </ErrorBoundary>
      </main>

      {!hideChrome ? <Footer onFeedbackClick={handleFeedbackClick} /> : null}
    </div>
  );
};

export default AppLayout;
