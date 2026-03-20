import React from 'react';
import { AuthProvider } from '../features/auth/AuthContext';

/**
 * Root providers component that wraps the app with all necessary context providers
 * This should be used in the main.tsx to provide global state management
 */
export const Providers: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return <AuthProvider>{children}</AuthProvider>;
};

export default Providers;
