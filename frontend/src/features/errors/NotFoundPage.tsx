import { Link } from 'react-router-dom';
import { GlobeHemisphereWestIcon, HouseIcon } from '@phosphor-icons/react';
import ThemeToggle from '@/components/shared/ThemeToggle';
import Button from '@/components/ui/Button';

const NotFoundPage = () => {
  return (
    <div className="min-h-screen bg-base-200 flex flex-col">
      <header className="w-full flex items-center justify-between px-6 py-4 max-w-7xl mx-auto">
        <Link to="/" className="flex items-center gap-2 text-primary">
          <GlobeHemisphereWestIcon weight="duotone" size={32} />
          <span className="font-bold text-lg text-base-content">GlobeTrotter</span>
        </Link>
        <ThemeToggle />
      </header>

      <div className="flex-1 flex flex-col items-center justify-center text-center p-6">
        <div className="text-primary mb-4">
          <GlobeHemisphereWestIcon weight="duotone" size={80} />
        </div>
        <h1 className="text-6xl font-black text-primary mb-2">404</h1>
        <h2 className="text-2xl font-bold mb-4">Destination Not Found</h2>
        <p className="text-base-content/60 max-w-md mb-8">
          The page you're looking for seems to have wandered off the map. Let's get you back on track.
        </p>
        <Link to="/">
          <Button variant="primary" size="lg" className="flex items-center gap-2">
            <HouseIcon weight="bold" size={20} />
            Return to Explore
          </Button>
        </Link>
      </div>
    </div>
  );
};

export default NotFoundPage;
