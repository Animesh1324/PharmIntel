import React from 'react';
import { AuthProvider } from '../features/auth/AuthContext';
import { ThemeProvider } from '../features/theme/ThemeProvider';

/**
 * Root providers component that wraps the app with all necessary context providers
 * ✅ ThemeProvider wraps everything for global theme switching
 * ✅ AuthProvider handles authentication state
 */
export const Providers: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  return (
    <ThemeProvider>
      <AuthProvider>{children}</AuthProvider>
    </ThemeProvider>
  );
};

export default Providers;
