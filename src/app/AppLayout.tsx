import React, { useCallback } from 'react';
import { Outlet } from 'react-router-dom';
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
  const handleFeedbackClick = useCallback(() => {
    // Call the global feedback opener set in App.tsx
    const pharmaIntel = (window as Window & { __PHARMAINTEL__?: AushadhiAIGlobal })
      .__PHARMAINTEL__;
    if (pharmaIntel?.openFeedback) {
      pharmaIntel.openFeedback();
    }
  }, []);

  return (
    <div className={styles['root']}>
      {/* Header navigation - visible on all pages */}
      <Header />

      {/* Main content area - nested route content rendered here */}
      <main className={styles['main']}>
        <ErrorBoundary>
          <PageTransition>
            <Outlet />
          </PageTransition>
        </ErrorBoundary>
      </main>

      {/* Footer with legal links and feedback */}
      <Footer onFeedbackClick={handleFeedbackClick} />
    </div>
  );
};

export default AppLayout;
