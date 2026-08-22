import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';

const AuthGuard = () => {
  // Phase 1: reads from authStore which is hydrated from localStorage at init.
  // Until a real login flow exists, the store's isAuthenticated will remain true
  // as long as an accessToken is present in localStorage (or hardcoded below).
  const isAuthenticated = useAuthStore((s) => s.isAuthenticated);
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default AuthGuard;
