export const colorSystem = {
  light: {
    background: '#f4f8fc',
    textPrimary: '#112033',
    textSecondary: '#597088',
    textTertiary: '#7a90a7',
    blue: {
      50: '#f2f8ff',
      100: '#dcecff',
      200: '#b8dbff',
      300: '#8ac6ff',
      400: '#5eafff',
      500: '#2f93ff',
      600: '#0f79e6',
      700: '#005fc0',
      800: '#0a467f',
    },
    mint: {
      100: '#dbf6f0',
      200: '#b8efe2',
      300: '#8ce2d1',
      400: '#59d0ba',
      500: '#24b99f',
    },
  },
  dark: {
    background: '#09131d',
    textPrimary: '#eef7ff',
    textSecondary: '#bfd0e2',
    textTertiary: '#8ea5bb',
    panel: 'rgb(18 31 45 / 76%)',
    floating: 'linear-gradient(180deg, rgb(19 34 49 / 88%), rgb(13 24 36 / 80%))',
  },
  semantic: {
    success: '#1d9b72',
    warning: '#f0a640',
    danger: '#df5b67',
    info: '#4f8ff7',
    trust: '#0e78d6',
    accent: '#2bb7a5',
  },
} as const;

export const typographySystem = {
  fontFamily: {
    sans: "'SF Pro Display', 'SF Pro Text', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    mono: "'SF Mono', 'Fira Code', Consolas, monospace",
  },
  weight: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  scale: {
    display1: 'clamp(3rem, 6vw, 5.25rem)',
    display2: 'clamp(2.6rem, 4.8vw, 4rem)',
    headline1: 'clamp(2rem, 3vw, 3rem)',
    headline2: 'clamp(1.6rem, 2.2vw, 2.2rem)',
    titleLg: '1.25rem',
    titleMd: '1.05rem',
    bodyLg: '1rem',
    bodyMd: '0.9375rem',
    bodySm: '0.8125rem',
    caption: '0.75rem',
  },
  tracking: {
    tight: '-0.035em',
    base: '-0.012em',
  },
} as const;

export const spacingScale = {
  1: '4px',
  2: '8px',
  3: '12px',
  4: '16px',
  5: '20px',
  6: '24px',
  7: '28px',
  8: '32px',
  9: '36px',
  10: '40px',
  11: '44px',
  12: '48px',
  14: '56px',
  16: '64px',
  18: '72px',
  20: '80px',
} as const;

export const shadowSystem = {
  xs: '0 2px 8px rgb(11 31 59 / 6%)',
  sm: '0 10px 26px rgb(20 54 98 / 9%)',
  md: '0 18px 40px rgb(18 52 95 / 12%)',
  lg: '0 28px 64px rgb(18 48 90 / 16%)',
  xl: '0 40px 84px rgb(14 39 76 / 20%)',
  neoSm: '10px 10px 20px rgb(210 223 236 / 48%), -10px -10px 20px rgb(255 255 255 / 92%)',
  neoMd: '16px 16px 34px rgb(203 216 230 / 52%), -16px -16px 34px rgb(255 255 255 / 94%)',
  inset: 'inset 0 1px 0 rgb(255 255 255 / 76%), inset 0 -1px 0 rgb(152 180 208 / 12%)',
} as const;

export const radiusTokens = {
  xs: '8px',
  sm: '12px',
  md: '16px',
  lg: '22px',
  xl: '28px',
  pill: '999px',
} as const;

export const elevationTokens = {
  background: 0,
  surface: 1,
  raised: 2,
  floating: 3,
  modal: 4,
} as const;

export const motionCurveTokens = {
  standard: 'cubic-bezier(0.2, 0.8, 0.2, 1)',
  emphasized: 'cubic-bezier(0.22, 1, 0.36, 1)',
  swift: 'cubic-bezier(0.32, 0.72, 0, 1)',
} as const;

export const surfaces = {
  light: {
    background: '#f4f8fc',
    panel: 'rgb(255 255 255 / 74%)',
    panelStrong: 'rgb(255 255 255 / 88%)',
    floating: 'linear-gradient(180deg, rgb(255 255 255 / 90%), rgb(243 249 253 / 76%))',
    frosted: 'linear-gradient(180deg, rgb(255 255 255 / 78%), rgb(255 255 255 / 60%))',
    border: 'rgb(126 162 198 / 18%)',
  },
  dark: {
    background: '#09131d',
    panel: 'rgb(18 31 45 / 76%)',
    panelStrong: 'rgb(19 34 49 / 90%)',
    floating: 'linear-gradient(180deg, rgb(19 34 49 / 88%), rgb(13 24 36 / 80%))',
    frosted: 'linear-gradient(180deg, rgb(17 31 46 / 82%), rgb(11 23 35 / 72%))',
    border: 'rgb(148 186 225 / 14%)',
  },
  depth: {
    background: 0,
    surface: 1,
    floating: 2,
  },
} as const;

export const gradientTokens = {
  blueToMint: 'linear-gradient(135deg, #6cc8ff 0%, #40a7ff 46%, #5ad2bc 100%)',
  softGlow:
    'radial-gradient(circle at top, rgb(255 255 255 / 86%), transparent 36%), linear-gradient(180deg, rgb(247 251 255 / 96%), rgb(236 245 252 / 92%))',
  darkMode: 'linear-gradient(180deg, #0d1724 0%, #102133 48%, #0e2730 100%)',
  panel: 'linear-gradient(180deg, rgb(255 255 255 / 88%), rgb(242 248 253 / 78%))',
  success: 'linear-gradient(135deg, #5fdab8 0%, #2bb7a5 100%)',
  danger: 'linear-gradient(135deg, #f59ba2 0%, #df5b67 100%)',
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
  componentModel: [
    'GlassCard',
    'NeoButton',
    'SearchBar',
    'MedicineCard',
    'Tabs',
    'BottomNav',
  ],
} as const;

export const pharmaUIKitTheme = {
  colorSystem,
  typographySystem,
  spacingScale,
  shadowSystem,
  radiusTokens,
  elevationTokens,
  motionCurveTokens,
  surfaces,
  gradientTokens,
  animationPresets,
  themeStructure,
} as const;

export type PharmaUIKitTheme = typeof pharmaUIKitTheme;
