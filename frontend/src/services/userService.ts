import apiClient, { ApiResponse } from './apiClient';
import { User, SavedPlace } from '@/types/models';

export interface UpdateUserPayload {
  firstName?: string;
  lastName?: string;
  avatarUrl?: string | null;
}

export interface SavePlacePayload {
  googlePlaceId: string;
}

export const userService = {
  getMe: async (): Promise<User> => {
    const response = await apiClient.get<ApiResponse<User>>('/users/me');
    return response.data.data;
  },

  updateMe: async (payload: UpdateUserPayload): Promise<User> => {
    const response = await apiClient.patch<ApiResponse<User>>('/users/me', payload);
    return response.data.data;
  },

  deleteMe: async (): Promise<void> => {
    await apiClient.delete('/users/me');
  },

  getSavedPlaces: async (): Promise<SavedPlace[]> => {
    const response = await apiClient.get<ApiResponse<SavedPlace[]>>('/users/me/saved-places');
    return response.data.data;
  },

  savePlace: async (payload: SavePlacePayload): Promise<SavedPlace> => {
    const response = await apiClient.post<ApiResponse<SavedPlace>>('/users/me/saved-places', payload);
    return response.data.data;
  },

  deleteSavedPlace: async (placeId: string): Promise<void> => {
    await apiClient.delete(`/users/me/saved-places/${placeId}`);
  },
};

export default userService;
