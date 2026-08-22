import React from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import {
  GlobeHemisphereWestIcon,
  SignOutIcon,
  UserCircleIcon,
  ShieldCheckIcon,
  CompassIcon,
  AirplaneTiltIcon,
  UsersThreeIcon,
  CalendarIcon,
  MagnifyingGlassIcon,
} from '@phosphor-icons/react';
import ThemeToggle from '../shared/ThemeToggle';
import { useAuthStore } from '@/stores/authStore';
import { Role } from '@/types/models';
import Avatar from '../ui/Avatar';
import { useToastStore } from '@/stores/toastStore';

const Navbar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuthStore();
  const { success } = useToastStore();

  const isAdmin = user?.role === Role.ADMIN;

  const handleSignOut = () => {
    logout();
    success('You have been signed out.');
    navigate('/login');
  };

  const navLinks = [
    { label: 'Explore', path: '/', icon: <CompassIcon size={18} weight="duotone" /> },
    { label: 'My Trips', path: '/trips', icon: <AirplaneTiltIcon size={18} weight="duotone" /> },
    { label: 'Calendar', path: '/calendar', icon: <CalendarIcon size={18} weight="duotone" /> },
    { label: 'Search', path: '/search', icon: <MagnifyingGlassIcon size={18} weight="duotone" /> },
    { label: 'Community', path: '/community', icon: <UsersThreeIcon size={18} weight="duotone" /> },
    ...(isAdmin
      ? [{ label: 'Admin', path: '/admin', icon: <ShieldCheckIcon size={18} weight="duotone" /> }]
      : []),
  ];

  return (
    <nav className="bg-base-100/90 backdrop-blur-md border-b border-base-200 sticky top-0 z-40">
      <div className="flex items-center justify-between px-4 sm:px-8 py-3 max-w-screen-xl mx-auto">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-2.5 text-primary group">
          <div className="p-1.5 bg-primary/10 rounded-xl group-hover:scale-105 transition-transform">
            <GlobeHemisphereWestIcon weight="duotone" size={28} />
          </div>
          <span className="font-black text-xl text-base-content tracking-tight">GlobeTrotter</span>
        </Link>

        {/* Center Nav Links */}
        <div className="hidden lg:flex items-center gap-1">
          {navLinks.map((link) => {
            const isActive =
              link.path === '/'
                ? location.pathname === '/'
                : location.pathname.startsWith(link.path);

            return (
              <Link
                key={link.path}
                to={link.path}
                className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all ${
                  isActive
                    ? 'bg-primary text-white shadow-sm'
                    : 'text-base-content/70 hover:text-base-content hover:bg-base-200/60'
                }`}
              >
                {link.icon}
                <span>{link.label}</span>
              </Link>
            );
          })}
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-3">
          <ThemeToggle />

          {/* User Profile Dropdown */}
          {user ? (
            <div className="dropdown dropdown-end">
              <div
                tabIndex={0}
                role="button"
                className="btn btn-ghost btn-circle avatar ring-2 ring-primary/20 hover:ring-primary/40 transition-all"
              >
                <Avatar src={user.avatarUrl} alt={user.firstName} size="sm" />
              </div>
              <ul
                tabIndex={0}
                className="dropdown-content menu p-2 shadow-xl bg-base-100 border border-base-200 rounded-2xl w-60 z-50 mt-2"
              >
                <li className="menu-title px-4 py-2 border-b border-base-200">
                  <div className="font-bold text-sm text-base-content truncate">
                    {user.firstName} {user.lastName}
                  </div>
                  <div className="text-[11px] text-base-content/50 font-mono truncate">{user.email}</div>
                  {isAdmin && (
                    <span className="badge badge-warning badge-xs font-bold mt-1">Admin</span>
                  )}
                </li>

                <li>
                  <Link to="/profile" className="flex items-center gap-2 py-2">
                    <UserCircleIcon size={18} /> My Profile & Settings
                  </Link>
                </li>
                <li>
                  <Link to="/trips" className="flex items-center gap-2 py-2">
                    <AirplaneTiltIcon size={18} /> My Trips
                  </Link>
                </li>
                {isAdmin && (
                  <li>
                    <Link to="/admin" className="flex items-center gap-2 py-2 text-warning font-semibold">
                      <ShieldCheckIcon size={18} /> Admin Dashboard
                    </Link>
                  </li>
                )}

                <div className="divider my-1"></div>

                <li>
                  <button
                    onClick={handleSignOut}
                    className="flex items-center gap-2 py-2 text-error hover:bg-error/10"
                  >
                    <SignOutIcon size={18} /> Sign Out
                  </button>
                </li>
              </ul>
            </div>
          ) : (
            <Link to="/login" className="btn btn-sm btn-primary rounded-full px-5 shadow-sm">
              Log In
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
