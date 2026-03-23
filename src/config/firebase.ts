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

type FirebaseSingletonCache = {
  app?: FirebaseApp;
  auth?: Auth;
  db?: Firestore;
  googleProvider?: GoogleAuthProvider;
  authEmulatorConnected?: boolean;
  firestoreEmulatorConnected?: boolean;
};

const FIREBASE_SINGLETON_KEY = '__pharmaintelFirebaseSingleton__';

const getSingletonCache = (): FirebaseSingletonCache => {
  const globalScope = globalThis as typeof globalThis & { [FIREBASE_SINGLETON_KEY]?: FirebaseSingletonCache };

  if (!globalScope[FIREBASE_SINGLETON_KEY]) {
    globalScope[FIREBASE_SINGLETON_KEY] = {};
  }

  return globalScope[FIREBASE_SINGLETON_KEY] as FirebaseSingletonCache;
};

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

if (missingVars.length > 0 || !authDomainLooksValid) {
  const errorMessage = `
🔥 Firebase Configuration Error 🔥

Missing or invalid Firebase environment variables:
${missingVars.map(({ key }) => `  - ${key}`).join('\n')}

${authDomainLooksValid ? '' : `Invalid auth domain: ${firebaseAuthDomain}`}

Check your environment configuration and restart the server.
`;
  // Keep app booting even when Firebase credentials are missing.
  // Individual auth operations will fail with actionable errors instead of blank-screening the app.
  logger.warn(errorMessage);
}

if (import.meta.env.DEV && typeof window !== 'undefined') {
  const host = window.location.hostname;
  if (host === 'localhost' || host === '127.0.0.1') {
    logger.info(
      'Firebase auth running on localhost. If login fails, add this origin in Firebase Console > Authentication > Settings > Authorized domains.'
    );
  }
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

const singleton = getSingletonCache();

const app: FirebaseApp =
  singleton.app ??
  (getApps().length > 0 ? getApp() : initializeApp(firebaseConfig));
singleton.app = app;
if (import.meta.env.DEV) {
  logger.debug('Firebase initialized', { projectId: firebaseProjectId });
}

setLogLevel(import.meta.env.DEV ? 'debug' : 'error');

// Initialize Firebase Authentication
export const auth: Auth = singleton.auth ?? getAuth(app);
singleton.auth = auth;

// Reuse a single Google provider instance with explicit scopes.
export const googleAuthProvider =
  singleton.googleProvider ??
  (() => {
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({
      prompt: 'select_account',
    });
    provider.addScope('email');
    provider.addScope('profile');
    singleton.googleProvider = provider;
    return provider;
  })();

function connectEmulatorsIfEnabled(): void {
  if (import.meta.env.DEV && import.meta.env['VITE_FIREBASE_USE_EMULATORS'] === 'true') {
    try {
      if (!singleton.authEmulatorConnected) {
        connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
        singleton.authEmulatorConnected = true;
      }

      logger.info('Connected auth emulator');
    } catch {
      // Emulator already connected - silently ignore
    }
  }
}

connectEmulatorsIfEnabled();

export function getDb(): Firestore {
  if (!singleton.db) {
    singleton.db = initializeFirestore(app, {
      ignoreUndefinedProperties: true,
    });

    if (import.meta.env.DEV && import.meta.env['VITE_FIREBASE_USE_EMULATORS'] === 'true') {
      try {
        if (!singleton.firestoreEmulatorConnected) {
          connectFirestoreEmulator(singleton.db, 'localhost', 8080);
          singleton.firestoreEmulatorConnected = true;
        }
      } catch {
        // Emulator already connected - silently ignore
      }
    }
  }

  return singleton.db;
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
