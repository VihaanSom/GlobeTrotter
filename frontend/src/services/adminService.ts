import apiClient, { ApiResponse } from './apiClient';
import { AdminAnalytics, AdminUser, Role } from '@/types/models';

export interface ListUsersParams {
  page?: number;
  limit?: number;
  search?: string;
}

export interface AdminUsersResponse {
  users: AdminUser[];
  meta: {
    page: number;
    limit: number;
    total: number;
  };
}

export const adminService = {
  getAnalytics: async (): Promise<AdminAnalytics> => {
    const response = await apiClient.get<ApiResponse<AdminAnalytics>>('/admin/analytics');
    return response.data.data;
  },

  listUsers: async (params?: ListUsersParams): Promise<AdminUsersResponse> => {
    const response = await apiClient.get<ApiResponse<AdminUser[]>>('/admin/users', {
      params,
    });
    return {
      users: response.data.data,
      meta: response.data.meta || {
        page: params?.page || 1,
        limit: params?.limit || 10,
        total: response.data.data.length,
      },
    };
  },

  updateUserRole: async (userId: string, role: Role): Promise<AdminUser> => {
    const response = await apiClient.patch<ApiResponse<AdminUser>>(`/admin/users/${userId}/role`, {
      role,
    });
    return response.data.data;
  },

  deleteUser: async (userId: string): Promise<void> => {
    await apiClient.delete(`/admin/users/${userId}`);
  },
};

export default adminService;
