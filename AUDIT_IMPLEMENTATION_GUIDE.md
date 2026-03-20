# Audit Implementation Priority & Action Items

## 🔴 CRITICAL - FIX TODAY (1 hour total)

### 1. Safari CSS Compatibility (5 minutes)

**Command to run**:

```bash
# These will be automated in the bulk fixes below
```

**Files to modify**:

- [ ] `src/design-system.css` - Add -webkit-backdrop-filter prefixes
- [ ] `src/features/medicine-search/MedicineSearchPage.module.css` - Add -webkit prefixes

**Change pattern**:

```diff
- backdrop-filter: blur(24px);
+ -webkit-backdrop-filter: blur(24px);
+ backdrop-filter: blur(24px);
```

---

### 2. Fix ARIA Validation (10 minutes)

**File**: `src/features/medicine-search/MedicineSearchPage.tsx` (line 270)

**Current**:

```tsx
<input aria-expanded="{expression}" aria-controls="medicine-search-suggestions" />
```

**Required change**:

```tsx
<input 
  aria-expanded={isExpanded} 
  aria-controls="medicine-search-suggestions" 
/>
```

Verify `isExpanded` boolean state exists

---

### 3. TypeScript Strict Config (5 minutes)

**File**: `tsconfig.json` needs content

**Action**: Replace entire file with:

```json
{
  "compilerOptions": {
    "forceConsistentCasingInFileNames": true,
    "strict": true,
    "skipLibCheck": true,
    "noImplicitAny": true,
    "esModuleInterop": true,
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "react-jsx",
    "lib": ["ES2022", "DOM", "DOM.Iterable"],
    "incremental": true
  },
  "files": [],
  "references": [
    { "path": "./tsconfig.app.json" },
    { "path": "./tsconfig.node.json" }
  ]
}
```

---

### 4. Create .env File (10 minutes)

**File**: Create new file at project root `.env`

**Content**:

```bash
# Firebase Configuration - Get these from Firebase Console
# https://console.firebase.google.com/project/[your-project]/settings/general
VITE_FIREBASE_API_KEY=YOUR_API_KEY_HERE
VITE_FIREBASE_AUTH_DOMAIN=your-project.firebaseapp.com
VITE_FIREBASE_PROJECT_ID=your-project-id
VITE_FIREBASE_STORAGE_BUCKET=your-project.appspot.com
VITE_FIREBASE_MESSAGING_SENDER_ID=YOUR_SENDER_ID
VITE_FIREBASE_APP_ID=1:YOUR_APP_ID:web:YOUR_WEB_CONFIG
```

**Steps**:

1. Go to Firebase Console
2. Copy settings from Project Settings → General tab
3. Paste into .env file

---

### 5. Add Environment Validation (15 minutes)

**Create**: `src/utils/validateEnvironment.ts`

```ts
type ImportMetaEnv = Record<string, string | boolean | undefined>;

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
Missing required environment variables:
${missing.join('\n')}

Please create a .env file in the project root with these values.
See .env.example for the template.
    `.trim();
    throw new Error(message);
  }

  console.log('✅ Environment validation passed');
}
```

**Update**: `src/main.tsx` - Add at very top:

```ts
import { validateEnvironment } from './utils/validateEnvironment';

validateEnvironment();  // Check before anything else

// ... rest of imports and ReactDOM.render()
```

---

### 6. Fix Inline Styles (15 minutes)

**File**: `src/features/utils/lazyImage.tsx` (line 80)

**Create**: `src/features/utils/lazyImage.module.css`

```css
.image {
  width: 100%;
  height: auto;
  display: block;
  background-color: #f0f0f0;
}

.loading {
  animation: shimmer 1.5s infinite;
}

@keyframes shimmer {
  0% { opacity: 0.6; }
  50% { opacity: 1; }
  100% { opacity: 0.6; }
}
```

**Update component**:

```tsx
import styles from './lazyImage.module.css';

// Replace inline style
<img 
  className={`${styles.image} ${isLoading ? styles.loading : ''}`}
  src={src}
  alt={alt}
/>
```

---

## 🟡 HIGH PRIORITY - THIS WEEK (3-4 hours total)

### 7. Enhance ErrorBoundary (20 minutes)

**File**: `src/shared/ErrorBoundary.tsx`

Replace entire file with enhanced version (see COMPREHENSIVE_APP_AUDIT.md #6)

Key additions:

- [ ] Store error message in state
- [ ] Add error logging
- [ ] Add reset button
- [ ] Better UI display
- [ ] Error details show in dev mode

---

### 8. Add Retry Logic to Search (25 minutes)

**File**: `src/features/medicine-search/useMedicineSearch.ts`

Add helper functions:

```ts
const MAX_RETRIES = 3;
const RETRY_DELAY = 1000;

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

async function fetchWithRetry<T>(
  url: string,
  options: RequestInit,
  retries = 0
): Promise<T> {
  try {
    const response = await fetch(url, options);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    return response.json();
  } catch (error) {
    if (retries < MAX_RETRIES && isRetryable(error)) {
      const delay = RETRY_DELAY * Math.pow(2, retries);
      await sleep(delay);
      return fetchWithRetry(url, options, retries + 1);
    }
    throw error;
  }
}

function isRetryable(error: unknown): boolean {
  if (error instanceof Error) {
    // Don't retry client errors (4xx)
    if (error.message.includes('404') || error.message.includes('400')) {
      return false;
    }
    // Retry server errors (5xx) and network errors
    return error.message.includes('5') || 
           error.message.includes('fetch') ||
           error.message.includes('timeout');
  }
  return false;
}
```

Use in the search logic:

```ts
const data = await fetchWithRetry(url, { signal: controller.signal });
```

---

### 9. Add Suspense Fallbacks (10 minutes)

**File**: `src/app/routes.tsx`

Wrap lazy routes:

```tsx
import { Suspense } from 'react';
import LoadingPlaceholder from '../shared/LoadingPlaceholder';

// Apply to all lazy route definitions
{
  path: '/medicines',
  element: (
    <Suspense fallback={<LoadingPlaceholder />}>
      <ProtectedLazyRoute component={MedicinesPage} />
    </Suspense>
  ),
}
```

---

### 10. Create .env.example (5 minutes)

**File**: Create `/.env.example`

```bash
# Firebase Configuration
# Get these values from https://console.firebase.google.com/project/[your-project]/settings/general

# Your Firebase Project's Web API Key
VITE_FIREBASE_API_KEY=AIzaSyXxxxxxxxxxxxxxxxxxxxxxxxxxxx

# Your Firebase Project's Auth Domain
VITE_FIREBASE_AUTH_DOMAIN=yourproject.firebaseapp.com

# Your Firebase Project ID
VITE_FIREBASE_PROJECT_ID=yourproject

# Your Firebase Storage Bucket
VITE_FIREBASE_STORAGE_BUCKET=yourproject.appspot.com

# Your Firebase Messaging Sender ID
VITE_FIREBASE_MESSAGING_SENDER_ID=123456789

# Your Firebase App ID
VITE_FIREBASE_APP_ID=1:123456789:web:abc123def456

# Optional: Use production Firebase (comment out to use emulator in dev)
# VITE_FIREBASE_USE_PRODUCTION=true
```

Add to .gitignore:

```
.env
.env.local
.env.*.local
```

---

### 11. Verify ProtectedRoute (15 minutes)

**File**: `src/shared/ProtectedRoute.tsx`

Ensure it looks like:

```tsx
import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../features/auth/useAuth';
import LoadingPlaceholder from './LoadingPlaceholder';

interface ProtectedRouteProps {
  component: React.ComponentType;
}

export const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ 
  component: Component 
}) => {
  const { isAuthenticated, loading } = useAuth();

  if (loading) {
    return <LoadingPlaceholder />;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  return <Component />;
};

export default ProtectedRoute;
```

---

### 12. Classify API Errors (30 minutes)

**File**: `src/features/analytics/analyticsIntegration.ts`

Add error classification:

```ts
type ErrorType = 'network' | 'client' | 'server' | 'timeout' | 'unknown';

function classifyError(error: unknown): ErrorType {
  if (error instanceof TypeError) {
    if (error.message.includes('fetch')) return 'network';
    if (error.message.includes('timeout')) return 'timeout';
  }
  
  if (error instanceof Error) {
    const msg = error.message;
    if (msg.includes('400') || msg.includes('404') || msg.includes('401')) {
      return 'client';
    }
    if (msg.includes('500') || msg.includes('502') || msg.includes('503')) {
      return 'server';
    }
  }
  
  return 'unknown';
}

export async function trackAPICall<T>(
  url: string,
  options: FetchOptions = {}
): Promise<{ data: T; cached: boolean; duration: number }> {
  const startTime = performance.now();
  
  try {
    // ... existing code ...
    const result = await cachedFetch<T>(url, options);
    const duration = performance.now() - startTime;
    
    analyticsService.trackAPICall(url, {
      success: true,
      duration,
      cached: false,
    });
    
    return { data: result, cached: false, duration };
  } catch (error) {
    const duration = performance.now() - startTime;
    const errorType = classifyError(error);
    
    trackErrorOccurrence(
      error instanceof Error ? error : new Error(String(error)),
      'api-call',
      { 
        url, 
        errorType,
        duration,
        retryable: errorType === 'server' || errorType === 'timeout',
      }
    );
    throw error;
  }
}
```

---

### 13. Clear Analytics on Logout (10 minutes)

**Files**:

1. Add to `src/features/analytics/analyticsService.ts`:

```ts
export class AnalyticsServiceClass {
  // ... existing code ...
  
  clearData(): void {
    this.events = [];
    this.sessionStartTime = Date.now();
    this.interactionCount = 0;
  }
}

export const analyticsService = new AnalyticsServiceClass();
```

1. Update `src/features/auth/AuthContext.tsx`:

```tsx
const logout = async () => {
  setLoading(true);
  setError(null);
  try {
    await firebaseAuthService.signout();
    analyticsService.clearData();  // Add this line
    firebaseUserDataService.unsubscribeAll();  // Existing
    setUser(null);
  } catch (err) {
    // ... error handling ...
  } finally {
    setLoading(false);
  }
};
```

---

## 🟠 MEDIUM PRIORITY - NEXT SPRINT (8-10 hours)

### 14. Standardize File Extensions (30 minutes)

Search and replace:

```bash
npm run lint -- --fix
```

Manual fixes needed for:

```ts
// Find all explicit .js imports and remove extension
import { func } from '../utils/file.js';  // Change to:
import { func } from '../utils/file';
```

---

### 15. Add Sentry Error Tracking (45 minutes)

```bash
npm install @sentry/react @sentry/tracing
```

Create `src/utils/sentry.ts`:

```ts
import * as Sentry from '@sentry/react';

export function initSentry(): void {
  if (import.meta.env.PROD) {
    Sentry.init({
      dsn: import.meta.env.VITE_SENTRY_DSN || '',
      environment: import.meta.env.MODE,
      tracesSampleRate: 0.1,
      integrations: [
        new Sentry.Replay({
          maskAllText: true,
          blockAllMedia: true,
        }),
      ],
      replaysSessionSampleRate: 0.1,
      replaysOnErrorSampleRate: 1.0,
    });
  }
}

export function captureException(error: Error): void {
  if (import.meta.env.PROD) {
    Sentry.captureException(error);
  } else {
    console.error('Sentry (dev):', error);
  }
}
```

Update `src/main.tsx`:

```ts
import { initSentry } from './utils/sentry';

initSentry();
```

---

### 16. Add Request Timeouts (15 minutes)

Update `src/features/utils/cachedFetch.ts`:

```ts
const DEFAULT_TIMEOUT = 10000;  // 10 seconds

export async function cachedFetch<T>(
  url: string,
  options: FetchOptions = {}
): Promise<T> {
  const controller = new AbortController();
  const timeout = setTimeout(
    () => controller.abort(),
    options.timeout ?? DEFAULT_TIMEOUT
  );

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`);
    }
    
    return response.json();
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') {
      throw new Error('Request timeout');
    }
    throw error;
  } finally {
    clearTimeout(timeout);
  }
}
```

---

## 🔵 LOW PRIORITY - POLISH (Later)

### 17. Add Offline Detection Hook

### 18. Image Fallback for Broken URLs  

### 19. Request Deduplication

### 20. Rate Limiting

---

## ✅ Verification Checklist

After implementing fixes, run:

```bash
# Check for TypeScript errors
npm run build

# Run tests
npm run test:run

# Check ESLint issues
npm run lint

# Check for warnings
npm run build -- --stats
```

Expected results:

- ✅ 0 TypeScript errors
- ✅ 0 failing tests
- ✅ 0 ESLint errors (warnings acceptable)
- ✅ Bundle < 500KB gzipped

---

## 📝 Implementation Notes

**Total Time**: ~12-15 hours

- Critical: 1 hour
- High: 3-4 hours
- Medium: 5 hours
- Low: Non-blocking

**Recommended Schedule**:

- Day 1: Fix all critical issues
- Day 2-3: Implement high priority items
- Week 2: Medium priority items
- Week 3+: Low priority polish

---

Start with Critical section. Let me know when ready to proceed with implementation!
