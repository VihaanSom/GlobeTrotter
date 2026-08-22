
import { apiClient } from './apiClient';
import { TripDetail, TripListItem } from '@/types/models';
import { mockTrips, mockTokyoTripDetail } from '@/mock';

export const tripService = {
  getMyTrips: async (): Promise<TripListItem[]> => {
    // Future real implementation:
    // const response = await apiClient.get<TripListItem[]>('/trips');
    // return response.data;
    
    return Promise.resolve(mockTrips);
  },

  getTripDetail: async (tripId: string): Promise<TripDetail> => {
    // const response = await apiClient.get<TripDetail>(`/trips/${tripId}`);
    // return response.data;
    
    return Promise.resolve(mockTokyoTripDetail);
  },

  createTrip: async (tripData: Partial<TripDetail>): Promise<TripDetail> => {
    // const response = await apiClient.post<TripDetail>('/trips', tripData);
    // return response.data;
    
    return Promise.resolve(mockTokyoTripDetail);
  }
};
