import React, { useState } from 'react';
import { GearSixIcon, MoonIcon, SunIcon, TranslateIcon, TrashIcon } from '@phosphor-icons/react';
import { useThemeStore } from '@/stores/themeStore';
import { useToastStore } from '@/stores/toastStore';

interface PreferencesSectionProps {
  onOpenDeleteAccount: () => void;
}

const LANGUAGES = [
  { code: 'en', label: 'English (US)' },
  { code: 'es', label: 'Español' },
  { code: 'fr', label: 'Français' },
  { code: 'de', label: 'Deutsch' },
  { code: 'hi', label: 'हिन्दी (Hindi)' },
  { code: 'ja', label: '日本語 (Japanese)' },
];

export const PreferencesSection: React.FC<PreferencesSectionProps> = ({ onOpenDeleteAccount }) => {
  const { theme, toggleTheme } = useThemeStore();
  const { info } = useToastStore();
  const [selectedLanguage, setSelectedLanguage] = useState('en');

  const handleLanguageChange = (langCode: string) => {
    setSelectedLanguage(langCode);
    const langObj = LANGUAGES.find((l) => l.code === langCode);
    info(`Language preference updated to ${langObj?.label || langCode}`);
  };

  return (
    <section className="flex flex-col gap-4">
      <div>
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <GearSixIcon size={24} className="text-primary" weight="duotone" />
          Settings & Preferences
        </h2>
        <p className="text-xs text-base-content/60">
          Customize your interface, regional preferences, and security settings.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Appearance Card */}
        <div className="p-6 bg-base-100 border border-base-200 rounded-3xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
                {theme === 'black' ? <MoonIcon size={22} weight="duotone" /> : <SunIcon size={22} weight="duotone" />}
              </div>
              <div>
                <h3 className="font-bold text-sm text-base-content">Theme Appearance</h3>
                <p className="text-xs text-base-content/60">
                  Current theme: <span className="capitalize font-semibold text-primary">{theme}</span>
                </p>
              </div>
            </div>
            <button onClick={toggleTheme} className="btn btn-sm btn-outline rounded-full">
              Switch to {theme === 'black' ? 'Cupcake (Light)' : 'Black (Dark)'}
            </button>
          </div>
          <p className="text-xs text-base-content/50">
            Enjoy high-contrast dark mode or soft warm cupcake light mode tailored for travel planning.
          </p>
        </div>

        {/* Language Card */}
        <div className="p-6 bg-base-100 border border-base-200 rounded-3xl shadow-sm flex flex-col justify-between">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className="p-2.5 bg-primary/10 text-primary rounded-xl">
                <TranslateIcon size={22} weight="duotone" />
              </div>
              <div>
                <h3 className="font-bold text-sm text-base-content">Language & Region</h3>
                <p className="text-xs text-base-content/60">Select your preferred app language</p>
              </div>
            </div>
            <select
              value={selectedLanguage}
              onChange={(e) => handleLanguageChange(e.target.value)}
              className="select select-sm select-bordered rounded-xl"
            >
              {LANGUAGES.map((lang) => (
                <option key={lang.code} value={lang.code}>
                  {lang.label}
                </option>
              ))}
            </select>
          </div>
          <p className="text-xs text-base-content/50">
            Itinerary notes, city names, and dates will format according to your regional locale.
          </p>
        </div>

        {/* Danger Zone */}
        <div className="p-6 bg-error/5 border border-error/20 rounded-3xl md:col-span-2 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h3 className="font-bold text-sm text-error flex items-center gap-2">
              <TrashIcon size={18} weight="bold" /> Danger Zone
            </h3>
            <p className="text-xs text-base-content/70 mt-1 max-w-lg">
              Permanently delete your user account and all personal itineraries, stops, activities, expenses, and saved places.
            </p>
          </div>
          <button
            onClick={onOpenDeleteAccount}
            className="btn btn-sm btn-error btn-outline rounded-full shrink-0"
          >
            Delete Account
          </button>
        </div>
      </div>
    </section>
  );
};

export default PreferencesSection;
