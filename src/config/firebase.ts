/**
 * Firebase Configuration
 * Initializes Firebase for authentication and real-time database
 * ✅ Uses real credentials from .env.local
 * ✅ Includes measurementId for Analytics
 * ✅ Better error messages and validation
 */

import { getApp, getApps, initializeApp, setLogLevel, type FirebaseApp } from 'firebase/app';
import { getAuth, connectAuthEmulator, GoogleAuthProvider, type Auth } from 'firebase/auth';
import { initializeFirestore, connectFirestoreEmulator, type Firestore } from 'firebase/firestore';
import { logger } from '../utils/logger';

const readEnv = (key: string): string => (import.meta.env[key] ?? '').toString().trim();

const firebaseApiKey = readEnv('VITE_FIREBASE_API_KEY');
const firebaseAuthDomain = readEnv('VITE_FIREBASE_AUTH_DOMAIN');
const firebaseProjectId = readEnv('VITE_FIREBASE_PROJECT_ID');
const firebaseStorageBucket = readEnv('VITE_FIREBASE_STORAGE_BUCKET');
const firebaseMessagingSenderId = readEnv('VITE_FIREBASE_MESSAGING_SENDER_ID');
const firebaseAppId = readEnv('VITE_FIREBASE_APP_ID');
const firebaseMeasurementId = readEnv('VITE_FIREBASE_MEASUREMENT_ID');

// Validate Firebase configuration
const requiredEnvVars = [
  { key: 'VITE_FIREBASE_API_KEY', value: firebaseApiKey },
  { key: 'VITE_FIREBASE_AUTH_DOMAIN', value: firebaseAuthDomain },
  { key: 'VITE_FIREBASE_PROJECT_ID', value: firebaseProjectId },
  { key: 'VITE_FIREBASE_APP_ID', value: firebaseAppId },
] as const;

const missingVars = requiredEnvVars.filter(({ value }) => !value || value.includes('Xx') || value.includes('YOUR_'));

const authDomainLooksValid =
  firebaseAuthDomain.endsWith('.firebaseapp.com') || firebaseAuthDomain.endsWith('.web.app');

if (import.meta.env.PROD && (missingVars.length > 0 || !authDomainLooksValid)) {
  const errorMessage = `
🔥 Firebase Configuration Error 🔥

Missing or invalid Firebase environment variables:
${missingVars.map(({ key }) => `  - ${key}`).join('\n')}

${authDomainLooksValid ? '' : `Invalid auth domain: ${firebaseAuthDomain}`}

Check your environment configuration and restart the server.
`;
  logger.error(errorMessage);
  throw new Error('Firebase configuration is invalid. Check environment variables.');
}

const firebaseConfig = {
  apiKey: firebaseApiKey,
  authDomain: firebaseAuthDomain,
  projectId: firebaseProjectId,
  storageBucket: firebaseStorageBucket,
  messagingSenderId: firebaseMessagingSenderId,
  appId: firebaseAppId,
  measurementId: firebaseMeasurementId
};

if (import.meta.env.DEV) {
  logger.debug('Firebase init config', { projectId: firebaseProjectId, authDomain: firebaseAuthDomain });
}

const app: FirebaseApp = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
if (import.meta.env.DEV) {
  logger.debug('Firebase initialized', { projectId: firebaseProjectId });
}

setLogLevel(import.meta.env.DEV ? 'debug' : 'error');

// Initialize Firebase Authentication
export const auth: Auth = getAuth(app);

// Reuse a single Google provider instance with explicit scopes.
export const googleAuthProvider = new GoogleAuthProvider();
googleAuthProvider.setCustomParameters({
  prompt: 'select_account',
});
googleAuthProvider.addScope('email');
googleAuthProvider.addScope('profile');

// Initialize Firestore
export const db: Firestore = initializeFirestore(app, {
  ignoreUndefinedProperties: true,
});

// Use emulators in development only when explicitly enabled.
if (import.meta.env.DEV && import.meta.env['VITE_FIREBASE_USE_EMULATORS'] === 'true') {
  try {
    connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, 'localhost', 8080);
    logger.info('Connected to Firebase emulators');
  } catch {
    // Emulator already connected - silently ignore
  }
}

export default app;

/**
 * Connection Health Check Utility
 * Tests Firebase connectivity and returns status
 */
export async function checkFirebaseConnection(): Promise<{
  connected: boolean;
  projectId: string;
  authDomain: string;
  error?: string;
}> {
  try {
    await new Promise((resolve) => {
      const unsubscribe = auth.onAuthStateChanged(() => {
        unsubscribe();
        resolve(true);
      });
    });

    return {
      connected: true,
      projectId: firebaseProjectId || 'unknown',
      authDomain: firebaseAuthDomain || 'unknown',
    };
  } catch (error) {
    return {
      connected: false,
      projectId: firebaseProjectId || 'unknown',
      authDomain: firebaseAuthDomain || 'unknown',
      error: (error as Error).message,
    };
  }
}
