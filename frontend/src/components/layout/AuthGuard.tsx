import React from 'react';
import { Outlet, Navigate, useLocation } from 'react-router-dom';
import { useAuthStore } from '@/stores/authStore';

const AuthGuard: React.FC = () => {
  const { isAuthenticated, isInitialized, isLoading } = useAuthStore();
  const location = useLocation();

  if (!isInitialized || isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen w-full bg-base-100">
        <div className="relative flex items-center justify-center w-24 h-24 mb-4">
          <div className="absolute w-20 h-20 border-2 border-primary/40 bg-primary/10 animate-squircle-spin shadow-xl shadow-primary/20" />
          <div className="absolute w-14 h-14 border border-primary/60 bg-primary/20 animate-squircle-reverse" />
          <div className="absolute w-8 h-8 bg-primary animate-squircle-pulse shadow-md" />
        </div>
        <p className="text-xs text-base-content/60 font-medium animate-pulse">
          Authenticating session...
        </p>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return <Outlet />;
};

export default AuthGuard;
