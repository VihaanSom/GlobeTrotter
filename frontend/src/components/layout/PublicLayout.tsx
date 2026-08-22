import { Outlet, Link } from 'react-router-dom';
import { GlobeHemisphereWestIcon } from '@phosphor-icons/react';
import ThemeToggle from '@/components/shared/ThemeToggle';

const PublicLayout = () => {
  return (
    <div className="min-h-screen bg-base-200 flex flex-col">
      {/* Top bar for public pages with brand & theme toggle */}
      <header className="w-full flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <Link to="/" className="flex items-center gap-2 text-primary hover:opacity-90 transition-opacity">
          <GlobeHemisphereWestIcon weight="duotone" size={32} />
          <span className="font-bold text-lg text-base-content">GlobeTrotter</span>
        </Link>
        <div className="flex items-center gap-3">
          <ThemeToggle />
        </div>
      </header>

      {/* Main page content */}
      <main className="flex-1 flex flex-col">
        <Outlet />
      </main>
    </div>
  );
};

export default PublicLayout;
