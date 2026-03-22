/**
 * Database Loader Component
 * Ensures database is initialized before rendering the app
 * Prevents race conditions and provides loading state
 */

import React, { useEffect, useState } from 'react';
import LoadingPlaceholder from '../../shared/LoadingPlaceholder';
import styles from './DatabaseLoader.module.css';
import { logger } from '../../utils/logger';

interface DatabaseLoaderProps {
  children: React.ReactNode;
}

interface WindowWithDbInit extends Window {
  __databaseInitPromise?: Promise<void>;
}

export const DatabaseLoader: React.FC<DatabaseLoaderProps> = ({ children }) => {
  const [isReady, setIsReady] = useState(false);
  const [error, setError] = useState<Error | null>(null);

  useEffect(() => {
    const initDb = async () => {
      try {
        const { isDatabaseInitialized } = await import('../../db/init');

        // Wait for database initialization promise stored on window
        const win = window as WindowWithDbInit;
        const promise = win.__databaseInitPromise;
        if (promise) {
          await promise;
        }

        // Verify database is initialized
        if (isDatabaseInitialized()) {
          setIsReady(true);
        } else {
          setError(
            new Error(
              'Database failed to initialize. Please refresh the page.'
            )
          );
        }
      } catch (err) {
        const errorMessage =
          err instanceof Error ? err.message : 'Unknown error occurred';
        setError(
          new Error(`Database initialization failed: ${errorMessage}`)
        );
        logger.error('Database initialization error:', { error: err });
      }
    };

    initDb();
  }, []);

  // Show error state
  if (error) {
    return (
      <div className={styles['errorContainer']}>
        <div className={styles['errorBox']}>
          <h1 className={styles['errorTitle']}>
            ⚠️ Initialization Error
          </h1>
          <p className={styles['errorMessage']}>
            {error.message}
          </p>
          <button
            onClick={() => window.location.reload()}
            className={styles['retryButton']}
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  // Show loading state
  if (!isReady) {
    return (
      <div className={styles['loadingContainer']}>
        <LoadingPlaceholder />
      </div>
    );
  }

  // Render children when ready
  return <>{children}</>;
};

export default DatabaseLoader;
