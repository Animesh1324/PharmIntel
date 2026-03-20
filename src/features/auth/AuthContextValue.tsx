import { createContext } from 'react';
import type { AuthContextType } from './authService';

/**
 * Auth Context - Shared context for authentication state
 * Used by AuthProvider to provide auth state to the entire app
 * Accessed via useAuth() hook
 */
export const AuthContext = createContext<AuthContextType | undefined>(undefined);
