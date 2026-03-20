/**
 * Database Layer Initialization
 * Setup and bootstrap the database layer on app startup
 */

import { initializeDatabaseService, getDatabaseService } from './service';
import { runAllMigrations } from './migration';
import { logger } from '../utils/logger';

let isInitialized = false;

/**
 * Initialize database layer with configuration
 */
export async function initializeDatabase(): Promise<void> {
  if (isInitialized) {
    logger.warn('Database layer already initialized');
    return;
  }

  try {
    logger.info('Starting database layer initialization...');

    // Step 1: Run migrations
    logger.info('Step 1: Running database migrations...');
    const migrationResults = await runAllMigrations();
    const failedMigrations = migrationResults.filter((m) => m.status === 'failed');

    if (failedMigrations.length > 0) {
      logger.warn(`${failedMigrations.length} migrations failed:`, { failedMigrations });
      failedMigrations.forEach((m) => {
        logger.warn(`  - ${m.name}: ${m.error}`);
      });
    } else {
      logger.info(`✓ All ${migrationResults.length} migrations completed successfully`);
    }

    // Step 2: Initialize database service
    logger.info('Step 2: Initializing database service...');
    const dbService = await initializeDatabaseService();
    logger.info('✓ Database service initialized');

    // Step 3: Verify database health
    logger.info('Step 3: Verifying database health...');
    const healthCheck = await dbService.healthCheck();

    if (healthCheck.status === 'healthy') {
      logger.info('✓ Database health check passed');
    } else {
      logger.warn(`⚠ Database health status: ${healthCheck.status} - ${healthCheck.message}`);
    }

    // Step 4: Log database stats
    const stats = dbService.getStats();
    logger.info('Database statistics:', { stats });

    isInitialized = true;
    logger.info('✓ Database layer initialization completed successfully');
  } catch (error) {
    logger.error('Database initialization failed:', { error });
    throw new Error(`Database initialization failed: ${error}`, { cause: error });
  }
}

/**
 * Check if database is initialized
 */
export function isDatabaseInitialized(): boolean {
  return isInitialized;
}

/**
 * Get the main database service instance
 */
export function getDatabase() {
  if (!isInitialized) {
    throw new Error('Database layer not initialized. Call initializeDatabase() first.');
  }
  return getDatabaseService();
}

/**
 * Reset database (development only)
 */
export async function resetDatabase(): Promise<void> {
  const db = getDatabaseService();
  await db.reset();
  isInitialized = false;
  logger.info('✓ Database reset completed');
}

/**
 * Shutdown database gracefully
 */
export async function shutdownDatabase(): Promise<void> {
  if (isInitialized) {
    const db = getDatabaseService();
    db.clearAllCaches();
    isInitialized = false;
    logger.info('✓ Database shutdown completed');
  }
}

// ============================================
// Auto-initialization hooks
// ============================================

/**
 * Initialize on module import (for React apps)
 * This is called automatically if running in browser
 */
if (typeof window !== 'undefined') {
  // Store initialization promise on window so it can be awaited
  const initPromise = initializeDatabase().catch((error) => {
    logger.error('Failed to initialize database on module load:', { error });
  });

  (window as Window & { __databaseInitPromise?: Promise<void> }).__databaseInitPromise = initPromise;
}

export default {
  initializeDatabase,
  isDatabaseInitialized,
  getDatabase,
  resetDatabase,
  shutdownDatabase,
};
