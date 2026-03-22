/**
 * ThemeProvider Component
 * ✅ Manages light/dark theme switching
 * ✅ Persists theme preference in localStorage
 * ✅ Provides theme context to all components
 * ✅ Injects UI Kit theme tokens into React context
 */

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { pharmaUIKitThemes } from '../../ui-kit/theme';
import { ThemeContext, type ThemeContextValue, type ThemeMode, type ResolvedTheme } from './themeContext';
import { logger } from '../../utils/logger';
import {
  RESOLVED_THEME_ATTRIBUTE,
  THEME_ATTRIBUTE,
  THEME_STORAGE_KEY,
  UI_THEME_ATTRIBUTE,
  getCssColorScheme,
  getMetaThemeColor,
} from './themeTokens';

/**
 * Gets system theme preference
 */
function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getDocumentTheme(): ResolvedTheme | null {
  if (typeof document === 'undefined') return null;

  const fromResolved = document.documentElement.getAttribute(RESOLVED_THEME_ATTRIBUTE);
  if (fromResolved === 'light' || fromResolved === 'dark') {
    return fromResolved;
  }

  const fromTheme = document.documentElement.getAttribute(THEME_ATTRIBUTE);
  if (fromTheme === 'light' || fromTheme === 'dark') {
    return fromTheme;
  }

  return null;
}

/**
 * Gets stored theme preference or defaults to system
 */
function getStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'light';

  const fromDocument = getDocumentTheme();
  if (fromDocument) {
    return fromDocument;
  }

  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark') {
      return stored;
    }
  } catch (error) {
    logger.warn('Failed to read theme from localStorage:', { error });
  }
  return getSystemTheme();
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(getStoredTheme);
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(getStoredTheme);

  // Apply theme to DOM
  const applyTheme = useCallback((resolved: ResolvedTheme) => {
    const root = document.documentElement;
    root.setAttribute(THEME_ATTRIBUTE, resolved);
    root.setAttribute(UI_THEME_ATTRIBUTE, resolved);
    root.setAttribute(RESOLVED_THEME_ATTRIBUTE, resolved);
    root.style.colorScheme = getCssColorScheme(resolved);
    document.body.style.colorScheme = getCssColorScheme(resolved);
    
    // Also update color-scheme meta tag for browser UI
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute('content', getMetaThemeColor(resolved));
    }
  }, []);

  // Update theme
  const setTheme = useCallback((newTheme: ThemeMode) => {
    setThemeState(newTheme);
    setResolvedTheme(newTheme);
    applyTheme(newTheme);
    
    // Persist to localStorage
    try {
      localStorage.setItem(THEME_STORAGE_KEY, newTheme);
    } catch (error) {
      logger.warn('Failed to save theme to localStorage:', { error });
    }
  }, [applyTheme]);

  // Toggle between light and dark (skips system)
  const toggleTheme = useCallback(() => {
    setTheme(resolvedTheme === 'dark' ? 'light' : 'dark');
  }, [resolvedTheme, setTheme]);

  // Apply initial theme
  useEffect(() => {
    applyTheme(resolvedTheme);
  }, [applyTheme, resolvedTheme]);

  const value: ThemeContextValue = useMemo(
    () => ({
      theme,
      resolvedTheme,
      setTheme,
      toggleTheme,
      uiKitTheme: pharmaUIKitThemes[resolvedTheme],
    }),
    [theme, resolvedTheme, setTheme, toggleTheme]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
