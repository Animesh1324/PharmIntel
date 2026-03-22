import type { Resource } from 'i18next';

// Friendly display names for known languages; file name is used as fallback label.
const LANGUAGE_NAME_MAP: Record<string, string> = {
  en: 'English',
  hi: 'हिंदी (Hindi)',
  bn: 'বাংলা (Bengali)',
  ta: 'தமிழ் (Tamil)',
  te: 'తెలుగు (Telugu)',
  mr: 'मराठी (Marathi)',
  gu: 'ગુજરાતી (Gujarati)',
  kn: 'ಕನ್ನಡ (Kannada)',
  ml: 'മലയാളം (Malayalam)',
  pa: 'ਪੰਜਾਬੀ (Punjabi)',
  or: 'ଓଡ଼ିଆ (Odia)',
  as: 'অসমীয়া (Assamese)',
  ur: 'اردو (Urdu)',
};

// Auto-load every JSON file in ./locales at build time. Vite inlines them eagerly.
const localeModules = import.meta.glob('./locales/*.json', { eager: true }) as Record<
  string,
  { default: Record<string, unknown> }
>;

// Build resources and language metadata from discovered locale files
const resources = Object.entries(localeModules).reduce<Resource>((acc, [path, mod]) => {
  const codeMatch = path.match(/\.\/locales\/([a-zA-Z-]+)\.json$/);
  const code = codeMatch?.[1];
  if (!code) return acc;
  acc[code] = { translation: mod.default };
  return acc;
}, {} as Resource);

// Derive language arrays from discovered locale files
export const LANGUAGE_CODES = Object.keys(resources);
export const ALL_LANGUAGES = LANGUAGE_CODES.map((code) => ({
  code,
  name: LANGUAGE_NAME_MAP[code] || code,
})) as const;

export { resources };
