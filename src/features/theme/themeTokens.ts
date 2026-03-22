import type { ResolvedTheme } from './themeContext';

export const THEME_STORAGE_KEY = 'pharmaintel-theme';
export const THEME_ATTRIBUTE = 'data-theme';
export const UI_THEME_ATTRIBUTE = 'data-ui-theme';
export const RESOLVED_THEME_ATTRIBUTE = 'data-color-scheme';

const META_THEME_COLORS: Record<ResolvedTheme, string> = {
  light: '#f4f8fc',
  dark: '#09131d',
};

const cssColorSchemeCache = new Map<ResolvedTheme, ResolvedTheme>();

export function getMetaThemeColor(theme: ResolvedTheme): string {
  return META_THEME_COLORS[theme];
}

export function getCssColorScheme(theme: ResolvedTheme): ResolvedTheme {
  const cached = cssColorSchemeCache.get(theme);
  if (cached) {
    return cached;
  }

  cssColorSchemeCache.set(theme, theme);
  return theme;
}
