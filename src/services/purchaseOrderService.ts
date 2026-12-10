import apiClient from './apiClient';

export const purchaseOrderService = {
  getAll: async (params?: any) => {
    const res = await apiClient.get<any>('/purchases/orders', { params });
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  getOne: async (id: string) => {
    const res = await apiClient.get<any>(`/purchases/orders/${id}`);
    return res.data?.data ?? res.data;
  },

  create: async (payload: any) => {
    const res = await apiClient.post<any>('/purchases/orders', payload);
    return res.data?.data ?? res.data;
  },

  update: async (id: string, payload: any) => {
    const res = await apiClient.patch<any>(`/purchases/orders/${id}`, payload);
    return res.data?.data ?? res.data;
  },

  remove: async (id: string) => {
    const res = await apiClient.delete<any>(`/purchases/orders/${id}`);
    return res.data?.data ?? res.data;
  },
};
