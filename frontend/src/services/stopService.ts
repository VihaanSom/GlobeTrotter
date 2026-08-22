import apiClient from './apiClient';
import { ApiResponse } from '@/types/api';
import { Stop, StopWithActivities } from '@/types/models';

export const stopService = {
  create: async (tripId: string, data: any): Promise<Stop> => {
    const response = await apiClient.post<ApiResponse<Stop>>(`/trips/${tripId}/stops`, data);
    return response.data.data;
  },

  update: async (tripId: string, stopId: string, data: any): Promise<Stop> => {
    const response = await apiClient.patch<ApiResponse<Stop>>(`/trips/${tripId}/stops/${stopId}`, data);
    return response.data.data;
  },

  delete: async (tripId: string, stopId: string): Promise<void> => {
    await apiClient.delete(`/trips/${tripId}/stops/${stopId}`);
  },

  reorder: async (tripId: string, orderedIds: string[]): Promise<void> => {
    await apiClient.patch(`/trips/${tripId}/stops/reorder`, { orderedIds });
  }
};
