import React from 'react';
import { useTranslation } from 'react-i18next';
import styles from './KeyboardHelp.module.css';

interface KeyboardHelpProps {
  isOpen: boolean;
  onClose: () => void;
}

/**
 * KeyboardHelp Component
 * Displays available keyboard shortcuts
 */
export const KeyboardHelp: React.FC<KeyboardHelpProps> = ({ isOpen, onClose }) => {
  const { t } = useTranslation();

  if (!isOpen) {
    return null;
  }

  const shortcuts = [
    { key: 'Ctrl + K', action: t('keyboard.shortcuts.search') || 'Focus search bar' },
    { key: 'Ctrl + F', action: t('keyboard.shortcuts.favorites') || 'Toggle favorites' },
    { key: 'Ctrl + H', action: t('keyboard.shortcuts.history') || 'Toggle search history' },
    { key: 'Ctrl + ?', action: t('keyboard.shortcuts.help') || 'Show this help' },
  ];

  return (
    <div className={styles['overlay']} onClick={onClose}>
      <div className={styles['modal']} onClick={(e) => e.stopPropagation()}>
        <div className={styles['header']}>
          <h2 className={styles['title']}>
            ⌨️ {t('keyboard.title') || 'Keyboard Shortcuts'}
          </h2>
          <button
            onClick={onClose}
            type="button"
            className={styles['closeIconButton']}
          >
            ×
          </button>
        </div>

        <div className={styles['shortcuts']}>
          {shortcuts.map(({ key, action }) => (
            <div key={key} className={styles['shortcutRow']}>
              <span className={styles['shortcutAction']}>{action}</span>
              <code className={styles['shortcutKey']}>
                {key}
              </code>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          type="button"
          className={styles['closeButton']}
        >
          {t('keyboard.close') || 'Close'}
        </button>
      </div>
    </div>
  );
};

export default KeyboardHelp;

