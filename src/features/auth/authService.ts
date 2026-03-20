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
} from 'firebase/auth';
import {
  doc,
  setDoc,
  getDoc,
  updateDoc,
} from 'firebase/firestore';
import { auth, db } from '../../config/firebase';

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
  signup: (email: string, password: string, name: string) => Promise<void>;
  logout: () => Promise<void>;
  isAuthenticated: boolean;
}

class FirebaseAuthService {
  /**
   * Sign up with email and password
   */
  async signup(email: string, password: string, displayName: string): Promise<User> {
    try {
      // Enable persistence
      await setPersistence(auth, browserLocalPersistence);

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
      // Enable persistence
      await setPersistence(auth, browserLocalPersistence);

      // Sign in user
      const userCredential = await signInWithEmailAndPassword(auth, email, password);
      const { user: firebaseUser } = userCredential;

      // Update last login timestamp
      await updateDoc(doc(db, 'users', firebaseUser.uid), {
        lastLogin: new Date().getTime(),
      });

      // Get user profile
      const userProfile = await this.getUserProfile(firebaseUser.uid);
      if (!userProfile) {
        throw new Error('User profile not found');
      }

      return userProfile;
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
      console.error('Error fetching user profile:', error);
      return null;
    }
  }

  /**
   * Listen to auth state changes
   */
  onAuthStateChange(callback: (user: User | null) => void): () => void {
    return onAuthStateChanged(auth, async (firebaseUser) => {
      if (firebaseUser) {
        const userProfile = await this.getUserProfile(firebaseUser.uid);
        callback(userProfile);
      } else {
        callback(null);
      }
    });
  }

  /**
   * Error handling helper
   */
  private handleError(error: unknown): Error {
    const err = error as FirebaseLikeError;
    const code = err?.code || 'unknown-error';
    let message = 'An authentication error occurred';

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
      default:
        message = err?.message || message;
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
  // Mock login endpoint
  login: async (email: string, password: string): Promise<User> => {
    // Simulate API call delay
    await new Promise((resolve) => setTimeout(resolve, 500));

    const userRecord = mockUsers[email];
    if (!userRecord || userRecord.password !== password) {
      throw new Error('Invalid email or password');
    }

    // Store token in localStorage (in production, use HttpOnly cookies)
    const token = btoa(`${email}:${password}`);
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

    const token = btoa(`${email}:${password}`);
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
      const decoded = atob(token);
      const [email] = decoded.split(':');
      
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
