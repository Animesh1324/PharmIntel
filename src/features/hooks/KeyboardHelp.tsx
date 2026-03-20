import React from 'react';
import { useTranslation } from 'react-i18next';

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
    <div
      style={{
        position: 'fixed',
        inset: 0,
        background: 'rgba(0, 0, 0, 0.5)',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        zIndex: 2000,
      }}
      onClick={onClose}
    >
      <div
        style={{
          background: 'white',
          borderRadius: 12,
          padding: '32px',
          maxWidth: 400,
          boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 24 }}>
          <h2 style={{ margin: 0, fontSize: 20, fontWeight: 600 }}>
            ⌨️ {t('keyboard.title') || 'Keyboard Shortcuts'}
          </h2>
          <button
            onClick={onClose}
            type="button"
            style={{
              background: 'none',
              border: 'none',
              fontSize: 24,
              cursor: 'pointer',
              color: '#6b7280',
            }}
          >
            ×
          </button>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {shortcuts.map(({ key, action }) => (
            <div key={key} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ color: '#6b7280', fontSize: 14 }}>{action}</span>
              <code
                style={{
                  background: '#f3f4f6',
                  padding: '4px 8px',
                  borderRadius: 4,
                  fontSize: 12,
                  fontWeight: 600,
                  color: '#1f2937',
                }}
              >
                {key}
              </code>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          type="button"
          style={{
            width: '100%',
            marginTop: 24,
            padding: '12px',
            background: 'var(--accent)',
            color: 'white',
            border: 'none',
            borderRadius: 8,
            fontWeight: 500,
            cursor: 'pointer',
          }}
        >
          {t('keyboard.close') || 'Close'}
        </button>
      </div>
    </div>
  );
};

export default KeyboardHelp;
