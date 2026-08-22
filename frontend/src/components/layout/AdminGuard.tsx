import React from 'react';
import { Outlet, Navigate } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';
import { Role } from '@/types/models';
import { useToastStore } from '@/stores/toastStore';

const AdminGuard: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const isInitialized = useAuthStore((s) => s.isInitialized);
  const isLoading = useAuthStore((s) => s.isLoading);
  const warning = useToastStore((s) => s.warning);

  if (!isInitialized || isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] w-full">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  const isAdmin = user?.role === Role.ADMIN;

  if (!isAdmin) {
    warning('Access restricted. Admin privileges required.');
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
};

export default AdminGuard;
