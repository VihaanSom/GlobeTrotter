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
    const response = await apiClient.post('/auth/login', payload);
    return response.data?.data !== undefined ? response.data.data : response.data;
  },

  signup: async (payload: SignupPayload): Promise<AuthResponse> => {
    const response = await apiClient.post('/auth/signup', payload);
    return response.data?.data !== undefined ? response.data.data : response.data;
  },

  register: async (payload: SignupPayload): Promise<AuthResponse> => {
    return authService.signup(payload);
  },

  me: async (): Promise<User> => {
    const response = await apiClient.get('/auth/me');
    return response.data?.data !== undefined ? response.data.data : response.data;
  },
};
