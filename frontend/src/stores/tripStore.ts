import { create } from 'zustand';
import type { 
  TripDetail, TripListItem, SharedTripListItem,
  StopWithActivities, Stop, StopActivity, Expense
} from '@/types/models';

interface TripState {
  activeTrip: TripDetail | null;
  myTrips: TripListItem[];
  sharedTrips: SharedTripListItem[];
  
  isLoadingTrips: boolean;
  isLoadingActiveTrip: boolean;

  setActiveTrip: (trip: TripDetail) => void;
  clearActiveTrip: () => void;
  setMyTrips: (trips: TripListItem[]) => void;
  setSharedTrips: (trips: SharedTripListItem[]) => void;
  
  addStop: (stop: StopWithActivities) => void;
  updateStop: (stopId: string, data: Partial<Stop>) => void;
  removeStop: (stopId: string) => void;
  reorderStops: (orderedIds: string[]) => void;
  
  addActivity: (stopId: string, activity: StopActivity) => void;
  updateActivity: (stopId: string, activityId: string, data: Partial<StopActivity>) => void;
  removeActivity: (stopId: string, activityId: string) => void;

  addExpense: (expense: Expense) => void;
  updateExpense: (expenseId: string, data: Partial<Expense>) => void;
  removeExpense: (expenseId: string) => void;

  setIsLoadingTrips: (loading: boolean) => void;
  setIsLoadingActiveTrip: (loading: boolean) => void;
}

export const useTripStore = create<TripState>((set) => ({
  activeTrip: null,
  myTrips: [],
  sharedTrips: [],
  isLoadingTrips: false,
  isLoadingActiveTrip: false,

  setActiveTrip: (trip) => set({ activeTrip: trip }),
  clearActiveTrip: () => set({ activeTrip: null }),
  setMyTrips: (trips) => set({ myTrips: trips }),
  setSharedTrips: (trips) => set({ sharedTrips: trips }),

  addStop: (stop) => set((state) => {
    if (!state.activeTrip) return state;
    return {
      activeTrip: {
        ...state.activeTrip,
        stops: [...state.activeTrip.stops, stop]
      }
    };
  }),

  updateStop: (stopId, data) => set((state) => {
    if (!state.activeTrip) return state;
    return {
      activeTrip: {
        ...state.activeTrip,
        stops: state.activeTrip.stops.map(s => s.id === stopId ? { ...s, ...data } : s)
      }
    };
  }),

  removeStop: (stopId) => set((state) => {
    if (!state.activeTrip) return state;
    return {
      activeTrip: {
        ...state.activeTrip,
        stops: state.activeTrip.stops.filter(s => s.id !== stopId)
      }
    };
  }),

  reorderStops: (orderedIds) => set((state) => {
    if (!state.activeTrip) return state;
    const sortedStops = [...state.activeTrip.stops].sort(
      (a, b) => orderedIds.indexOf(a.id) - orderedIds.indexOf(b.id)
    );
    return {
      activeTrip: { ...state.activeTrip, stops: sortedStops }
    };
  }),

  addActivity: (stopId, activity) => set((state) => {
    if (!state.activeTrip) return state;
    return {
      activeTrip: {
        ...state.activeTrip,
        stops: state.activeTrip.stops.map(s => 
          s.id === stopId 
            ? { ...s, stopActivities: [...s.stopActivities, activity] } 
            : s
        )
      }
    };
  }),

  updateActivity: (stopId, activityId, data) => set((state) => {
    if (!state.activeTrip) return state;
    return {
      activeTrip: {
        ...state.activeTrip,
        stops: state.activeTrip.stops.map(s => 
          s.id === stopId 
            ? {
                ...s,
                stopActivities: s.stopActivities.map(a => a.id === activityId ? { ...a, ...data } : a)
              }
            : s
        )
      }
    };
  }),

  removeActivity: (stopId, activityId) => set((state) => {
    if (!state.activeTrip) return state;
    return {
      activeTrip: {
        ...state.activeTrip,
        stops: state.activeTrip.stops.map(s => 
          s.id === stopId 
            ? {
                ...s,
                stopActivities: s.stopActivities.filter(a => a.id !== activityId)
              }
            : s
        )
      }
    };
  }),

  addExpense: (expense) => set((state) => {
    if (!state.activeTrip) return state;
    return {
      activeTrip: {
        ...state.activeTrip,
        expenses: [...(state.activeTrip.expenses || []), expense]
      }
    };
  }),

  updateExpense: (expenseId, data) => set((state) => {
    if (!state.activeTrip) return state;
    return {
      activeTrip: {
        ...state.activeTrip,
        expenses: (state.activeTrip.expenses || []).map(e => e.id === expenseId ? { ...e, ...data } : e)
      }
    };
  }),

  removeExpense: (expenseId) => set((state) => {
    if (!state.activeTrip) return state;
    return {
      activeTrip: {
        ...state.activeTrip,
        expenses: (state.activeTrip.expenses || []).filter(e => e.id !== expenseId)
      }
    };
  }),

  setIsLoadingTrips: (loading) => set({ isLoadingTrips: loading }),
  setIsLoadingActiveTrip: (loading) => set({ isLoadingActiveTrip: loading }),
}));
