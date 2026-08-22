import apiClient from './apiClient';
import { TripShare, SharedTripListItem, TripDetail, Trip, TripVisibility } from '@/types/models';
import { CreateShareRequest, PaginationMeta } from '@/types/api';

export interface ListSharedWithMeParams {
  page?: number;
  limit?: number;
  status?: string;
  search?: string;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface ListSharedWithMeResponse {
  data: SharedTripListItem[];
  meta?: PaginationMeta;
}

export const sharingService = {
  createShare: async (tripId: string, payload: CreateShareRequest): Promise<TripShare> => {
    const response = await apiClient.post(`/trips/${tripId}/shares`, payload);
    return response.data?.data !== undefined ? response.data.data : response.data;
  },

  listShares: async (tripId: string): Promise<TripShare[]> => {
    const response = await apiClient.get(`/trips/${tripId}/shares`);
    const result = response.data?.data !== undefined ? response.data.data : response.data;
    return Array.isArray(result) ? result : [];
  },

  deleteShare: async (tripId: string, shareId: string): Promise<void> => {
    await apiClient.delete(`/trips/${tripId}/shares/${shareId}`);
  },

  getSharedWithMe: async (params?: ListSharedWithMeParams): Promise<ListSharedWithMeResponse> => {
    const response = await apiClient.get('/trips/shared-with-me', { params });
    if (response.data?.data !== undefined) {
      return {
        data: Array.isArray(response.data.data) ? response.data.data : [],
        meta: response.data.meta,
      };
    }
    return {
      data: Array.isArray(response.data) ? response.data : [],
    };
  },

  updateTripVisibility: async (
    tripId: string,
    visibility: TripVisibility
  ): Promise<Trip> => {
    const response = await apiClient.patch(`/trips/${tripId}/visibility`, { visibility });
    return response.data?.data !== undefined ? response.data.data : response.data;
  },

  getCommunityTrips: async (params?: { search?: string; page?: number; limit?: number }): Promise<{ data: TripDetail[]; meta?: PaginationMeta }> => {
    const response = await apiClient.get('/shared', { params });
    if (response.data?.data !== undefined) {
      return {
        data: Array.isArray(response.data.data) ? response.data.data : [],
        meta: response.data.meta,
      };
    }
    return {
      data: Array.isArray(response.data) ? response.data : [],
    };
  },

  getPublicTrip: async (slug: string): Promise<TripDetail> => {
    const response = await apiClient.get(`/shared/${slug}`);
    return response.data?.data !== undefined ? response.data.data : response.data;
  },

  copyPublicTrip: async (slug: string): Promise<TripDetail> => {
    const response = await apiClient.post(`/shared/${slug}/copy`);
    return response.data?.data !== undefined ? response.data.data : response.data;
  },
};

export default sharingService;
