import React from 'react';
import { useLoadingStore } from '@/stores/loadingStore';

export const GlobalLoader: React.FC<{ forceShow?: boolean; message?: string | null }> = ({
  forceShow = false,
  message: propMessage,
}) => {
  const { isLoading, message: storeMessage } = useLoadingStore();

  const active = forceShow || isLoading;
  const activeMessage = propMessage !== undefined ? propMessage : storeMessage;

  if (!active) return null;

  return (
    <div
      className="fixed inset-0 z-[9999] flex flex-col items-center justify-center bg-base-100/60 backdrop-blur-md transition-all duration-300 animate-in fade-in"
      style={{ pointerEvents: 'all' }}
      role="status"
      aria-live="polite"
    >
      <div className="relative flex items-center justify-center w-24 h-24">
        {/* Outer morphing & rotating squircle */}
        <div className="absolute w-20 h-20 border-2 border-primary/40 bg-primary/10 animate-squircle-spin shadow-xl shadow-primary/20" />

        {/* Middle counter-rotating squircle */}
        <div className="absolute w-14 h-14 border border-primary/60 bg-primary/20 animate-squircle-reverse" />

        {/* Inner solid pulsing squircle */}
        <div className="absolute w-8 h-8 bg-primary animate-squircle-pulse shadow-md" />
      </div>

      {/* Loading text feedback */}
      {activeMessage && (
        <div className="mt-4 flex flex-col items-center gap-1 text-center">
          <span className="text-sm font-bold text-base-content tracking-tight">
            {activeMessage}
          </span>
          <span className="text-xs text-base-content/50 font-medium animate-pulse">
            Please wait a moment
          </span>
        </div>
      )}
    </div>
  );
};

export default GlobalLoader;
