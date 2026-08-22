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
export type ThemeName = 'cupcake' | 'night';

export const THEMES = {
  LIGHT: 'cupcake' as ThemeName,
  DARK: 'night' as ThemeName,
} as const;

/** Theme applied when the user has no stored preference. */
export const DEFAULT_THEME: ThemeName = THEMES.LIGHT;

/** Theme applied when OS reports a dark-mode preference. */
export const DARK_THEME: ThemeName = THEMES.DARK;

// ─── Color Palette ───────────────────────────────────────────────────────────
//
// These are the oklch values injected into DaisyUI via index.css.
// Keeping them here means the CSS and any runtime logic stay in sync.

export const colors = {
  // --- Green scale (primary brand, dark → light) ---
  /** Deep forest green – focus rings, pressed state */
  green900: 'oklch(28% 0.09 161)',
  /** Dark forest green – hover state */
  green800: 'oklch(32% 0.09 161)',
  /** Forest green – light-theme primary (used in cupcake override) */
  green700: 'oklch(36% 0.09 161)',
  /** Medium forest green */
  green600: 'oklch(43% 0.09 161)',
  /** Dark-theme primary (used in night override) */
  green500: 'oklch(55% 0.10 161)',
  /** Sage green – badges, subtle accents */
  green400: 'oklch(65% 0.09 161)',
  /** Light sage – tinted surfaces, hover overlays */
  green300: 'oklch(75% 0.08 161)',
  /** Pale green – very subtle tints */
  green200: 'oklch(85% 0.05 161)',
  /** Near-white green – lightest surface tint */
  green100: 'oklch(95% 0.02 161)',

  // --- Neutrals ---
  white: 'oklch(100% 0 0)',
  gray50:  'oklch(97% 0.005 161)',
  gray200: 'oklch(88% 0.01 161)',
  gray500: 'oklch(55% 0.01 161)',
  gray800: 'oklch(20% 0.015 161)',
  gray950: 'oklch(10% 0.015 161)',

  // --- Semantic accent (from DaisyUI cupcake/night — kept for reference) ---
  amber:   'oklch(75% 0.16 75)',
  red:     'oklch(55% 0.22 25)',
  sky:     'oklch(65% 0.18 240)',
  emerald: 'oklch(55% 0.16 142)',
} as const;

// ─── Semantic Aliases ────────────────────────────────────────────────────────

/** Maps design intent to raw palette values. */
export const semanticColors = {
  /** Light-theme primary – forest green */
  primaryLight: colors.green700,
  /** Light-theme primary content (text on primary) */
  primaryLightContent: 'oklch(98% 0.01 161)',

  /** Dark-theme primary – brighter sage green */
  primaryDark: colors.green500,
  /** Dark-theme primary content */
  primaryDarkContent: 'oklch(10% 0.03 161)',

  accent:  colors.amber,
  error:   colors.red,
  success: colors.emerald,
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
