// ─────────────────────────────────────────────────────────────────────────────
// HospitalCare design tokens
// One source of truth for colour, radius, motion and elevation. The MUI theme
// (./index.js) is built from these, and components can import them directly
// when they need a value the palette does not expose (e.g. borders, glows).
// ─────────────────────────────────────────────────────────────────────────────

export const fontFamily = '"Inter", "Inter var", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif';
// Geometric display face, close to the logo wordmark.
export const displayFontFamily = '"Montserrat", "Inter", -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif';
export const monoFontFamily = '"JetBrains Mono", "SFMono-Regular", Menlo, Consolas, monospace';

export const radius = {
  xs: 6,
  sm: 8,
  md: 10,
  lg: 14,
  xl: 20,
};

export const motion = {
  fast: '120ms',
  base: '180ms',
  slow: '260ms',
  ease: 'cubic-bezier(0.2, 0, 0, 1)',
};

// Brand: taken from the HospitalCare logo — royal/navy blue cross,
// sky-blue highlight and the green "Care" swoosh + leaf.
const brand = {
  50: '#EEF4FD',
  100: '#D8E6FA',
  200: '#B0CCF3',
  300: '#7BA9E8',
  400: '#4785D8',
  500: '#1F66C4',
  600: '#0F52AE',
  700: '#0B418E',
  800: '#0A3373',
  900: '#08275A',
};

export const logoColors = {
  navy: '#0B2E6B',
  royal: '#0F52AE',
  sky: '#1EA0E6',
  green: '#1E9A55',
  leaf: '#6CBF45',
};

export const light = {
  mode: 'light',
  bg: '#F3F6FB',
  surface: '#FFFFFF',
  surfaceSubtle: '#F8FAFD',
  surfaceHover: '#EEF3FA',
  border: '#E0E7F1',
  borderStrong: '#CBD5E3',
  text: '#0B1B33',
  textSecondary: '#53637D',
  textTertiary: '#8592A8',
  primary: brand[600],
  primaryHover: brand[700],
  primarySoft: brand[50],
  primarySoftText: brand[700],
  onPrimary: '#FFFFFF',
  ring: 'rgba(15, 82, 174, 0.22)',
  success: '#1E9A55',
  warning: '#D98A0B',
  error: '#DC3545',
  info: '#1EA0E6',
  sidebar: '#FFFFFF',
  shadowSm: '0 1px 2px rgba(11, 27, 51, 0.05)',
  shadowMd: '0 1px 2px rgba(11, 27, 51, 0.04), 0 4px 12px rgba(11, 27, 51, 0.06)',
  shadowLg: '0 2px 4px rgba(11, 27, 51, 0.04), 0 12px 32px rgba(11, 27, 51, 0.12)',
};

export const dark = {
  mode: 'dark',
  bg: '#070B14',
  surface: '#0E1422',
  surfaceSubtle: '#0B101B',
  surfaceHover: '#162035',
  border: 'rgba(255, 255, 255, 0.08)',
  borderStrong: 'rgba(255, 255, 255, 0.14)',
  text: '#ECEFF5',
  textSecondary: '#9AA5B8',
  textTertiary: '#6B7689',
  primary: '#4D9BF0',
  primaryHover: '#6FAFF4',
  primarySoft: 'rgba(77, 155, 240, 0.14)',
  primarySoftText: '#9CC6F7',
  onPrimary: '#04152E',
  ring: 'rgba(77, 155, 240, 0.35)',
  success: '#3CC47A',
  warning: '#F0A92E',
  error: '#F2555F',
  info: '#38B2EC',
  sidebar: '#0A0F1A',
  shadowSm: '0 1px 2px rgba(0, 0, 0, 0.4)',
  shadowMd: '0 1px 2px rgba(0, 0, 0, 0.4), 0 6px 16px rgba(0, 0, 0, 0.35)',
  shadowLg: '0 2px 6px rgba(0, 0, 0, 0.45), 0 16px 40px rgba(0, 0, 0, 0.5)',
};

export const tokensFor = (mode) => (mode === 'dark' ? dark : light);

// Accent colours for KPI cards / charts (work on both light and dark).
export const accents = {
  navy: '#0F3D8A',
  blue: '#1F6FD1',
  sky: '#1EA0E6',
  green: '#1E9A55',
  leaf: '#6CBF45',
  coral: '#E5533D',
  amber: '#E3A21A',
  violet: '#6A5ACD',
  rose: '#D9455B',
  slate: '#64748B',
};

// Solid gradient fills for the coloured KPI cards.
export const kpiFills = {
  navy: 'linear-gradient(135deg, #0A2A63 0%, #12489A 100%)',
  blue: 'linear-gradient(135deg, #135DC0 0%, #2C86E2 100%)',
  sky: 'linear-gradient(135deg, #0C88CF 0%, #34B4EE 100%)',
  green: 'linear-gradient(135deg, #15834A 0%, #2DAE66 100%)',
  coral: 'linear-gradient(135deg, #D2402E 0%, #EE6B4F 100%)',
  brand: 'linear-gradient(135deg, #0F52AE 0%, #1478B8 50%, #1E9A55 100%)',
};
