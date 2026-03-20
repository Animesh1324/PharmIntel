export const typographySystem = {
  fontFamily: {
    sans: "'SF Pro Display', 'SF Pro Text', 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
    mono: "'SF Mono', 'Fira Code', Consolas, monospace",
  },
  weights: {
    regular: 400,
    medium: 500,
    semibold: 600,
    bold: 700,
  },
  scale: {
    display: 'clamp(2.5rem, 5vw, 4.25rem)',
    headline: 'clamp(1.8rem, 3vw, 2.8rem)',
    title: '1.25rem',
    bodyLg: '1rem',
    body: '0.9375rem',
    bodySm: '0.8125rem',
    caption: '0.75rem',
  },
  tracking: {
    tight: '-0.035em',
    base: '-0.012em',
    wide: '0.08em',
  },
};

export default typographySystem;
