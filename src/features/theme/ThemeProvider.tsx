/**
 * ThemeProvider Component
 * ✅ Manages light/dark theme switching
 * ✅ Persists theme preference in localStorage
 * ✅ Provides theme context to all components
 * ✅ Injects UI Kit theme tokens into React context
 */

import React, { useEffect, useState, useCallback } from 'react';
import { pharmaUIKitTheme } from '../../ui-kit/theme';
import { ThemeContext, type ThemeContextValue, type ThemeMode, type ResolvedTheme } from './themeContext';
import { logger } from '../../utils/logger';

const THEME_STORAGE_KEY = 'pharmaintel-theme';
const THEME_ATTRIBUTE = 'data-theme';
const UI_THEME_ATTRIBUTE = 'data-ui-theme';
const RESOLVED_THEME_ATTRIBUTE = 'data-color-scheme';

/**
 * Gets system theme preference
 */
function getSystemTheme(): ResolvedTheme {
  if (typeof window === 'undefined') return 'light';
  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

/**
 * Gets stored theme preference or defaults to system
 */
function getStoredTheme(): ThemeMode {
  if (typeof window === 'undefined') return 'system';
  try {
    const stored = localStorage.getItem(THEME_STORAGE_KEY);
    if (stored === 'light' || stored === 'dark' || stored === 'system') {
      return stored;
    }
  } catch (error) {
    logger.warn('Failed to read theme from localStorage:', { error });
  }
  return 'system';
}

/**
 * Resolves theme mode to actual light/dark value
 */
function resolveTheme(theme: ThemeMode): ResolvedTheme {
  if (theme === 'system') {
    return getSystemTheme();
  }
  return theme;
}

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [theme, setThemeState] = useState<ThemeMode>(getStoredTheme);
  const [resolvedTheme, setResolvedTheme] = useState<ResolvedTheme>(() => resolveTheme(getStoredTheme()));

  // Apply theme to DOM
  const applyTheme = useCallback((resolved: ResolvedTheme) => {
    const root = document.documentElement;
    root.setAttribute(THEME_ATTRIBUTE, resolved);
    root.setAttribute(UI_THEME_ATTRIBUTE, resolved);
    root.setAttribute(RESOLVED_THEME_ATTRIBUTE, resolved);
    document.body.style.colorScheme = resolved;
    
    // Also update color-scheme meta tag for browser UI
    const metaThemeColor = document.querySelector('meta[name="theme-color"]');
    if (metaThemeColor) {
      metaThemeColor.setAttribute(
        'content',
        resolved === 'dark' ? '#09131d' : '#f4f8fc'
      );
    }
  }, []);

  // Update theme
  const setTheme = useCallback((newTheme: ThemeMode) => {
    setThemeState(newTheme);
    const resolved = resolveTheme(newTheme);
    setResolvedTheme(resolved);
    applyTheme(resolved);
    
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

  // Listen to system theme changes when in system mode
  useEffect(() => {
    if (theme !== 'system') return;

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    
    const handleChange = (e: MediaQueryListEvent) => {
      const newResolvedTheme = e.matches ? 'dark' : 'light';
      setResolvedTheme(newResolvedTheme);
      applyTheme(newResolvedTheme);
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, [theme, applyTheme]);

  // Apply initial theme
  useEffect(() => {
    applyTheme(resolvedTheme);
  }, [applyTheme, resolvedTheme]);

  const value: ThemeContextValue = {
    theme,
    resolvedTheme,
    setTheme,
    toggleTheme,
    uiKitTheme: pharmaUIKitTheme,
  };

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};
