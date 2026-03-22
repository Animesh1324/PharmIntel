import React, { createContext, useContext, useMemo, useCallback } from 'react';
import { useTranslation } from 'react-i18next';

type LanguageContextValue = {
  language: string;
  setLanguage: (languageCode: string) => Promise<void>;
};

const LanguageContext = createContext<LanguageContextValue | undefined>(undefined);

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const { i18n } = useTranslation();

  const setLanguage = useCallback(
    async (languageCode: string) => {
      await i18n.changeLanguage(languageCode);
      if (typeof window !== 'undefined') {
        localStorage.setItem('lang', languageCode);
        localStorage.setItem('pharmaintel-lang', languageCode);
      }
    },
    [i18n]
  );

  const value = useMemo(
    () => ({
      language: i18n.resolvedLanguage || i18n.language || 'en',
      setLanguage,
    }),
    [i18n.language, i18n.resolvedLanguage, setLanguage]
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
