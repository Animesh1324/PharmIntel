/**
 * Firebase Configuration
 * Initializes Firebase for authentication and real-time database
 */

import { initializeApp, setLogLevel } from 'firebase/app';
import { getAuth, connectAuthEmulator } from 'firebase/auth';
import { initializeFirestore, getFirestore, connectFirestoreEmulator } from 'firebase/firestore';


const firebaseApiKey = import.meta.env['VITE_FIREBASE_API_KEY'];
const firebaseAuthDomain = import.meta.env['VITE_FIREBASE_AUTH_DOMAIN'];
const firebaseProjectId = import.meta.env['VITE_FIREBASE_PROJECT_ID'];
const firebaseStorageBucket = import.meta.env['VITE_FIREBASE_STORAGE_BUCKET'];
const firebaseMessagingSenderId = import.meta.env['VITE_FIREBASE_MESSAGING_SENDER_ID'];
const firebaseAppId = import.meta.env['VITE_FIREBASE_APP_ID'];

if (import.meta.env.PROD) {
  const missingFirebaseVars = [
    ['VITE_FIREBASE_API_KEY', firebaseApiKey],
    ['VITE_FIREBASE_AUTH_DOMAIN', firebaseAuthDomain],
    ['VITE_FIREBASE_PROJECT_ID', firebaseProjectId],
    ['VITE_FIREBASE_STORAGE_BUCKET', firebaseStorageBucket],
    ['VITE_FIREBASE_MESSAGING_SENDER_ID', firebaseMessagingSenderId],
    ['VITE_FIREBASE_APP_ID', firebaseAppId],
  ].filter(([, value]) => !value);

  if (missingFirebaseVars.length > 0) {
    throw new Error(
      `Missing required Firebase environment variables: ${missingFirebaseVars
        .map(([name]) => name)
        .join(', ')}`
    );
  }
}

const firebaseConfig = {
  apiKey: import.meta.env['VITE_FIREBASE_API_KEY'],
  authDomain: import.meta.env['VITE_FIREBASE_AUTH_DOMAIN'],
  projectId: import.meta.env['VITE_FIREBASE_PROJECT_ID'],
  storageBucket: import.meta.env['VITE_FIREBASE_STORAGE_BUCKET'],
  messagingSenderId: import.meta.env['VITE_FIREBASE_MESSAGING_SENDER_ID'],
  appId: import.meta.env['VITE_FIREBASE_APP_ID'],
  measurementId: import.meta.env['VITE_FIREBASE_MEASUREMENT_ID']
};

console.log("Firebase Init Config:", firebaseConfig);

// Initialize Firebase
const app = initializeApp(firebaseConfig);


setLogLevel('debug');

// Initialize Firebase Authentication
export const auth = getAuth(app);

// Initialize Firestore
export const db = initializeFirestore(app, {
  ignoreUndefinedProperties: true,
});

// Use emulators in development only when explicitly enabled.
// This avoids auth/network-request-failed if local emulators are not running.
if (import.meta.env.DEV && import.meta.env['VITE_FIREBASE_USE_EMULATORS'] === 'true') {
  try {
    connectAuthEmulator(auth, 'http://localhost:9099', { disableWarnings: true });
    connectFirestoreEmulator(db, 'localhost', 8080);
  } catch {
    // Emulator already connected - silently ignore
  }
}

export default app;
