import apiClient from './apiClient';
import { User } from '@/types/models';

interface LoginPayload {
  email: string;
  password?: string;
}

interface SignupPayload {
  firstName: string;
  lastName: string;
  email: string;
  password?: string;
  avatarUrl?: string;
}

interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export const authService = {
  login: async (payload: LoginPayload): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/login', payload);
    return response.data;
  },

  signup: async (payload: SignupPayload): Promise<AuthResponse> => {
    const response = await apiClient.post<AuthResponse>('/auth/signup', payload);
    return response.data;
  },

  register: async (payload: SignupPayload): Promise<AuthResponse> => {
    return authService.signup(payload);
  },

  me: async (): Promise<User> => {
    const response = await apiClient.get<User>('/auth/me');
    return response.data;
  }
};
