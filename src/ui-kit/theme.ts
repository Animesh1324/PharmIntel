import { pharmaUIKitThemeLight } from './uiKit.light';
import { pharmaUIKitThemeDark } from './uiKit.dark';

export { pharmaUIKitThemeLight, pharmaUIKitThemeDark };

export const pharmaUIKitThemes = {
  light: pharmaUIKitThemeLight,
  dark: pharmaUIKitThemeDark,
} as const;

// Backward-compatible default export target for legacy consumers.
export const pharmaUIKitTheme = pharmaUIKitThemeLight;

export const colorSystem = {
  light: pharmaUIKitThemeLight.colors,
  dark: pharmaUIKitThemeDark.colors,
  semantic: {
    success: '#1d9b72',
    warning: '#f0a640',
    danger: '#df5b67',
    info: '#4f8ff7',
    trust: '#0e78d6',
    accent: '#2bb7a5',
  },
} as const;

export const typographySystem = pharmaUIKitThemeLight.typography;
export const spacingScale = pharmaUIKitThemeLight.spacing;

export const shadowSystem = {
  light: pharmaUIKitThemeLight.shadows,
  dark: pharmaUIKitThemeDark.shadows,
} as const;

export const surfaces = {
  light: {
    background: pharmaUIKitThemeLight.colors.background,
    panel: pharmaUIKitThemeLight.colors.panel,
    border: pharmaUIKitThemeLight.colors.border,
  },
  dark: {
    background: pharmaUIKitThemeDark.colors.background,
    panel: pharmaUIKitThemeDark.colors.panel,
    border: pharmaUIKitThemeDark.colors.border,
  },
} as const;

export const gradientTokens = {
  light: pharmaUIKitThemeLight.gradients,
  dark: pharmaUIKitThemeDark.gradients,
} as const;

export const animationPresets = {
  durations: {
    instant: '120ms',
    fast: '180ms',
    base: '240ms',
    slow: '360ms',
    float: '520ms',
  },
  easing: {
    standard: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
    emphasized: 'cubic-bezier(0.22, 1, 0.36, 1)',
    swift: 'cubic-bezier(0.32, 0.72, 0, 1)',
  },
  presets: {
    floatIn: 'ui-float var(--ui-duration-float) var(--ui-ease-emphasized) both',
    pageEnter: 'ui-page-enter var(--ui-duration-slow) var(--ui-ease-emphasized) both',
    shimmer: 'ui-shimmer 1.35s infinite linear',
  },
} as const;

export const themeStructure = {
  accessibility: {
    textSizeAttribute: 'data-text-size="large"',
    highContrastAttribute: 'data-contrast="high"',
    darkModeAttribute: 'data-theme="dark"',
  },
  depth: {
    background: 'background -> ambient layer',
    surface: 'surface -> standard cards and panels',
    floating: 'floating -> modals, menus, elevated navigation',
  },
  componentModel: ['GlassCard', 'NeoButton', 'SearchBar', 'MedicineCard', 'Tabs', 'BottomNav'],
} as const;

export type PharmaUIKitTheme = typeof pharmaUIKitThemeLight | typeof pharmaUIKitThemeDark;
