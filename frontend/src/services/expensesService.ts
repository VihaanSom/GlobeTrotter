import apiClient from './apiClient';
import { Expense, BudgetSummary } from '@/types/models';
import { CreateExpenseRequest, UpdateExpenseRequest, PaginationMeta } from '@/types/api';

export interface ListExpensesParams {
  category?: string;
  stopId?: string;
  page?: number;
  limit?: number;
}

export interface ListExpensesResponse {
  data: Expense[];
  meta?: PaginationMeta;
}

export const expensesService = {
  createExpense: async (tripId: string, payload: CreateExpenseRequest): Promise<Expense> => {
    const response = await apiClient.post(`/trips/${tripId}/expenses`, payload);
    return response.data?.data !== undefined ? response.data.data : response.data;
  },

  listExpenses: async (
    tripId: string,
    params?: ListExpensesParams
  ): Promise<ListExpensesResponse> => {
    const response = await apiClient.get(`/trips/${tripId}/expenses`, { params });
    if (response.data?.data !== undefined) {
      return {
        data: Array.isArray(response.data.data) ? response.data.data : [],
        meta: response.data.meta,
      };
    }
    return {
      data: Array.isArray(response.data) ? response.data : [],
    };
  },

  updateExpense: async (
    tripId: string,
    id: string,
    payload: UpdateExpenseRequest
  ): Promise<Expense> => {
    const response = await apiClient.patch(`/trips/${tripId}/expenses/${id}`, payload);
    return response.data?.data !== undefined ? response.data.data : response.data;
  },

  deleteExpense: async (tripId: string, id: string): Promise<void> => {
    await apiClient.delete(`/trips/${tripId}/expenses/${id}`);
  },

  getBudget: async (tripId: string): Promise<BudgetSummary> => {
    const response = await apiClient.get(`/trips/${tripId}/budget`);
    return response.data?.data !== undefined ? response.data.data : response.data;
  },
};

export default expensesService;
