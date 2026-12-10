import apiClient from './apiClient';

export const paymentService = {
  getAll: async (params?: any) => {
    const res = await apiClient.get<any>('/payments', { params });
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  getOne: async (id: string) => {
    const res = await apiClient.get<any>(`/payments/${id}`);
    return res.data?.data ?? res.data;
  },

  create: async (payload: any) => {
    const res = await apiClient.post<any>('/payments', payload);
    return res.data?.data ?? res.data;
  },
};
