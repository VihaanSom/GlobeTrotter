import apiClient from './apiClient';
import { PlacePrediction, Place } from '@/types/models';

interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
}

export const placesService = {
  autocomplete: async (input: string, types?: string): Promise<PlacePrediction[]> => {
    const params = new URLSearchParams({ input });
    if (types) params.append('types', types);
    
    const response = await apiClient.get<ApiResponse<PlacePrediction[]>>(`/places/autocomplete?${params.toString()}`);
    return response.data.data;
  },

  searchPlaces: async (q: string): Promise<Place[]> => {
    const params = new URLSearchParams({ q });
    const response = await apiClient.get<ApiResponse<Place[]>>(`/places/search?${params.toString()}`);
    return response.data.data;
  },

  getPlaceDetails: async (googlePlaceId: string): Promise<Place> => {
    const response = await apiClient.get<ApiResponse<Place>>(`/places/${googlePlaceId}`);
    return response.data.data;
  },

  getNearby: async (placeId: string, type?: string, radius?: number): Promise<Place[]> => {
    const params = new URLSearchParams({ placeId });
    if (type) params.append('type', type);
    if (radius) params.append('radius', radius.toString());
    
    const response = await apiClient.get<ApiResponse<Place[]>>(`/places/nearby?${params.toString()}`);
    return response.data.data;
  },

  getPhotoUrl: (photoRef: string, maxWidth: number = 800): string => {
    return `${apiClient.defaults.baseURL}/places/photo?photoRef=${encodeURIComponent(photoRef)}&maxWidth=${maxWidth}`;
  }
};
