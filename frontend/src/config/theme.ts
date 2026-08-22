/**
 * GlobeTrotter — Global Theme & Color Configuration
 *
 * Single source of truth for all design tokens used across the frontend.
 * Theme names correspond to the DaisyUI themes registered in `index.css`.
 * Colors are expressed as raw oklch / HSL strings (no wrapper function)
 * so they can be dropped directly into CSS custom properties.
 */

// ─── Theme Names ────────────────────────────────────────────────────────────

/** DaisyUI theme identifiers used in this app (set on <html data-theme="">). */
export type ThemeName = 'cupcake' | 'black';

export const THEMES = {
  LIGHT: 'cupcake' as ThemeName,
  DARK: 'black' as ThemeName,
} as const;

/** Theme applied when the user has no stored preference. */
export const DEFAULT_THEME: ThemeName = THEMES.LIGHT;

/** Theme applied when OS reports a dark-mode preference. */
export const DARK_THEME: ThemeName = THEMES.DARK;

// ─── Color Palette ───────────────────────────────────────────────────────────
//
// Primary brand green #00796C across the app.
// Keeping them here means the CSS and any runtime logic stay in sync.

export const colors = {
  // --- Green scale (primary brand: #00796C) ---
  primary: '#00796C',
  /** Deep pine green – focus rings, pressed state */
  green900: '#00433C',
  /** Dark pine green – hover state */
  green800: '#005D53',
  /** Brand primary green */
  green700: '#00796C',
  /** Medium pine green */
  green600: '#009686',
  /** Bright pine green */
  green500: '#00B3A0',
  /** Sage green – badges, subtle accents */
  green400: '#1ACBAF',
  /** Light sage – tinted surfaces, hover overlays */
  green300: '#4DE0C8',
  /** Pale green – very subtle tints */
  green200: '#8CF0DF',
  /** Near-white green – lightest surface tint */
  green100: '#D1FBF4',

  // --- Neutrals ---
  white: '#ffffff',
  gray50:  '#f8fafc',
  gray200: '#e2e8f0',
  gray500: '#64748b',
  gray800: '#1e293b',
  gray950: '#020617',

  // --- Semantic accent ---
  amber:   'oklch(75% 0.16 75)',
  red:     'oklch(55% 0.22 25)',
  sky:     'oklch(65% 0.18 240)',
  emerald: '#00796C',
} as const;

// ─── Semantic Aliases ────────────────────────────────────────────────────────

/** Maps design intent to raw palette values. */
export const semanticColors = {
  /** Light-theme primary */
  primaryLight: '#00796C',
  /** Light-theme primary content (text on primary) */
  primaryLightContent: '#ffffff',

  /** Dark-theme primary */
  primaryDark: '#00796C',
  /** Dark-theme primary content */
  primaryDarkContent: '#ffffff',

  accent:  colors.amber,
  error:   colors.red,
  success: '#00796C',
  info:    colors.sky,
} as const;

// ─── Typography ──────────────────────────────────────────────────────────────

export const fonts = {
  sans: "'Outfit', sans-serif",
} as const;

// ─── Border Radius ───────────────────────────────────────────────────────────

export const radii = {
  /** Pill-shaped buttons (mirrors the !important override in index.css) */
  btn: '9999px',
  card: '1rem',
  input: '0.75rem',
} as const;
