import { useThemeStore } from '@/stores/themeStore';
import { SunIcon, MoonIcon } from '@phosphor-icons/react';

const ThemeToggle = () => {
  const { theme, toggleTheme } = useThemeStore();
  const isDark = theme === 'night';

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
