import { create } from 'zustand';

interface LoadingState {
  isLoading: boolean;
  message: string | null;
  showLoader: (message?: string) => void;
  hideLoader: () => void;
}

export const useLoadingStore = create<LoadingState>((set) => ({
  isLoading: false,
  message: null,
  showLoader: (message) => set({ isLoading: true, message: message || null }),
  hideLoader: () => set({ isLoading: false, message: null }),
}));

export default useLoadingStore;
