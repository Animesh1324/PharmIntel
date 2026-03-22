/**
 * Firebase Authentication Service
 * Handles user signup, login, logout, and profile management
 */

import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signOut,
  updateProfile,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  type UserCredential,
} from 'firebase/auth';
import { auth, getDb, googleAuthProvider } from '../../config/firebase';
import { logger } from '../../utils/logger';

interface StoredUserProfile {
  email?: string;
  name?: string;
  avatar?: string;
  createdAt?: number;
  preferences?: User['preferences'];
}

interface FirebaseLikeError {
  code?: string;
  message?: string;
}

interface ExtendedFirebaseError extends FirebaseLikeError {
  customData?: {
    _tokenResponse?: {
      error?: {
        message?: string;
      };
    };
  };
}

export interface User {
  id: string;
  email: string;
  name: string;
  avatar?: string;
  createdAt: Date;
  preferences?: {
    language?: string;
    theme?: 'light' | 'dark';
    notifications?: boolean;
  };
}

export interface AuthContextType {
  user: User | null;
  loading: boolean;
  error: Error | null;
  login: (email: string, password: string) => Promise<void>;
  loginWithPasskey: (user: {
    id: string;
    email: string;
    name: string;
    createdAt: string;
  }) => Promise<void>;
  loginWithGoogle: () => Promise<void>;
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

class FirebaseAuthService {
  private persistencePromise: Promise<void> | null = null;

  private async ensureAuthPersistence(): Promise<void> {
    if (!this.persistencePromise) {
      this.persistencePromise = setPersistence(auth, browserLocalPersistence);
    }

    await this.persistencePromise;
  }

  private async getFirestoreHelpers() {
    const firestore = await import('firebase/firestore');
    return {
      db: getDb(),
      doc: firestore.doc,
      getDoc: firestore.getDoc,
      setDoc: firestore.setDoc,
      updateDoc: firestore.updateDoc,
    };
  }

  /**
   * Sign up with email and password
   */
  async signup(email: string, password: string, displayName: string): Promise<User> {
    try {
      await this.ensureAuthPersistence();

      // Create user account
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const { user: firebaseUser } = userCredential;

      // Update profile
      await updateProfile(firebaseUser, { displayName });

      // Create user document in Firestore
      const userProfile: User = {
        id: firebaseUser.uid,
        email: firebaseUser.email || email,
        name: displayName,
        avatar: firebaseUser.photoURL || undefined,
        createdAt: new Date(),
        preferences: {
          language: 'en',
          theme: 'light',
          notifications: true,
        },
      };

      const { db, doc, setDoc } = await this.getFirestoreHelpers();
      await setDoc(doc(db, 'users', firebaseUser.uid), {
        ...userProfile,
        createdAt: new Date().getTime(),
      });

      return userProfile;
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Sign in with email and password
   */
  async signin(email: string, password: string): Promise<User> {
    try {
      await this.ensureAuthPersistence();

      // Sign in user
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const { user: firebaseUser } = userCredential;

      // Update last login timestamp with merge fallback if profile does not exist yet
      const { db, doc, setDoc } = await this.getFirestoreHelpers();
      await setDoc(
        doc(db, 'users', firebaseUser.uid),
        {
          email: firebaseUser.email || email,
          name: firebaseUser.displayName || 'User',
          avatar: firebaseUser.photoURL || null,
          lastLogin: new Date().getTime(),
        },
        { merge: true }
      );

      // Get user profile
      const userProfile = await this.getUserProfile(firebaseUser.uid);
      return userProfile || this.mapFirebaseUser(firebaseUser);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Sign in with Google
   */
  async signInWithGoogle(): Promise<User> {
    try {
      await this.ensureAuthPersistence();
      const { signInWithGooglePopupOrRedirect } = await import('./googleAuthAsync');
      const userCredential = await signInWithGooglePopupOrRedirect(auth, googleAuthProvider);

      return this.upsertUserProfile(userCredential);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Completes a pending Google redirect sign-in after app reload.
   */
  async finalizeGoogleRedirectSignIn(): Promise<User | null> {
    try {
      const { finalizeGoogleRedirect } = await import('./googleAuthAsync');
      const credential = await finalizeGoogleRedirect(auth);
      if (!credential) {
        return null;
      }

      return this.upsertUserProfile(credential);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Sign out current user
   */
  async signout(): Promise<void> {
    try {
      await signOut(auth);
    } catch (error) {
      throw this.handleError(error);
    }
  }

  /**
   * Get current user profile
   */
  async getCurrentUserProfile(): Promise<User | null> {
    if (!auth.currentUser) return null;
    return this.getUserProfile(auth.currentUser.uid);
  }

  /**
   * Get user profile by UID
   */
  async getUserProfile(uid: string): Promise<User | null> {
    try {
      const { db, doc, getDoc } = await this.getFirestoreHelpers();
      const docSnap = await getDoc(doc(db, 'users', uid));
      if (!docSnap.exists()) return null;

      const data = docSnap.data() as StoredUserProfile;
      return {
        id: uid,
        email: data['email'],
        name: data['name'],
        avatar: data['avatar'],
        createdAt: data['createdAt'] ? new Date(data['createdAt']) : new Date(),
        preferences: data['preferences'],
      } as User;
    } catch (error) {
      logger.error('Error fetching user profile:', { error });
      return null;
    }
  }

  /**
   * Listen to auth state changes
   */
  onAuthStateChange(callback: (user: User | null) => void): () => void {
    return onAuthStateChanged(auth, (firebaseUser) => {
      if (firebaseUser) {
        callback(this.mapFirebaseUser(firebaseUser));

        void this.getUserProfile(firebaseUser.uid)
          .then((userProfile) => {
            if (userProfile) {
              callback(userProfile);
            }
          })
          .catch((error) => {
            logger.error('Error fetching auth state profile:', { error });
          });
      } else {
        callback(null);
      }
    });
  }

  private mapFirebaseUser(firebaseUser: import('firebase/auth').User): User {
    return {
      id: firebaseUser.uid,
      email: firebaseUser.email || '',
      name: firebaseUser.displayName || firebaseUser.email || 'User',
      avatar: firebaseUser.photoURL || undefined,
      createdAt: new Date(),
      preferences: {
        language: 'en',
        theme: 'light',
        notifications: true,
      },
    };
  }

  private async upsertUserProfile(userCredential: UserCredential): Promise<User> {
    const { user: firebaseUser } = userCredential;
    const { db, doc, setDoc, updateDoc } = await this.getFirestoreHelpers();

    let userProfile = await this.getUserProfile(firebaseUser.uid);

    if (!userProfile) {
      userProfile = {
        id: firebaseUser.uid,
        email: firebaseUser.email || '',
        name: firebaseUser.displayName || 'User',
        avatar: firebaseUser.photoURL || undefined,
        createdAt: new Date(),
        preferences: {
          language: 'en',
          theme: 'light',
          notifications: true,
        },
      };

      await setDoc(doc(db, 'users', firebaseUser.uid), {
        ...userProfile,
        createdAt: new Date().getTime(),
        lastLogin: new Date().getTime(),
      });

      return userProfile;
    }

    await updateDoc(doc(db, 'users', firebaseUser.uid), {
      lastLogin: new Date().getTime(),
      email: firebaseUser.email || userProfile.email,
      name: firebaseUser.displayName || userProfile.name,
      avatar: firebaseUser.photoURL || userProfile.avatar || null,
    });

    return {
      ...userProfile,
      email: firebaseUser.email || userProfile.email,
      name: firebaseUser.displayName || userProfile.name,
      avatar: firebaseUser.photoURL || userProfile.avatar,
    };
  }

  /**
   * Error handling helper
   */
  private handleError(error: unknown): Error {
    const err = error as ExtendedFirebaseError;
    const code = err?.code || 'unknown-error';
    let message = 'An authentication error occurred';

    const rawTokenMessage = err?.customData?._tokenResponse?.error?.message || '';

    switch (code) {
      case 'auth/email-already-in-use':
        message = 'Email is already in use';
        break;
      case 'auth/invalid-email':
        message = 'Invalid email address';
        break;
      case 'auth/weak-password':
        message = 'Password is too weak (minimum 6 characters)';
        break;
      case 'auth/user-not-found':
        message = 'User not found';
        break;
      case 'auth/wrong-password':
        message = 'Incorrect password';
        break;
      case 'auth/too-many-requests':
        message = 'Too many login attempts. Please try again later.';
        break;
      case 'auth/network-request-failed':
        message = 'Network error while connecting to authentication. Check internet or Firebase emulator/project configuration.';
        break;
      case 'auth/popup-closed-by-user':
        message = 'Sign-in popup was closed. Please try again.';
        break;
      case 'auth/popup-blocked':
        message = 'Sign-in popup was blocked. Please allow popups and try again.';
        break;
      case 'auth/cancelled-popup-request':
        message = 'Sign-in was cancelled.';
        break;
      case 'auth/unauthorized-domain':
        message = 'This domain is not authorized for Firebase Auth. Add your current host to Firebase Authorized Domains.';
        break;
      case 'auth/invalid-client-id':
        message = 'Google Sign-In client is invalid. Verify your Firebase project OAuth configuration and Web app settings.';
        break;
      case 'auth/configuration-not-found':
        message = 'Google sign-in provider is not configured in Firebase. Enable Google in Authentication > Sign-in method.';
        break;
      case 'auth/operation-not-supported-in-this-environment':
        message = 'Popup sign-in is not supported in this environment. Redirect sign-in has been started instead.';
        break;
      default:
        if (rawTokenMessage === 'CONFIGURATION_NOT_FOUND') {
          message = 'Google sign-in provider is not configured in Firebase. Enable Google in Authentication > Sign-in method.';
        } else if (rawTokenMessage === 'INVALID_OAUTH_CLIENT_ID') {
          message = 'Invalid Google OAuth client id for this Firebase project. Recheck web app config and provider settings.';
        } else {
          message = err?.message || message;
        }
    }

    return new Error(message);
  }
}

export const firebaseAuthService = new FirebaseAuthService();

// Export mock API as fallback
export const mockUsers: Record<string, { password: string; user: User }> = {
  'user@example.com': {
    password: 'password123',
    user: {
      id: '1',
      email: 'user@example.com',
      name: 'John Doe',
      avatar: 'https://api.dicebear.com/7.x/avataaars/svg?seed=John',
      createdAt: new Date('2024-01-01'),
    },
  },
};

export const authAPI = {
  createMockToken: (email: string): string => {
    const raw = `${email}:${Date.now()}:${Math.random().toString(36).slice(2)}`;
    return btoa(raw);
  },

  decodeMockToken: (token: string): string | null => {
    try {
      const decoded = atob(token);
      const [email] = decoded.split(':');
      return email || null;
    } catch {
      return null;
    }
  },

  // Mock login endpoint
  login: async (email: string, password: string): Promise<User> => {
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const userRecord = mockUsers[email];
    if (!userRecord || userRecord.password !== password) {
      throw new Error('Invalid email or password');
    }

    // Store opaque token in localStorage (in production, use HttpOnly cookies)
    const token = authAPI.createMockToken(email);
    localStorage.setItem('pharmaintel-auth-token', token);

    return userRecord.user;
  },

  // Mock signup endpoint
  signup: async (email: string, password: string, name: string): Promise<User> => {
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    if (mockUsers[email]) {
      throw new Error('User already exists');
    }

    const newUser: User = {
      id: Math.random().toString(36).substr(2, 9),
      email,
      name,
      avatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${name}`,
      createdAt: new Date(),
    };

    mockUsers[email] = { password, user: newUser };

    const token = authAPI.createMockToken(email);
    localStorage.setItem('pharmaintel-auth-token', token);

    return newUser;
  },

  // Mock logout
  logout: async (): Promise<void> => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    localStorage.removeItem('pharmaintel-auth-token');
  },

  // Get current user
  getCurrentUser: async (): Promise<User | null> => {
    const token = localStorage.getItem('pharmaintel-auth-token');
    if (!token) return null;

    try {
      const email = authAPI.decodeMockToken(token);
      
      if (!email) return null;
      
      // Safely access the mockUsers object
      const userRecord = Object.prototype.hasOwnProperty.call(mockUsers, email)
        ? mockUsers[email as keyof typeof mockUsers]
        : undefined;
      
      return userRecord?.user || null;
    } catch {
      return null;
    }
  },
};
