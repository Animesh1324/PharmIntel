import { useEffect } from 'react';

interface KeyboardShortcuts {
  onSearchFocus: () => void;
  onToggleFavorites: () => void;
  onToggleHistory: () => void;
  onShowHelp: () => void;
}

/**
 * Hook for handling global keyboard shortcuts
 * Ctrl+K: Focus search
 * Ctrl+F: Toggle favorites
 * Ctrl+H: Toggle history
 * Ctrl+?: Show help
 */
export const useKeyboardShortcuts = (shortcuts: KeyboardShortcuts) => {
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      // Don't trigger shortcuts if typing in input
      const target = event.target as HTMLElement;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA') {
        // Ctrl+K still works in search input
        if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
          event.preventDefault();
          shortcuts.onSearchFocus();
        }
        return;
      }

      // Ctrl+K: Focus search
      if ((event.ctrlKey || event.metaKey) && event.key === 'k') {
        event.preventDefault();
        shortcuts.onSearchFocus();
      }

      // Ctrl+F: Toggle favorites (override browser search)
      if ((event.ctrlKey || event.metaKey) && event.key === 'f') {
        event.preventDefault();
        shortcuts.onToggleFavorites();
      }

      // Ctrl+H: Toggle history (override browser history)
      if ((event.ctrlKey || event.metaKey) && event.key === 'h') {
        event.preventDefault();
        shortcuts.onToggleHistory();
      }

      // Ctrl+? or Ctrl+/: Show help
      if ((event.ctrlKey || event.metaKey) && (event.key === '?' || event.key === '/')) {
        event.preventDefault();
        shortcuts.onShowHelp();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [shortcuts]);
};
