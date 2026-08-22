
import apiClient from './apiClient';
import { TripListItem, TripDetail, StopWithActivities, Expense } from '@/types/models';

export const tripService = {
  getAll: async (): Promise<TripListItem[]> => {
    const response = await apiClient.get<TripListItem[]>('/trips');
    return response.data;
  },

  getById: async (id: string): Promise<TripDetail> => {
    const response = await apiClient.get<TripDetail>(`/trips/${id}`);
    return response.data;
  },

  create: async (payload: Partial<TripDetail>): Promise<TripDetail> => {
    const response = await apiClient.post<TripDetail>('/trips', payload);
    return response.data;
  },

  addStop: async (tripId: string, payload: Partial<StopWithActivities>): Promise<StopWithActivities> => {
    const response = await apiClient.post<StopWithActivities>(`/trips/${tripId}/stops`, payload);
    return response.data;
  },

  addExpense: async (tripId: string, payload: Partial<Expense>): Promise<Expense> => {
    const response = await apiClient.post<Expense>(`/trips/${tripId}/expenses`, payload);
    return response.data;
  }
};
