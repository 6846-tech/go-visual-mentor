/**
 * Design Tokens — Single source of truth for all visual styling.
 *
 * HOW TO USE:
 *   import { colors, fonts, spacing, categoryColors } from '@/styles/tokens'
 *
 * HOW TO EXTEND FOR NEW LANGUAGES:
 *   Add a new entry to `languageColors` with the language key (e.g., "java").
 *   Category colors for that language go in its own data/categories.js file.
 */

// ─── Base palette ────────────────────────────────────────────────
export const colors = {
  // Backgrounds
  bgPrimary: '#0b0e14',
  bgSecondary: '#141820',
  bgTertiary: '#1a1f2b',
  bgInput: '#111',
  bgHover: '#1e2330',

  // Borders
  borderPrimary: '#1a1f2b',
  borderSecondary: '#252a36',
  borderSubtle: '#333',

  // Text
  textPrimary: '#e6edf3',
  textSecondary: '#c9d1d9',
  textMuted: '#888',
  textDim: '#666',
  textFaint: '#555',
  textGhost: '#444',

  // Semantic
  success: '#5DC9A3',
  error: '#E74C3C',
  warning: '#F6A623',
  info: '#3498DB',
  link: '#58a6ff',

  // Accents
  white: '#fff',
};

// ─── Language-specific brand colors ──────────────────────────────
export const languageColors = {
  go: { primary: '#00ADD8', secondary: '#007d9c', gradient: 'linear-gradient(135deg, #00ADD8, #007d9c)' },
  // java: { primary: '#E76F00', secondary: '#5382A1', gradient: '...' },  // future
};

// ─── Category colors (used in sidebar & topic headers) ───────────
// These match the Go categories. Each language defines its own in data/categories.js.
export const goCategoryColors = {
  basics: '#00ADD8',
  controlFlow: '#B82D58',
  dataStructures: '#4EA88A',
  functions: '#D4902A',
  pointersStrings: '#C46D1E',
  concurrency: '#8550A3',
  errorHandling: '#C94235',
  stringsData: '#2D82B7',
  timeNumbers: '#179E85',
  fileIO: '#C73A7D',
  systemNet: '#5B4EC4',
};

// ─── Typography ──────────────────────────────────────────────────
export const fonts = {
  mono: "'JetBrains Mono', 'Fira Code', monospace",
  sans: "'Space Grotesk', sans-serif",
  googleImport: "https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@300;400;500;700&family=Space+Grotesk:wght@400;500;600;700&display=swap",
};

// ─── Spacing scale (px) ─────────────────────────────────────────
export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 24,
};

// ─── Border radius ───────────────────────────────────────────────
export const radii = {
  sm: '4px',
  md: '6px',
  lg: '8px',
  xl: '10px',
  xxl: '12px',
};

// ─── Common component styles (reusable inline style objects) ─────
export const commonStyles = {
  card: {
    background: colors.bgSecondary,
    border: `1px solid ${colors.borderPrimary}`,
    borderRadius: radii.xl,
    padding: `${spacing.xl}px`,
  },
  button: (color, active = false) => ({
    background: active ? color + '20' : colors.bgSecondary,
    border: `1px solid ${active ? color : colors.borderSecondary}`,
    borderRadius: radii.lg,
    padding: `${spacing.sm}px ${spacing.lg}px`,
    color: active ? color : colors.textMuted,
    fontSize: '12px',
    cursor: 'pointer',
    fontFamily: 'inherit',
    transition: 'all 0.2s',
  }),
  tag: (color) => ({
    background: color + '20',
    border: `1px solid ${color}`,
    borderRadius: radii.lg,
    padding: `${spacing.sm}px ${spacing.lg}px`,
    color,
    fontSize: '12px',
    cursor: 'pointer',
    fontFamily: 'inherit',
  }),
};
