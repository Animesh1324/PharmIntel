/* eslint-disable react-refresh/only-export-components */
import React, { createContext, useContext, useMemo, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useAuth } from '../auth/useAuth';
import { preferencesAPI, type LanguageCode } from '../user-preferences/preferencesService';
import { ALL_LANGUAGES, LANGUAGE_CODES } from '../../i18n/i18n';

type LanguageContextValue = {
  language: LanguageCode;
  setLanguage: (languageCode: LanguageCode) => Promise<void>;
  userEnabledLanguages: LanguageCode[];
  setUserEnabledLanguages: (languages: LanguageCode[]) => Promise<void>;
  allLanguages: typeof ALL_LANGUAGES;
  loading: boolean;
};

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { i18n } = useTranslation();
  const { user } = useAuth();

  const fallbackLanguage: LanguageCode = (LANGUAGE_CODES.includes('en' as never)
    ? 'en'
    : LANGUAGE_CODES[0]) as LanguageCode;

  const getStoredEnabledLanguages = useCallback((): LanguageCode[] => {
    if (typeof window === 'undefined') return [fallbackLanguage];
    try {
      const stored = localStorage.getItem('pharmaintel-enabled-langs');
      if (!stored)
        return [fallbackLanguage, 'hi' as LanguageCode].filter((code) =>
          LANGUAGE_CODES.includes(code as never)
        ) as LanguageCode[];
      const parsed = JSON.parse(stored);
      if (!Array.isArray(parsed)) return [fallbackLanguage];
      const cleaned = parsed.filter(
        (code: unknown) => typeof code === 'string' && LANGUAGE_CODES.includes(code as never)
      ) as LanguageCode[];
      return cleaned.length ? cleaned : [fallbackLanguage];
    } catch {
      return [fallbackLanguage];
    }
  }, [fallbackLanguage]);

  const [languageState, setLanguageState] = useState<LanguageCode>(() => {
    const current = (i18n.resolvedLanguage || i18n.language || fallbackLanguage) as LanguageCode;
    return (LANGUAGE_CODES.includes(current as never) ? current : fallbackLanguage) as LanguageCode;
  });

  const [userEnabledLanguages, setUserEnabledLanguagesState] = useState<LanguageCode[]>(() => getStoredEnabledLanguages());
  const [loading, setLoading] = useState(true);

  // Initial load: hydrate from user preferences if available, otherwise stick to stored values.
  useEffect(() => {
    let mounted = true;

    const hydrate = async () => {
      if (!user?.id) {
        setLoading(false);
        return;
      }
      try {
        const prefs = await preferencesAPI.getPreferences(user.id);
        if (!mounted) return;

        const enabled = (prefs.enabledLanguages || getStoredEnabledLanguages()).filter((code) =>
          LANGUAGE_CODES.includes(code as never)
        ) as LanguageCode[];
        setUserEnabledLanguagesState(enabled.length ? enabled : [fallbackLanguage]);

        const preferred = (prefs.defaultLanguage || enabled[0] || fallbackLanguage) as LanguageCode;
        const targetLang = LANGUAGE_CODES.includes(preferred as never) ? preferred : fallbackLanguage;
        setLanguageState(targetLang);
        if (i18n.language !== targetLang) {
          await i18n.changeLanguage(targetLang);
        }
      } catch {
        // swallow and keep stored values
      } finally {
        if (mounted) setLoading(false);
      }
    };

    void hydrate();
    return () => {
      mounted = false;
    };
  }, [user?.id, i18n, fallbackLanguage, getStoredEnabledLanguages]);

  const setLanguage = useCallback(
    async (languageCode: LanguageCode) => {
      const target = (LANGUAGE_CODES.includes(languageCode as never) ? languageCode : fallbackLanguage) as LanguageCode;
      setLanguageState(target);
      await i18n.changeLanguage(target);

      if (typeof window !== 'undefined') {
        localStorage.setItem('lang', target);
        localStorage.setItem('pharmaintel-lang', target);
      }

      if (user?.id) {
        // Fire and forget; we don't block UI on this
        void preferencesAPI.updatePreferences(user.id, { defaultLanguage: target });
      }
    },
    [i18n, user?.id, fallbackLanguage]
  );

  const setUserEnabledLanguages = useCallback(
    async (languages: LanguageCode[]) => {
      const cleaned = Array.from(new Set(languages)).filter((code) => LANGUAGE_CODES.includes(code as never)) as LanguageCode[];
      const safeList = cleaned.length ? cleaned : [fallbackLanguage];
      setUserEnabledLanguagesState(safeList);

      if (typeof window !== 'undefined') {
        localStorage.setItem('pharmaintel-enabled-langs', JSON.stringify(safeList));
      }

      const languageStillEnabled = safeList.includes(languageState);
      if (!languageStillEnabled) {
        const nextLang = safeList[0] || fallbackLanguage;
        setLanguageState(nextLang);
        await i18n.changeLanguage(nextLang);
        if (typeof window !== 'undefined') {
          localStorage.setItem('lang', nextLang);
          localStorage.setItem('pharmaintel-lang', nextLang);
        }
      }

      if (user?.id) {
        const updates: Partial<Awaited<ReturnType<typeof preferencesAPI.getPreferences>>> = {
          enabledLanguages: safeList,
        };
        if (!languageStillEnabled) {
          updates.defaultLanguage = safeList[0] || fallbackLanguage;
        }
        void preferencesAPI.updatePreferences(user.id, updates);
      }
    },
    [fallbackLanguage, i18n, languageState, user?.id]
  );

  const value = useMemo(
    () => ({
      language: languageState,
      setLanguage,
      userEnabledLanguages,
      setUserEnabledLanguages,
      allLanguages: ALL_LANGUAGES,
      loading,
    }),
    [languageState, setLanguage, userEnabledLanguages, setUserEnabledLanguages, loading]
  );

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
};

export const useLanguageContext = (): LanguageContextValue => {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error('useLanguageContext must be used inside LanguageProvider');
  }
  return context;
};
