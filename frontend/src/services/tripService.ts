
import apiClient from './apiClient';
import { TripListItem, TripDetail, StopWithActivities, Expense } from '@/types/models';

export const tripService = {
  getAll: async (): Promise<TripListItem[]> => {
    const response = await apiClient.get('/trips');
    const result = response.data?.data !== undefined ? response.data.data : response.data;
    return Array.isArray(result) ? result : [];
  },

  getById: async (id: string): Promise<TripDetail> => {
    const response = await apiClient.get(`/trips/${id}`);
    return response.data?.data !== undefined ? response.data.data : response.data;
  },

  create: async (payload: Partial<TripDetail>): Promise<TripDetail> => {
    const response = await apiClient.post('/trips', payload);
    return response.data?.data !== undefined ? response.data.data : response.data;
  },

  addStop: async (tripId: string, payload: Partial<StopWithActivities>): Promise<StopWithActivities> => {
    const response = await apiClient.post(`/trips/${tripId}/stops`, payload);
    return response.data?.data !== undefined ? response.data.data : response.data;
  },

  addExpense: async (tripId: string, payload: Partial<Expense>): Promise<Expense> => {
    const response = await apiClient.post(`/trips/${tripId}/expenses`, payload);
    return response.data?.data !== undefined ? response.data.data : response.data;
  },
};
