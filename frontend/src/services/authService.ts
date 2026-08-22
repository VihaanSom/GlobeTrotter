
import { apiClient } from './apiClient';
import { User } from '@/types/models';
import { mockCurrentUser } from '@/mock';

interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

export const authService = {
  login: async (credentials: any): Promise<AuthResponse> => {
    // Future real implementation:
    // const response = await apiClient.post<AuthResponse>('/auth/login', credentials);
    // return response.data;
    
    // Short-circuited Mock Return:
    return new Promise((resolve) => {
      setTimeout(() => {
        resolve({
          user: mockCurrentUser,
          accessToken: 'mock-jwt-token-12345',
          refreshToken: 'mock-refresh-token-67890'
        });
      }, 800);
    });
  },

  logout: async (): Promise<void> => {
    // await apiClient.post('/auth/logout');
    return Promise.resolve();
  }
};
