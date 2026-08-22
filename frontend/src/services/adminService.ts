
import apiClient from './apiClient';
import { AdminAnalytics } from '@/types/models';

export const adminService = {
  getAnalytics: async (): Promise<AdminAnalytics> => {
    const response = await apiClient.get<AdminAnalytics>('/admin/analytics');
    return response.data;
  }
};
