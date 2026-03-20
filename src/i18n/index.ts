// src/i18n/index.ts
import i18n from 'i18next';
import Backend from 'i18next-http-backend';
import { initReactI18next } from 'react-i18next';

const languages = ['en', 'hi'];

// Persist language selection in localStorage so refresh keeps the chosen language.
const storedLanguage = typeof window !== 'undefined' ? localStorage.getItem('pharmaintel-lang') : null;

i18n
  .use(Backend)
  .use(initReactI18next)
  .init({
    lng: storedLanguage || 'en',
    fallbackLng: 'en',
    debug: import.meta.env.DEV,
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },
    backend: {
      loadPath: '/locales/{{lng}}.json',
    },
  });

export { i18n, languages };
