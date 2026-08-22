import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { Role } from '@/types/models';
import { useToastStore } from '@/stores/toastStore';
import GlobalLoader from '@/components/ui/GlobalLoader';

const AdminGuard: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const isLoading = useAuthStore((s) => s.isLoading);
  const warning = useToastStore((s) => s.warning);

  if (!isInitialized || isLoading) {
    return <GlobalLoader forceShow={true} message="Verifying admin credentials..." />;
  }

  const isAdmin = user?.role === Role.ADMIN || (user?.role as string) === 'ADMIN';

  if (!user || !isAdmin) {
    warning('Access restricted. Administrator privileges required.');
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default AdminGuard;
