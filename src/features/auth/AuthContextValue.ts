import { createContext } from 'react';
import type { AuthContextType } from './authService';

export const AuthContext = createContext<AuthContextType | undefined>(undefined);
