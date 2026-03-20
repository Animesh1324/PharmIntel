/**
 * Environment Variable Validation
 * Validates required environment variables at startup
 */

import { logger } from './logger';

interface EnvironmentConfig {
  firebase: {
    apiKey: string;
    authDomain: string;
    projectId: string;
    storageBucket: string;
    messagingSenderId: string;
    appId: string;
    measurementId: string;
  };
  api: {
    url: string;
  };
  openai?: {
    apiKey: string;
  };
  fda?: {
    apiKey: string;
  };
  sentry?: {
    dsn: string;
  };
}

const requiredVars = [
  'VITE_FIREBASE_API_KEY',
  'VITE_FIREBASE_AUTH_DOMAIN',
  'VITE_FIREBASE_PROJECT_ID',
  'VITE_FIREBASE_STORAGE_BUCKET',
  'VITE_FIREBASE_MESSAGING_SENDER_ID',
  'VITE_FIREBASE_APP_ID',
  'VITE_API_URL',
];

const optionalVars = [
  'VITE_OPENAI_API_KEY',
  'VITE_FDA_API_KEY',
  'VITE_SENTRY_DSN',
  'VITE_FIREBASE_MEASUREMENT_ID',
];

function getEnv(key: string): string {
  return String(import.meta.env[key] ?? '');
}

/**
 * Validate environment variables
 */
export function validateEnvironment(): EnvironmentConfig {
  const missing: string[] = [];
  const warnings: string[] = [];

  const firebaseApiKey = getEnv('VITE_FIREBASE_API_KEY');
  const firebaseAuthDomain = getEnv('VITE_FIREBASE_AUTH_DOMAIN');
  const firebaseProjectId = getEnv('VITE_FIREBASE_PROJECT_ID');
  const firebaseStorageBucket = getEnv('VITE_FIREBASE_STORAGE_BUCKET');
  const firebaseMessagingSenderId = getEnv('VITE_FIREBASE_MESSAGING_SENDER_ID');
  const firebaseAppId = getEnv('VITE_FIREBASE_APP_ID');
  const firebaseMeasurementId = getEnv('VITE_FIREBASE_MEASUREMENT_ID');
  const apiUrl = getEnv('VITE_API_URL');
  const openaiApiKey = getEnv('VITE_OPENAI_API_KEY');
  const fdaApiKey = getEnv('VITE_FDA_API_KEY');
  const sentryDsn = getEnv('VITE_SENTRY_DSN');

  // Check required variables
  requiredVars.forEach((varName) => {
    if (!import.meta.env[varName]) {
      missing.push(varName);
    }
  });

  // Check optional but recommended variables
  optionalVars.forEach((varName) => {
    if (!import.meta.env[varName]) {
      warnings.push(varName);
    }
  });

  // Throw error if required vars are missing
  if (missing.length > 0) {
    const errorMsg = `
╔════════════════════════════════════════════════════════════════╗
║  ⚠️  ENVIRONMENT CONFIGURATION ERROR                           ║
╠════════════════════════════════════════════════════════════════╣
║                                                                ║
║  Missing required environment variables:                       ║
║  ${missing.map(v => `  - ${v}`).join('\n║  ')}
║                                                                ║
║  Please create a .env file in the project root with these      ║
║  variables. See .env.example for a template.                   ║
║                                                                ║
╚════════════════════════════════════════════════════════════════╝
    `.trim();
    
    throw new Error(errorMsg);
  }

  // Warn about optional vars (only in development)
  if (warnings.length > 0 && import.meta.env.DEV) {
    logger.warn('⚠️  Optional environment variables not set:');
    warnings.forEach((varName) => {
      logger.warn(`   - ${varName}`);
    });
  }

  // Validate API key formats (security check)
  validateApiKeyFormats();

  // Return validated config
  return {
    firebase: {
      apiKey: firebaseApiKey,
      authDomain: firebaseAuthDomain,
      projectId: firebaseProjectId,
      storageBucket: firebaseStorageBucket,
      messagingSenderId: firebaseMessagingSenderId,
      appId: firebaseAppId,
      measurementId: firebaseMeasurementId,
    },
    api: {
      url: apiUrl,
    },
    openai: openaiApiKey
      ? { apiKey: openaiApiKey }
      : undefined,
    fda: fdaApiKey
      ? { apiKey: fdaApiKey }
      : undefined,
    sentry: sentryDsn
      ? { dsn: sentryDsn }
      : undefined,
  };
}

/**
 * Validate API key formats to catch common mistakes
 */
function validateApiKeyFormats(): void {
  // Check OpenAI key format
  const openaiKey = getEnv('VITE_OPENAI_API_KEY');
  if (openaiKey && !openaiKey.startsWith('sk-')) {
    logger.error('⚠️  VITE_OPENAI_API_KEY should start with "sk-"');
  }

  // Check Firebase API key format (should be a long alphanumeric string)
  const firebaseKey = getEnv('VITE_FIREBASE_API_KEY');
  if (firebaseKey && firebaseKey.length < 30) {
    logger.error('⚠️  VITE_FIREBASE_API_KEY seems too short, verify it\'s correct');
  }

  // Warn if using placeholder values
  if (firebaseKey?.includes('your-') || firebaseKey?.includes('placeholder')) {
    throw new Error('❌  Still using placeholder Firebase API key. Please add your real API key to .env');
  }

  if (openaiKey?.includes('your-') || openaiKey?.includes('placeholder')) {
    logger.warn('⚠️  Still using placeholder OpenAI API key. OCR and AI analysis will not work.');
  }
}

/**
 * Check if running in production
 */
export function isProduction(): boolean {
  return import.meta.env.PROD;
}

/**
 * Check if running in development
 */
export function isDevelopment(): boolean {
  return import.meta.env.DEV;
}

/**
 * Get environment name
 */
export function getEnvironment(): 'development' | 'production' | 'test' {
  if (import.meta.env.PROD) return 'production';
  if (import.meta.env.DEV) return 'development';
  return 'test';
}

// Validate on module load
try {
  validateEnvironment();
  logger.info('✅ Environment variables validated successfully');
} catch (error) {
  if (error instanceof Error) {
    logger.error(error.message);
  }
  // Don't throw in production - graceful degradation
  if (!import.meta.env.PROD) {
    throw error;
  }
}
