import { create } from 'zustand';

export type ToastType = 'success' | 'error' | 'info' | 'warning';

export interface ToastMessage {
  id: string;
  type: ToastType;
  message: string;
  duration?: number;
}

interface ToastState {
  toasts: ToastMessage[];
  addToast: (message: string, type?: ToastType, duration?: number) => void;
  removeToast: (id: string) => void;
  success: (message: string, duration?: number) => void;
  error: (message: string, duration?: number) => void;
  info: (message: string, duration?: number) => void;
  warning: (message: string, duration?: number) => void;
}

const genId = () => Math.random().toString(36).substring(2, 9);

export const useToastStore = create<ToastState>((set, get) => ({
  toasts: [],

  addToast: (message: string, type: ToastType = 'info', duration = 4000) => {
    const id = genId();
    const newToast: ToastMessage = { id, type, message, duration };
    set((state) => ({ toasts: [...state.toasts, newToast] }));

    if (duration > 0) {
      setTimeout(() => {
        get().removeToast(id);
      }, duration);
    }
  },

  removeToast: (id: string) => {
    set((state) => ({ toasts: state.toasts.filter((t) => t.id !== id) }));
  },

  success: (message: string, duration?: number) => get().addToast(message, 'success', duration),
  error: (message: string, duration?: number) => get().addToast(message, 'error', duration),
  info: (message: string, duration?: number) => get().addToast(message, 'info', duration),
  warning: (message: string, duration?: number) => get().addToast(message, 'warning', duration),
}));
