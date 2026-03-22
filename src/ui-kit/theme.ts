/**
 * ========================================
 * APPLE NIGHT MODE INSPIRED COLOR SYSTEM
 * Separate dark and light palettes for premium clarity
 * ========================================
 */
export const colorSystem = {
  // ✅ LIGHT MODE - Keep existing light palette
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

  // ✅ DARK MODE - NEW PREMIUM APPLE-STYLE PALETTE (SEPARATE & INDEPENDENT)
  dark: {
    // Core backgrounds
    background: '#0B0D10', // Deep pure-black grey (hero base)
    surface: '#111418', // Primary surface layer
    surfaceHover: '#181C20', // Surface hover state
    card: '#14171B', // Card base
    cardBorder: 'rgba(255,255,255,0.07)', // Subtle glass border

    // Text colors - high contrast for readability
    textPrimary: '#F2F5F7', // Primary text - bright white-ish
    textSecondary: '#AAB0B7', // Secondary text - muted grey
    textTertiary: '#7C828A', // Tertiary text - darker grey

    // Accent colors
    accent: '#4A90FF', // Apple-style bright blue
    accentHover: '#357BFF', // Slightly darker blue on hover
    accentDark: '#3366E6', // Dark blue for contrast

    // Semantic colors
    success: '#3DD68C', // Bright mint green
    successDark: '#2AB870', // Darker mint for hover
    warning: '#FFBF5A', // Warm golden orange
    warningDark: '#E6A540', // Darker warning
    error: '#FF6B6B', // Bright coral red
    errorDark: '#E63946', // Darker red for hover

    // Glass and transparency layers
    glassLight: 'rgba(255,255,255,0.06)', // Light glass overlay
    glassMedium: 'rgba(255,255,255,0.10)', // Medium glass
    glassHeavy: 'rgba(255,255,255,0.15)', // Heavy glass

    // Deprecated but keeping for compatibility
    panel: 'rgb(18 31 45 / 76%)',
    floating: 'linear-gradient(180deg, rgb(19 34 49 / 88%), rgb(13 24 36 / 80%))',
  },

  // ✅ SEMANTIC COLORS (shared across modes via CSS variables)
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
  // ✅ LIGHT MODE SHADOWS (existing)
  xs: '0 2px 8px rgb(11 31 59 / 6%)',
  sm: '0 10px 26px rgb(20 54 98 / 9%)',
  md: '0 18px 40px rgb(18 52 95 / 12%)',
  lg: '0 28px 64px rgb(18 48 90 / 16%)',
  xl: '0 40px 84px rgb(14 39 76 / 20%)',
  neoSm: '10px 10px 20px rgb(210 223 236 / 48%), -10px -10px 20px rgb(255 255 255 / 92%)',
  neoMd: '16px 16px 34px rgb(203 216 230 / 52%), -16px -16px 34px rgb(255 255 255 / 94%)',
  inset: 'inset 0 1px 0 rgb(255 255 255 / 76%), inset 0 -1px 0 rgb(152 180 208 / 12%)',

  // ✅ NEW DARK MODE SHADOWS - Apple Night Mode inspired (premium depth)
  darkXs: '0 1px 3px rgba(0,0,0,0.45)',
  darkSm: '0 4px 12px rgba(0,0,0,0.55)',
  darkMd: '0 8px 20px rgba(0,0,0,0.6)',
  darkLg: '0 15px 25px rgba(0,0,0,0.7)',
  darkXl: '0 20px 40px rgba(0,0,0,0.75)',
  darkGlass: '0 8px 32px rgba(0,0,0,0.8), inset 0 1px 0 rgba(255,255,255,0.05)',
  darkHero: 'inset 0 1px 0 rgba(255,255,255,0.15), 0 20px 60px rgba(0,0,0,0.85)',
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

/**
 * ========================================
 * SURFACE & ELEVATION SYSTEM
 * Light and dark surface definitions with proper glass effects
 * ========================================
 */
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
    // ✅ NEW DARK MODE SURFACES - Apple Night Mode inspired
    background: '#0B0D10', // Deep pure black base
    panel: 'rgba(17,20,24,0.6)', // Dark glass surface
    panelStrong: 'rgba(20,23,28,0.75)', // Stronger dark surface
    floating: 'linear-gradient(180deg, rgba(17,20,24,0.8), rgba(11,13,16,0.7))', // Floating dark glass
    frosted: 'linear-gradient(180deg, rgba(17,20,24,0.85), rgba(14,17,22,0.75))', // Frosted glass
    border: 'rgba(255,255,255,0.07)', // Subtle white border
    glassLight: 'rgba(255,255,255,0.05)',
    glassMedium: 'rgba(255,255,255,0.08)',
    glassHeavy: 'rgba(255,255,255,0.12)',
  },
  depth: {
    background: 0,
    surface: 1,
    floating: 2,
  },
} as const;

export const gradientTokens = {
  // ✅ LIGHT MODE GRADIENTS (existing)
  blueToMint: 'linear-gradient(135deg, #6cc8ff 0%, #40a7ff 46%, #5ad2bc 100%)',
  softGlow:
    'radial-gradient(circle at top, rgb(255 255 255 / 86%), transparent 36%), linear-gradient(180deg, rgb(247 251 255 / 96%), rgb(236 245 252 / 92%))',
  darkMode: 'linear-gradient(180deg, #0d1724 0%, #102133 48%, #0e2730 100%)',
  panel: 'linear-gradient(180deg, rgb(255 255 255 / 88%), rgb(242 248 253 / 78%))',
  success: 'linear-gradient(135deg, #5fdab8 0%, #2bb7a5 100%)',
  danger: 'linear-gradient(135deg, #f59ba2 0%, #df5b67 100%)',

  // ✅ NEW DARK MODE GRADIENTS - Apple Night Mode inspired
  darkHeroGradient: 'linear-gradient(145deg, #0B0D10, #111418, #0A0C0F)', // Deep hero base
  darkCardGlassGradient: 'rgba(255,255,255,0.05)', // Glass card overlay
  darkButtonGradient: 'linear-gradient(90deg, #4A90FF, #357BFF)', // Bright button blue
  darkButtonHoverGradient: 'linear-gradient(90deg, #357BFF, #254ABF)', // Darker on hover
  darkSuccessGradient: 'linear-gradient(135deg, #3DD68C, #2AB870)', // Bright green gradient
  darkWarningGradient: 'linear-gradient(135deg, #FFBF5A, #E6A540)', // Gold gradient
  darkErrorGradient: 'linear-gradient(135deg, #FF6B6B, #E63946)', // Red gradient
  darkAccentGradient: 'linear-gradient(135deg, #4A90FF, #00D9FF)', // Blue to cyan
  darkCardSurface: 'linear-gradient(135deg, rgba(17,20,24,0.8), rgba(14,17,22,0.6))', // Card surface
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
