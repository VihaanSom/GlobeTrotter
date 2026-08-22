import { create } from 'zustand';
import { type ThemeName, THEMES, DEFAULT_THEME } from '@/config/theme';

interface ThemeState {
  theme: ThemeName;
  toggleTheme: () => void;
}

// Safe localStorage read — private-mode Safari throws on access
const getStoredTheme = (): ThemeName => {
  try {
    return (localStorage.getItem('theme') as ThemeName) || DEFAULT_THEME;
  } catch {
    return DEFAULT_THEME;
  }
};

const initialTheme = getStoredTheme();
if (typeof document !== 'undefined') {
  document.documentElement.setAttribute('data-theme', initialTheme);
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: initialTheme,
  toggleTheme: () =>
    set((state) => {
      const newTheme = state.theme === THEMES.LIGHT ? THEMES.DARK : THEMES.LIGHT;
      try {
        localStorage.setItem('theme', newTheme);
      } catch {
        // Ignore write failures in restricted environments
      }
      document.documentElement.setAttribute('data-theme', newTheme);
      return { theme: newTheme };
    }),
}));
