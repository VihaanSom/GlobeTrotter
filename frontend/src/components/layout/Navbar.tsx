import { Link, useLocation } from 'react-router-dom';
import { GlobeHemisphereWestIcon } from '@phosphor-icons/react';
import ThemeToggle from '../shared/ThemeToggle';

const Navbar = () => {
  const location = useLocation();

  const navLinks = [
    { label: 'Explore', path: '/' },
    { label: 'My Trips', path: '/trips' },
    { label: 'Community', path: '/community' },
  ];

  return (
    <nav className="bg-base-100 border-b border-base-200 sticky top-0 z-50">
      <div className="flex items-center justify-between px-6 py-3 max-w-screen-xl mx-auto">
        <Link to="/" className="flex items-center gap-2 text-primary">
          <GlobeHemisphereWestIcon weight="duotone" size={32} />
          <span className="font-bold text-lg text-base-content">GlobeTrotter</span>
        </Link>
        <div className="flex items-center gap-6">
          <div className="hidden md:flex gap-6">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                className={`font-medium ${
                  location.pathname === link.path
                    ? 'font-bold text-primary'
                    : 'text-base-content/80 hover:text-base-content'
                }`}
              >
                {link.label}
              </Link>
            ))}
          </div>
          <ThemeToggle />
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
