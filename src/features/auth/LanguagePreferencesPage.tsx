import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import PageWrapper from '../../shared/PageWrapper';
import { NeoButton } from '../../ui-kit';
import { useAuth } from './useAuth';
import { preferencesAPI, type LanguageCode, type UserPreferences } from '../user-preferences/preferencesService';
import { useLanguageContext } from '../language/LanguageContext';
import styles from './LanguagePreferencesPage.module.css';

const LanguagePreferencesPage: React.FC = () => {
  const { t } = useTranslation();
  const { language, setLanguage, userEnabledLanguages, setUserEnabledLanguages, allLanguages, loading: languageLoading } = useLanguageContext();
  const { user } = useAuth();
  const hydrationGuard = useRef(false);

  const [preferences, setPreferences] = useState<UserPreferences | null>(null);
  const [enabledLanguages, setEnabledLanguages] = useState<Set<LanguageCode>>(
    () => new Set(userEnabledLanguages as LanguageCode[])
  );
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageCode>(language);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  // Load preferences on mount
  useEffect(() => {
    setSelectedLanguage((language as LanguageCode) || 'en');
  }, [language]);

  useEffect(() => {
    setEnabledLanguages(new Set(userEnabledLanguages));
  }, [userEnabledLanguages]);

  useEffect(() => {
    hydrationGuard.current = false;
  }, [user?.id]);

  useEffect(() => {
    const loadPreferences = async () => {
      if (hydrationGuard.current) return;
      if (!user?.id) {
        setLoading(false);
        hydrationGuard.current = true;
        return;
      }

      setLoading(true);
      setError(null);

      try {
        const userPrefs = await preferencesAPI.getPreferences(user.id);
        setPreferences(userPrefs);
        const enabled = (userPrefs.enabledLanguages || userEnabledLanguages || ['en', 'hi']) as LanguageCode[];
        setEnabledLanguages(new Set(enabled));
        setSelectedLanguage((userPrefs.defaultLanguage || language || 'en') as LanguageCode);
        await setUserEnabledLanguages(enabled);
        if (userPrefs.defaultLanguage && userPrefs.defaultLanguage !== language) {
          await setLanguage(userPrefs.defaultLanguage as LanguageCode);
        }
      } catch {
        setError(t('common.errorLoadingData', { defaultValue: 'Failed to load preferences' }));
      } finally {
        setLoading(false);
        hydrationGuard.current = true;
      }
    };

    void loadPreferences();
  }, [user?.id, t, language, setLanguage, setUserEnabledLanguages, userEnabledLanguages]);

  const handleToggleLanguage = useCallback((langCode: LanguageCode) => {
    setEnabledLanguages((prev) => {
      const newSet = new Set(prev);

      if (newSet.has(langCode)) {
        // Don't allow disabling the last language
        if (newSet.size <= 1) {
          return prev;
        }
        newSet.delete(langCode);
      } else {
        newSet.add(langCode);
      }

      return newSet;
    });
  }, []);

  const handleSave = useCallback(async () => {
    if (!user?.id) return;

    setSaving(true);
    setError(null);
    setSuccessMessage(null);

    try {
      const enabledArray = Array.from(enabledLanguages) as LanguageCode[];

      await preferencesAPI.updatePreferences(user.id, {
        enabledLanguages: enabledArray,
        defaultLanguage: selectedLanguage,
      });

      await setUserEnabledLanguages(enabledArray);
      await setLanguage(selectedLanguage);
      setSuccessMessage(
        t('common.saved', { defaultValue: 'Language preferences saved successfully!' })
      );

      // Clear success message after 3 seconds
      setTimeout(() => setSuccessMessage(null), 3000);
    } catch {
      setError(t('common.errorSaving', { defaultValue: 'Failed to save preferences' }));
    } finally {
      setSaving(false);
    }
  }, [user?.id, enabledLanguages, selectedLanguage, setLanguage, setUserEnabledLanguages, t]);

  const hasChanges = useMemo(() => {
    if (!preferences) return false;
    const currentSet = new Set(preferences.enabledLanguages || ['en', 'hi']);
    const defaultLanguageChanged = selectedLanguage !== (preferences.defaultLanguage || 'en');
    return (
      defaultLanguageChanged ||
      enabledLanguages.size !== currentSet.size ||
      Array.from(enabledLanguages).some((lang) => !currentSet.has(lang))
    );
  }, [preferences, enabledLanguages, selectedLanguage]);

  if (loading || languageLoading) {
    return (
      <PageWrapper title={t('settings.languagePreferences', { defaultValue: 'Language Preferences' })}>
        <div className={styles['pageContainer']}>
          <div className={styles['pageContent']}>
            <div className={styles['loadingContainer']}>
              <p>{t('common.loading', { defaultValue: 'Loading' })}...</p>
            </div>
          </div>
        </div>
      </PageWrapper>
    );
  }

  return (
    <PageWrapper title={t('settings.languagePreferences', { defaultValue: 'Language Preferences' })}>
      <div className={styles['pageContainer']}>
        <div className={styles['pageContent']}>
          <h1 className={styles['pageTitle']}>
            {t('settings.languagePreferences', { defaultValue: 'Language Preferences' })}
          </h1>
          <p className={styles['pageDescription']}>
            {t('settings.languagePreferencesDescription', {
              defaultValue: 'Choose your default language and which languages appear in the navbar dropdown.',
            })}
          </p>

          <div className={styles['currentLanguageRow']}>
            <label className={styles['currentLanguageLabel']} htmlFor="default-language-select">
              {t('header.languageLabel', { defaultValue: 'Language' })}
            </label>
            <select
              id="default-language-select"
              className={styles['currentLanguageSelect']}
              value={selectedLanguage}
              onChange={(event) => setSelectedLanguage(event.target.value as LanguageCode)}
            >
              {allLanguages.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {t(`languages.${lang.code}`, { defaultValue: lang.name })}
                </option>
              ))}
            </select>
          </div>

          {error && <div className={styles['alert'] + ' ' + styles['alertError']}>{error}</div>}
          {successMessage && <div className={styles['alert'] + ' ' + styles['alertSuccess']}>{successMessage}</div>}

          <div className={styles['languagesList']}>
            {allLanguages.map((lang) => {
              const isEnabled = enabledLanguages.has(lang.code);
              const isOnlyOne = enabledLanguages.size === 1 && isEnabled;
              const languageLabel = t(`languages.${lang.code}`, { defaultValue: lang.name });

              return (
                <div key={lang.code} className={styles['languageRow'] + (isEnabled ? ' ' + styles['languageRowActive'] : '')}>
                  <div className={styles['languageInfo']}>
                    <span className={styles['languageText']}>{languageLabel}</span>
                    {isOnlyOne && (
                      <span className={styles['requiredBadge']}>
                        {t('common.required', { defaultValue: 'Required' })}
                      </span>
                    )}
                  </div>
                  <input
                    type="checkbox"
                    checked={isEnabled}
                    onChange={() => handleToggleLanguage(lang.code)}
                    disabled={isOnlyOne}
                    className={styles['languageCheckbox']}
                    aria-label={`Enable ${languageLabel}`}
                  />
                </div>
              );
            })}
          </div>

          <div className={styles['actions']}>
            <NeoButton
              onClick={handleSave}
              disabled={!hasChanges || saving}
              variant="primary"
              size="md"
              className={styles['saveButton']}
            >
              {saving
                ? `${t('common.saving', { defaultValue: 'Saving' })}...`
                : t('common.save', { defaultValue: 'Save' })}
            </NeoButton>
          </div>
        </div>
      </div>
    </PageWrapper>
  );
};

export default LanguagePreferencesPage;
