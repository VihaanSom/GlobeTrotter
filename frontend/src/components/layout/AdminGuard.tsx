import { Outlet, Navigate } from 'react-router-dom';

const AdminGuard = () => {
  // Mock admin state for Phase 1
  const isAdmin = true;

  if (!isAdmin) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default AdminGuard;
