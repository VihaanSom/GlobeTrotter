import { useThemeStore } from '@/stores/themeStore';
import { THEMES } from '@/config/theme';
import { SunIcon, MoonIcon } from '@phosphor-icons/react';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === THEMES.DARK;

  return (
    <button
      className="btn btn-circle btn-ghost"
      onClick={toggleTheme}
      aria-label="Toggle Theme"
    >
      {isDark ? (
        <SunIcon weight="duotone" size={24} />
      ) : (
        <MoonIcon weight="duotone" size={24} />
      )}
    </button>
  );
};

export default ThemeToggle;
