// src/i18n/index.ts
import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import { ALL_LANGUAGES, LANGUAGE_CODES, resources } from './i18n';

// Persist language selection in localStorage so refresh keeps the chosen language.
const storedLanguage =
  typeof window !== 'undefined'
    ? localStorage.getItem('lang') || localStorage.getItem('pharmaintel-lang')
    : null;

// Validate stored language is still available
const isValidLanguage = (lang: unknown): lang is typeof LANGUAGE_CODES[number] => {
  return typeof lang === 'string' && LANGUAGE_CODES.includes(lang as never);
};
const initialLang = storedLanguage && isValidLanguage(storedLanguage) ? storedLanguage : 'en';
const fallbackLng = LANGUAGE_CODES.includes('en' as never) ? 'en' : LANGUAGE_CODES[0];

i18n
  .use(initReactI18next)
  .init({
    resources,
    lng: resources[initialLang] ? initialLang : fallbackLng,
    fallbackLng,
    supportedLngs: LANGUAGE_CODES,
    initImmediate: false, // keep synchronous to avoid first-render flash
    debug: import.meta.env.DEV,
    interpolation: {
      escapeValue: false, // not needed for react as it escapes by default
    },
  });

if (typeof window !== 'undefined') {
  const resolved = i18n.resolvedLanguage || initialLang;
  localStorage.setItem('lang', resolved);
  localStorage.setItem('pharmaintel-lang', resolved);
}

export { i18n, ALL_LANGUAGES, LANGUAGE_CODES };
export const languages = LANGUAGE_CODES;
