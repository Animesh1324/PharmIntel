/**
 * Database Layer Initialization
 * Setup and bootstrap the database layer on app startup
 */

import { initializeDatabaseService, getDatabaseService } from './service';
import { runAllMigrations } from './migration';

let isInitialized = false;

/**
 * Initialize database layer with configuration
 */
export async function initializeDatabase(): Promise<void> {
  if (isInitialized) {
    console.warn('Database layer already initialized');
    return;
  }

  try {
    console.log('Starting database layer initialization...');

    // Step 1: Run migrations
    console.log('Step 1: Running database migrations...');
    const migrationResults = await runAllMigrations();
    const failedMigrations = migrationResults.filter((m) => m.status === 'failed');

    if (failedMigrations.length > 0) {
      console.warn(`${failedMigrations.length} migrations failed:`);
      failedMigrations.forEach((m) => {
        console.warn(`  - ${m.name}: ${m.error}`);
      });
    } else {
      console.log(`✓ All ${migrationResults.length} migrations completed successfully`);
    }

    // Step 2: Initialize database service
    console.log('Step 2: Initializing database service...');
    const dbService = await initializeDatabaseService();
    console.log('✓ Database service initialized');

    // Step 3: Verify database health
    console.log('Step 3: Verifying database health...');
    const healthCheck = await dbService.healthCheck();

    if (healthCheck.status === 'healthy') {
      console.log('✓ Database health check passed');
    } else {
      console.warn(`⚠ Database health status: ${healthCheck.status} - ${healthCheck.message}`);
    }

    // Step 4: Log database stats
    const stats = dbService.getStats();
    console.log('Database statistics:', stats);

    isInitialized = true;
    console.log('✓ Database layer initialization completed successfully');
  } catch (error) {
    console.error('Database initialization failed:', error);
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
  console.log('✓ Database reset completed');
}

/**
 * Shutdown database gracefully
 */
export async function shutdownDatabase(): Promise<void> {
  if (isInitialized) {
    const db = getDatabaseService();
    db.clearAllCaches();
    isInitialized = false;
    console.log('✓ Database shutdown completed');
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
    console.error('Failed to initialize database on module load:', error);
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
