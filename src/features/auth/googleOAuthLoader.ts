const GOOGLE_IDENTITY_SCRIPT_SRC = 'https://accounts.google.com/gsi/client';
const GOOGLE_SCRIPT_ID = 'google-identity-services';

declare global {
  interface Window {
    google?: {
      accounts?: unknown;
    };
    __pharmaGoogleScriptPromise?: Promise<void>;
  }
}

function hasGoogleScriptLoaded(): boolean {
  return Boolean(window.google?.accounts);
}

function loadGoogleScript(): Promise<void> {
  if (hasGoogleScriptLoaded()) {
    return Promise.resolve();
  }

  if (window.__pharmaGoogleScriptPromise) {
    return window.__pharmaGoogleScriptPromise;
  }

  window.__pharmaGoogleScriptPromise = new Promise((resolve, reject) => {
    const existing = document.getElementById(GOOGLE_SCRIPT_ID) as HTMLScriptElement | null;
    if (existing) {
      existing.addEventListener('load', () => resolve(), { once: true });
      existing.addEventListener('error', () => reject(new Error('Failed to load Google OAuth script')), {
        once: true,
      });
      return;
    }

    const script = document.createElement('script');
    script.id = GOOGLE_SCRIPT_ID;
    script.src = GOOGLE_IDENTITY_SCRIPT_SRC;
    script.async = true;
    script.defer = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error('Failed to load Google OAuth script'));
    document.head.appendChild(script);
  });

  return window.__pharmaGoogleScriptPromise;
}

export function warmupGoogleOAuthScript(): Promise<void> {
  if (typeof window === 'undefined') {
    return Promise.resolve();
  }

  if ('requestIdleCallback' in window) {
    window.requestIdleCallback(() => {
      void loadGoogleScript();
    });
    return Promise.resolve();
  }

  globalThis.setTimeout(() => {
    void loadGoogleScript();
  }, 0);

  return Promise.resolve();
}

export async function ensureGoogleOAuthScriptLoaded(): Promise<void> {
  if (typeof window === 'undefined') {
    return;
  }

  await loadGoogleScript();
}
