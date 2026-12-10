import apiClient from './apiClient';

export const expenseService = {
  getAll: async (params?: any) => {
    const res = await apiClient.get<any>('/expenses', { params });
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  getOne: async (id: string) => {
    const res = await apiClient.get<any>(`/expenses/${id}`);
    return res.data?.data ?? res.data;
  },

  create: async (payload: any) => {
    const res = await apiClient.post<any>('/expenses', payload);
    return res.data?.data ?? res.data;
  },

  update: async (id: string, payload: any) => {
    const res = await apiClient.patch<any>(`/expenses/${id}`, payload);
    return res.data?.data ?? res.data;
  },
};

