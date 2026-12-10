import { apiClient } from './apiClient';

export const quotationService = {
  getDashboardSummary: async () => {
    try {
      const res = await apiClient.get<any>('/sales/quotations/dashboard-summary');
      return res.data?.data || res.data;
    } catch {
      return null;
    }
  },

  getAll: async (params?: any) => {
    try {
      const res = await apiClient.get<any>('/sales/quotations', { params });
      const raw = res.data?.data || res.data;
      return Array.isArray(raw?.items) ? raw.items : Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },

  getById: async (id: string) => {
    const res = await apiClient.get<any>(`/sales/quotations/${id}`);
    return res.data?.data || res.data;
  },

  create: async (payload: any) => {
    const res = await apiClient.post<any>('/sales/quotations', payload);
    return res.data?.data || res.data;
  },

  send: async (id: string) => {
    const res = await apiClient.patch<any>(`/sales/quotations/${id}/send`, {});
    return res.data?.data || res.data;
  },

  approve: async (id: string) => {
    const res = await apiClient.patch<any>(`/sales/quotations/${id}/approve`, {});
    return res.data?.data || res.data;
  },

  reject: async (id: string) => {
    const res = await apiClient.patch<any>(`/sales/quotations/${id}/reject`, {});
    return res.data?.data || res.data;
  },

  createServiceOrder: async (id: string) => {
    const res = await apiClient.post<any>(`/sales/quotations/${id}/create-service-order`, {});
    return res.data?.data || res.data;
  },

  remove: async (id: string) => {
    const res = await apiClient.delete<any>(`/sales/quotations/${id}`);
    return res.data?.data || res.data;
  },
};
