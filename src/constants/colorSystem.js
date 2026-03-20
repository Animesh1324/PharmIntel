export const colorSystem = {
  light: {
    background: '#f4f8fc',
    canvas: '#eef5fb',
    surface: 'rgba(255, 255, 255, 0.76)',
    surfaceStrong: 'rgba(255, 255, 255, 0.9)',
    floating: 'rgba(255, 255, 255, 0.94)',
    border: 'rgba(120, 158, 196, 0.2)',
    textPrimary: '#112033',
    textSecondary: '#597088',
    textTertiary: '#7a90a7',
    glassGlow: 'rgba(108, 200, 255, 0.22)',
  },
  dark: {
    background: '#09131d',
    canvas: '#0d1724',
    surface: 'rgba(17, 31, 46, 0.8)',
    surfaceStrong: 'rgba(18, 33, 48, 0.92)',
    floating: 'rgba(12, 24, 36, 0.95)',
    border: 'rgba(149, 186, 225, 0.18)',
    textPrimary: '#eef7ff',
    textSecondary: '#bfd0e2',
    textTertiary: '#8ea5bb',
    glassGlow: 'rgba(112, 182, 255, 0.2)',
  },
  brand: {
    primary: '#2f93ff',
    primaryStrong: '#0f79e6',
    secondary: '#24b99f',
    trust: '#0e78d6',
    highlight: '#6cc8ff',
  },
  semantic: {
    success: '#1d9b72',
    warning: '#f0a640',
    danger: '#df5b67',
    info: '#4f8ff7',
    neutral: '#7d95ad',
  },
  medical: {
    prescription: '#5a7fff',
    pricing: '#24b99f',
    interaction: '#df5b67',
    history: '#8b7fff',
    scan: '#ff7d5c',
  },
  charts: ['#2f93ff', '#24b99f', '#f0a640', '#df5b67', '#8b7fff', '#6cc8ff'],
  marketplaces: {
    oneMg: '#ff6a5f',
    apollo: '#645cff',
    nppa: '#1d9b72',
  },
};

export const dashboardPalette = colorSystem.charts;

export default colorSystem;
