import { useState, useEffect, useCallback } from 'react';

type Theme = 'light' | 'dark';

/**
 * Hook for managing light/dark theme
 * Persists preference to localStorage
 * Applies theme via CSS class on document root
 */
export const useTheme = () => {
  const [theme, setTheme] = useState<Theme>('light');

  // Define applyTheme first so it can be used in effects
  const applyTheme = useCallback((newTheme: Theme) => {
    document.documentElement.setAttribute('data-theme', newTheme);
    localStorage.setItem('pharmaintel-theme', newTheme);
  }, []);

  // Load theme from localStorage on mount
  useEffect(() => {
    const savedTheme = localStorage.getItem('pharmaintel-theme') as Theme | null;
    const prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    const initialTheme = savedTheme || (prefersDark ? 'dark' : 'light');
    
    setTheme(initialTheme);
    applyTheme(initialTheme);
  }, [applyTheme]);

  const toggleTheme = useCallback(() => {
    setTheme((prev) => {
      const newTheme = prev === 'light' ? 'dark' : 'light';
      applyTheme(newTheme);
      return newTheme;
    });
  }, [applyTheme]);

  return { theme, toggleTheme };
};
