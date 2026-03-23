// src/features/pwa/InstallPrompt.tsx
import { useTranslation } from 'react-i18next';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import './InstallPrompt.css';

/**
 * Install Prompt Component
 * Shows PWA install prompt when app is installable
 */
export default function InstallPrompt() {
  const { t } = useTranslation();
  const { canInstall, installApp, dismissPrompt } = useInstallPrompt();

  if (!canInstall) {
    return null;
  }

  return (
    <div className="install-prompt">
      <div className="install-prompt-content">
        <div className="install-prompt-icon">📱</div>
        <div className="install-prompt-text">
          <h3>{t('pwa.installTitle', { defaultValue: 'Install AushadhiAI' })}</h3>
          <p>{t('pwa.installDescription', { defaultValue: 'Get instant access on your device' })}</p>
        </div>
      </div>
      <div className="install-prompt-actions">
        <button
          onClick={installApp}
          className="install-prompt-btn primary"
          type="button"
          aria-label={t('pwa.install', { defaultValue: 'Install' })}
        >
          {t('pwa.install', { defaultValue: 'Install' })}
        </button>
        <button
          onClick={dismissPrompt}
          className="install-prompt-btn secondary"
          type="button"
          aria-label={t('pwa.dismiss', { defaultValue: 'Dismiss' })}
        >
          ✕
        </button>
      </div>
    </div>
  );
}
