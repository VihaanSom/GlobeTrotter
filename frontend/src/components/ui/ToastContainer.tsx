import React from 'react';
import { useToastStore, ToastMessage } from '@/stores/toastStore';
import { CheckCircleIcon, WarningCircleIcon, InfoIcon, WarningIcon, XIcon } from '@phosphor-icons/react';

export const ToastContainer: React.FC = () => {
  const { toasts, removeToast } = useToastStore();

  if (toasts.length === 0) return null;

  const getAlertClasses = (type: ToastMessage['type']) => {
    switch (type) {
      case 'success':
        return 'alert-success text-success-content';
      case 'error':
        return 'alert-error text-error-content';
      case 'warning':
        return 'alert-warning text-warning-content';
      case 'info':
      default:
        return 'alert-info text-info-content';
    }
  };

  const getIcon = (type: ToastMessage['type']) => {
    switch (type) {
      case 'success':
        return <CheckCircleIcon weight="fill" size={20} className="shrink-0" />;
      case 'error':
        return <WarningCircleIcon weight="fill" size={20} className="shrink-0" />;
      case 'warning':
        return <WarningIcon weight="fill" size={20} className="shrink-0" />;
      case 'info':
      default:
        return <InfoIcon weight="fill" size={20} className="shrink-0" />;
    }
  };

  return (
    <div className="toast toast-top toast-end z-50 fixed top-4 right-4 flex flex-col gap-2 max-w-sm w-full pointer-events-none">
      {toasts.map((toast) => (
        <div
          key={toast.id}
          className={`alert shadow-lg pointer-events-auto rounded-2xl flex items-center justify-between py-3 px-4 transition-all duration-300 animate-in fade-in slide-in-from-top-2 ${getAlertClasses(
            toast.type
          )}`}
        >
          <div className="flex items-center gap-3 flex-1 min-w-0">
            {getIcon(toast.type)}
            <span className="text-sm font-medium leading-snug break-words">{toast.message}</span>
          </div>
          <button
            onClick={() => removeToast(toast.id)}
            className="btn btn-ghost btn-xs btn-circle opacity-70 hover:opacity-100 ml-2"
            aria-label="Dismiss notification"
          >
            <XIcon weight="bold" size={14} />
          </button>
        </div>
      ))}
    </div>
  );
};

export default ToastContainer;
