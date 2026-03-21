import React, { useState, useEffect } from 'react';
import type { User, AuthContextType } from './authService';
import { firebaseAuthService } from './authService';
import { AuthContext } from './AuthContextValue';
import { firebaseUserDataService } from '../ai-insights/firebaseUserDataService';
import { passkeyLoginService } from './passkeyLoginService';
import { logger } from '../../utils/logger';

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);

  // Listen to Firebase auth state changes
  useEffect(() => {
    let disposed = false;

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

      passkeyLoginService
        .getActiveSessionUser()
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
      unsubscribe();
    };
  }, []);

  // Sync user data to Firebase when user changes
  useEffect(() => {
    if (user) {
      // User logged in - sync all local data to Firebase
      firebaseUserDataService.syncAllDataOnLogin().catch((err) => {
        logger.error('Failed to sync data on login:', { err });
      });
    } else {
      // User logged out - unsubscribe from listeners
      firebaseUserDataService.unsubscribeAll();
    }
  }, [user]);

  const login = async (email: string, password: string) => {
    setLoading(true);
    setError(null);
    try {
      const userData = await firebaseAuthService.signin(email, password);
      setUser(userData);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Login failed');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const signup = async (email: string, password: string, name: string) => {
    setLoading(true);
    setError(null);
    try {
      const userData = await firebaseAuthService.signup(email, password, name);
      setUser(userData);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Signup failed');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const loginWithPasskey = async (passkeyUser: {
    id: string;
    email: string;
    name: string;
    createdAt: string;
  }) => {
    setLoading(true);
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
    } finally {
      setLoading(false);
    }
  };

  const loginWithGoogle = async () => {
    setLoading(true);
    setError(null);
    try {
      const userData = await firebaseAuthService.signInWithGoogle();
      setUser(userData);
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Google sign-in failed');
      setError(error);
      throw error;
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setLoading(true);
    setError(null);
    try {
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
