import axios, { AxiosError, InternalAxiosRequestConfig } from 'axios';
import { useLoadingStore } from '@/stores/loadingStore';

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  meta?: {
    page: number;
    limit: number;
    total: number;
  };
  message?: string;
  errors?: string[];
}

const apiClient = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:3001/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

let activeMutations = 0;

// Request interceptor to attach access token and trigger global mutation loader
apiClient.interceptors.request.use(
  (config: InternalAxiosRequestConfig) => {
    const token = localStorage.getItem('accessToken');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Automatically show squircle loader on mutating network operations
    const method = config.method?.toLowerCase();
    if (method && ['post', 'patch', 'delete', 'put'].includes(method)) {
      activeMutations++;
      useLoadingStore.getState().showLoader('Processing request...');
    }

    return config;
  },
  (error) => {
    activeMutations = Math.max(0, activeMutations - 1);
    if (activeMutations === 0) {
      useLoadingStore.getState().hideLoader();
    }
    return Promise.reject(error);
  }
);

// Flag to avoid multiple concurrent refresh token calls
let isRefreshing = false;
let failedQueue: Array<{
  resolve: (value?: unknown) => void;
  reject: (reason?: unknown) => void;
}> = [];

const processQueue = (error: unknown, token: string | null = null) => {
  failedQueue.forEach((prom) => {
    if (error) {
      prom.reject(error);
    } else {
      prom.resolve(token);
    }
  });
  failedQueue = [];
};

// Response interceptor to handle token refreshes and 401s
apiClient.interceptors.response.use(
  (response) => {
    const method = response.config.method?.toLowerCase();
    if (method && ['post', 'patch', 'delete', 'put'].includes(method)) {
      activeMutations = Math.max(0, activeMutations - 1);
      if (activeMutations === 0) {
        useLoadingStore.getState().hideLoader();
      }
    }
    return response;
  },
  async (error: AxiosError<{ message?: string; errors?: string[] }>) => {
    const method = error.config?.method?.toLowerCase();
    if (method && ['post', 'patch', 'delete', 'put'].includes(method)) {
      activeMutations = Math.max(0, activeMutations - 1);
      if (activeMutations === 0) {
        useLoadingStore.getState().hideLoader();
      }
    }

    const originalRequest = error.config as InternalAxiosRequestConfig & { _retry?: boolean };

    if (error.response?.status === 401 && originalRequest && !originalRequest._retry) {
      // If the 401 is from login/signup or refresh endpoint itself, don't attempt to refresh
      if (
        originalRequest.url?.includes('/auth/login') ||
        originalRequest.url?.includes('/auth/signup') ||
        originalRequest.url?.includes('/auth/refresh')
      ) {
        return Promise.reject(error);
      }

      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) {
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.dispatchEvent(new Event('auth:unauthorized'));
        return Promise.reject(error);
      }

      if (isRefreshing) {
        return new Promise((resolve, reject) => {
          failedQueue.push({ resolve, reject });
        })
          .then((token) => {
            if (originalRequest.headers) {
              originalRequest.headers.Authorization = `Bearer ${token}`;
            }
            return apiClient(originalRequest);
          })
          .catch((err) => Promise.reject(err));
      }

      originalRequest._retry = true;
      isRefreshing = true;

      try {
        const refreshResponse = await axios.post<ApiResponse<{ accessToken: string; refreshToken: string }>>(
          `${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/auth/refresh`,
          { refreshToken }
        );

        const newAccessToken = refreshResponse.data.data.accessToken;
        const newRefreshToken = refreshResponse.data.data.refreshToken;

        localStorage.setItem('accessToken', newAccessToken);
        localStorage.setItem('refreshToken', newRefreshToken);

        if (originalRequest.headers) {
          originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        }

        processQueue(null, newAccessToken);
        return apiClient(originalRequest);
      } catch (refreshErr) {
        processQueue(refreshErr, null);
        localStorage.removeItem('accessToken');
        localStorage.removeItem('refreshToken');
        window.dispatchEvent(new Event('auth:unauthorized'));
        return Promise.reject(refreshErr);
      } finally {
        isRefreshing = false;
      }
    }

    return Promise.reject(error);
  }
);

/**
 * Helper to extract user-friendly error message from Axios errors
 */
export const getErrorMessage = (error: unknown): string => {
  if (axios.isAxiosError(error)) {
    const data = error.response?.data as { message?: string; errors?: string[] } | undefined;
    if (data?.errors && Array.isArray(data.errors) && data.errors.length > 0) {
      return data.errors.join(', ');
    }
    if (data?.message) {
      return data.message;
    }
    if (error.response?.statusText) {
      return `Error: ${error.response.status} ${error.response.statusText}`;
    }
    return error.message || 'An unexpected network error occurred';
  }
  if (error instanceof Error) {
    return error.message;
  }
  return 'An unknown error occurred';
};

export default apiClient;
