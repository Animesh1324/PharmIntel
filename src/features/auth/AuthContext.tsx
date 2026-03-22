import React, { useState, useEffect } from 'react';
import type { User, AuthContextType } from './authService';
import { firebaseAuthService } from './authService';
import { AuthContext } from './AuthContextValue';
import { logger } from '../../utils/logger';

let passkeyServicePromise: Promise<typeof import('./passkeyLoginService')> | null = null;
const loadPasskeyService = async () => {
  if (!passkeyServicePromise) {
    passkeyServicePromise = import('./passkeyLoginService');
  }

  return passkeyServicePromise;
};

let userDataSyncServicePromise: Promise<typeof import('../ai-insights/firebaseUserDataService')> | null = null;
const loadUserDataSyncService = async () => {
  if (!userDataSyncServicePromise) {
    userDataSyncServicePromise = import('../ai-insights/firebaseUserDataService');
  }

  return userDataSyncServicePromise;
};

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Listen to Firebase auth state changes
  useEffect(() => {
    let disposed = false;
    const initTimeoutId = globalThis.setTimeout(() => {
      if (!disposed) {
        setLoading(false);
      }
    }, 4000);

    firebaseAuthService
      .finalizeGoogleRedirectSignIn()
      .catch((err) => {
        if (!disposed) {
          const redirectError = err instanceof Error ? err : new Error('Failed to finalize Google redirect sign-in');
          setError(redirectError);
        }
      });

    const unsubscribe = firebaseAuthService.onAuthStateChange((currentUser) => {
      if (disposed) {
        return;
      }

      if (currentUser) {
        setUser(currentUser);
        setLoading(false);
        return;
      }

      loadPasskeyService()
        .then(({ passkeyLoginService }) => passkeyLoginService.getActiveSessionUser())
        .then((sessionUser) => {
          if (sessionUser) {
            setUser({
              id: sessionUser.id,
              email: sessionUser.email,
              name: sessionUser.name,
              createdAt: new Date(sessionUser.createdAt),
            });
            return;
          }

          setUser(null);
        })
        .catch((err) => {
          logger.error('Failed to restore passkey session:', { err });
          setUser(null);
        })
        .finally(() => {
          if (!disposed) {
            setLoading(false);
          }
        });
    });

    return () => {
      disposed = true;
      globalThis.clearTimeout(initTimeoutId);
      unsubscribe();
    };
  }, []);

  // Sync user data only after authentication, so login screens stay light.
  useEffect(() => {
    if (user) {
      loadUserDataSyncService()
        .then(({ firebaseUserDataService }) => firebaseUserDataService.syncAllDataOnLogin())
        .catch((err) => {
          logger.error('Failed to sync data on login:', { err });
        });
    } else {
      loadUserDataSyncService()
        .then(({ firebaseUserDataService }) => firebaseUserDataService.unsubscribeAll())
        .catch(() => {
          // Ignore teardown race during startup.
        });
    }
  }, [user]);

  const login = async (email: string, password: string) => {
    setError(null);
    try {
      const userData = await firebaseAuthService.signin(email, password);
      setUser(userData);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Login failed');
      setError(error);
      throw error;
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    setError(null);
    try {
      const userData = await firebaseAuthService.signup(email, password, name);
      setUser(userData);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Signup failed');
      setError(error);
      throw error;
    }
  };

  const loginWithPasskey = async (passkeyUser: {
    id: string;
    email: string;
    name: string;
    createdAt: string;
  }) => {
    setError(null);
    try {
      const userData: User = {
        id: passkeyUser.id,
        email: passkeyUser.email,
        name: passkeyUser.name,
        createdAt: new Date(passkeyUser.createdAt),
      };
      setUser(userData);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Passkey login failed');
      setError(error);
      throw error;
    }
  };

  const loginWithGoogle = async () => {
    setError(null);
    try {
      const userData = await firebaseAuthService.signInWithGoogle();
      setUser(userData);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Google sign-in failed');
      setError(error);
      throw error;
    }
  };

  const logout = async () => {
    setLoading(true);
    setError(null);
    try {
      const { passkeyLoginService } = await loadPasskeyService();
      await passkeyLoginService.logoutSession();
      await firebaseAuthService.signout();
      setUser(null);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Logout failed');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const value: AuthContextType = {
    user,
    loading,
    error,
    login,
    loginWithPasskey,
    loginWithGoogle,
    signup,
    logout,
    isAuthenticated: !!user,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};
