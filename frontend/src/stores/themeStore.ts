import { create } from 'zustand';

interface ThemeState {
  theme: 'cupcake' | 'night';
  toggleTheme: () => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: (localStorage.getItem('theme') as 'cupcake' | 'night') || 'cupcake',
  toggleTheme: () =>
    set((state) => {
      const newTheme = state.theme === 'cupcake' ? 'night' : 'cupcake';
      localStorage.setItem('theme', newTheme);
      document.documentElement.setAttribute('data-theme', newTheme);
      return { theme: newTheme };
    }),
}));
