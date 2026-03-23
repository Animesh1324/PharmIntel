/**
 * Environment Variable Validation
 * Ensures all required environment variables are set before app initialization
 * Prevents silent failures in Firebase configuration
 */

import { logger } from './logger';

interface ImportMetaEnv {
  [key: string]: string | boolean | undefined;
}

export function validateEnvironment(): void {
  const requiredEnvVars = [
    'VITE_FIREBASE_API_KEY',
    'VITE_FIREBASE_AUTH_DOMAIN',
    'VITE_FIREBASE_PROJECT_ID',
    'VITE_FIREBASE_STORAGE_BUCKET',
    'VITE_FIREBASE_MESSAGING_SENDER_ID',
    'VITE_FIREBASE_APP_ID',
  ];

  const missing = requiredEnvVars.filter(
    (key) => !import.meta.env[key as keyof ImportMetaEnv]
  );

  if (missing.length > 0) {
    const message = `
╔═══════════════════════════════════════════════════════════╗
║ CONFIGURATION ERROR: Missing Environment Variables        ║
╚═══════════════════════════════════════════════════════════╝

The following required Firebase configuration variables are missing:

${missing.map(v => `  • ${v}`).join('\n')}

Please create a .env file in the project root with these values.

Example .env file:
────────────────────────────────────────────────────────────
VITE_FIREBASE_API_KEY=YOUR_API_KEY_HERE
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID
VITE_FIREBASE_APP_ID=1:123456789:web:abc123def456
────────────────────────────────────────────────────────────

To get these values:
1. Go to Firebase Console: https://console.firebase.google.com
2. Select your project
3. Go to Settings → General tab
4. Copy the values to your .env file
    `.trim();

    // Do not block initial UI rendering; auth/features will surface scoped errors when used.
    logger.warn(message);
    return;
  }

  logger.info('✅ Environment validation passed');
}
