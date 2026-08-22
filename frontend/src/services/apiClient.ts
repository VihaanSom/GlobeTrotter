
import axios from 'axios';
import { useAuthStore } from '@/stores/authStore';

// Create a configured axios instance for the future backend
export const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8080/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to attach JWT token
apiClient.interceptors.request.use(
  (config) => {
    const token = useAuthStore.getState().accessToken;
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor to handle 401s (token refresh logic would go here)
apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Future: handle token refresh or logout
      console.warn('Unauthorized access. Please log in again.');
      useAuthStore.getState().logout();
    }
    return Promise.reject(error);
  }
);
