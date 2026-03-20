/**
 * DarkModeToggle Component
 * ✅ Premium animated toggle for theme switching
 * ✅ Sun/Moon icons with smooth transitions
 * ✅ Glass morphism design
 * ✅ Respects system theme preferences
 */

import React from 'react';
import { useThemeContext } from '../features/theme/themeContext';
import styles from './DarkModeToggle.module.css';

export const DarkModeToggle: React.FC = () => {
  const { resolvedTheme, toggleTheme } = useThemeContext();

  return (
    <button
      onClick={toggleTheme}
      className={styles['toggle']}
      aria-label={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
      title={`Switch to ${resolvedTheme === 'dark' ? 'light' : 'dark'} mode`}
    >
      <span className={`${styles['icon']} ${styles['sun']}`}>☀️</span>
      <span className={`${styles['icon']} ${styles['moon']}`}>🌙</span>
      <span className={`${styles['slider']} ${resolvedTheme === 'dark' ? styles['dark'] : ''}`} />
    </button>
  );
};
