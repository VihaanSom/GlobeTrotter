import apiClient from './apiClient';
import { TripListItem, TripDetail, TripStatus, TripVisibility } from '@/types/models';
import { CreateTripRequest, UpdateTripRequest } from '@/types/api';

// Define the standard backend envelope type for extraction
interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta?: any;
}

export const tripService = {
  getAll: async (params?: { limit?: number; status?: string }): Promise<TripListItem[]> => {
    const query = new URLSearchParams();
    if (params?.limit) query.append('limit', params.limit.toString());
    if (params?.status) query.append('status', params.status);
    
    const response = await apiClient.get<ApiResponse<TripListItem[]>>(`/trips?${query.toString()}`);
    return response.data.data;
  },

  getTrip: async (id: string): Promise<TripDetail> => {
    const response = await apiClient.get<ApiResponse<TripDetail>>(`/trips/${id}`);
    return response.data.data;
  },

  getSharedWithMe: async (params?: { limit?: number; page?: number }): Promise<any[]> => {
    // Note: The backend route for this might be in sharing.routes.ts, 
    // but the spec mentioned /trips/shared-with-me for Dev B. 
    // If it doesn't exist yet, we'll try it.
    const response = await apiClient.get<ApiResponse<any[]>>('/trips/shared-with-me', { params });
    return response.data.data;
  },

  getById: async (id: string): Promise<TripDetail> => {
    const response = await apiClient.get<ApiResponse<TripDetail>>(`/trips/${id}`);
    return response.data.data;
  },

  create: async (payload: CreateTripRequest): Promise<TripDetail> => {
    const response = await apiClient.post<ApiResponse<TripDetail>>('/trips', payload);
    return response.data.data;
  },

  update: async (id: string, payload: UpdateTripRequest): Promise<TripDetail> => {
    const response = await apiClient.patch<ApiResponse<TripDetail>>(`/trips/${id}`, payload);
    return response.data.data;
  },

  deleteTrip: async (id: string): Promise<void> => {
    await apiClient.delete(`/trips/${id}`);
  },

  updateStatus: async (id: string, status: TripStatus): Promise<TripDetail> => {
    const response = await apiClient.patch<ApiResponse<TripDetail>>(`/trips/${id}/status`, { status });
    return response.data.data;
  },

  updateVisibility: async (id: string, visibility: TripVisibility): Promise<TripDetail> => {
    const response = await apiClient.patch<ApiResponse<TripDetail>>(`/trips/${id}/visibility`, { visibility });
    return response.data.data;
  }
};
