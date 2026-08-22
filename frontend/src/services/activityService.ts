import apiClient from './apiClient';
import { ApiResponse } from '@/types/api';
import { StopActivity } from '@/types/models';

export const activityService = {
  create: async (tripId: string, stopId: string, data: any): Promise<StopActivity> => {
    const response = await apiClient.post<ApiResponse<StopActivity>>(`/trips/${tripId}/stops/${stopId}/activities`, data);
    return response.data.data;
  },

  update: async (tripId: string, stopId: string, activityId: string, data: any): Promise<StopActivity> => {
    const response = await apiClient.patch<ApiResponse<StopActivity>>(`/trips/${tripId}/stops/${stopId}/activities/${activityId}`, data);
    return response.data.data;
  },

  delete: async (tripId: string, stopId: string, activityId: string): Promise<void> => {
    await apiClient.delete(`/trips/${tripId}/stops/${stopId}/activities/${activityId}`);
  }
};
