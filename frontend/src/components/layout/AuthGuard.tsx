import { Outlet, Navigate, useLocation } from 'react-router-dom';

const AuthGuard = () => {
  // Mock auth state for Phase 1
  const isAuthenticated = true; // Set to true to allow navigation for now
  const location = useLocation();

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default AuthGuard;
