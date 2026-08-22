import apiClient, { ApiResponse } from './apiClient';
import { User } from '@/types/models';

export interface LoginPayload {
  email: string;
  password: string;
}

export interface SignupPayload {
  firstName: string;
  lastName: string;
  email: string;
  password: string;
  avatarUrl?: string | null;
}

export interface AuthData {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export const authService = {
  login: async (payload: LoginPayload): Promise<AuthData> => {
    const response = await apiClient.post<ApiResponse<AuthData>>('/auth/login', payload);
    return response.data.data;
  },

  signup: async (payload: SignupPayload): Promise<AuthData> => {
    const response = await apiClient.post<ApiResponse<AuthData>>('/auth/signup', payload);
    return response.data.data;
  },

  register: async (payload: SignupPayload): Promise<AuthData> => {
    return authService.signup(payload);
  },

  refresh: async (refreshToken: string): Promise<{ accessToken: string; refreshToken: string }> => {
    const response = await apiClient.post<ApiResponse<{ accessToken: string; refreshToken: string }>>('/auth/refresh', {
      refreshToken,
    });
    return response.data.data;
  },

  me: async (): Promise<User> => {
    const response = await apiClient.get<ApiResponse<User>>('/users/me');
    return response.data.data;
  },

  changePassword: async (currentPassword: string, newPassword: string): Promise<void> => {
    await apiClient.post<ApiResponse<{ message: string }>>('/auth/change-password', {
      currentPassword,
      newPassword,
    });
  },
};

export default authService;
