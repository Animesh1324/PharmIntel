import {
  browserPopupRedirectResolver,
  getRedirectResult,
  signInWithPopup,
  signInWithRedirect,
  type Auth,
  type UserCredential,
} from 'firebase/auth';
import { ensureGoogleOAuthScriptLoaded } from './googleOAuthLoader';

interface FirebaseLikeError {
  code?: string;
}

function shouldFallbackToRedirect(error: FirebaseLikeError): boolean {
  return error.code === 'auth/popup-blocked' || error.code === 'auth/operation-not-supported-in-this-environment';
}

export async function signInWithGooglePopupOrRedirect(
  auth: Auth,
  googleProvider: Parameters<typeof signInWithPopup>[1]
): Promise<UserCredential> {
  await ensureGoogleOAuthScriptLoaded();

  try {
    return await signInWithPopup(auth, googleProvider, browserPopupRedirectResolver);
  } catch (error) {
    if (shouldFallbackToRedirect(error as FirebaseLikeError)) {
      await signInWithRedirect(auth, googleProvider);
      throw new Error('Redirect sign-in started. Complete sign-in in the opened tab.', {
        cause: error,
      });
    }

    throw new Error('Google popup sign-in failed', { cause: error });
  }
}

export async function finalizeGoogleRedirect(auth: Auth): Promise<UserCredential | null> {
  await ensureGoogleOAuthScriptLoaded();
  return getRedirectResult(auth, browserPopupRedirectResolver);
}
