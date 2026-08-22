import { create } from 'zustand';
import type { TripDetail } from '@/types/models';

interface UIState {
  isTripDetailModalOpen: boolean;
  tripDetailModalData: TripDetail | null;
  isMobileSidebarOpen: boolean;

  openTripDetailModal: (trip: TripDetail) => void;
  closeTripDetailModal: () => void;
  toggleMobileSidebar: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  isTripDetailModalOpen: false,
  tripDetailModalData: null,
  isMobileSidebarOpen: false,

  openTripDetailModal: (trip) => set({ isTripDetailModalOpen: true, tripDetailModalData: trip }),
  closeTripDetailModal: () => set({ isTripDetailModalOpen: false, tripDetailModalData: null }),
  toggleMobileSidebar: () => set((state) => ({ isMobileSidebarOpen: !state.isMobileSidebarOpen })),
}));
