import apiClient from './apiClient';

export const supplierService = {
  getAll: async (params?: any) => {
    const res = await apiClient.get<any>('/suppliers', { params });
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  getOne: async (id: string) => {
    const res = await apiClient.get<any>(`/suppliers/${id}`);
    return res.data?.data ?? res.data;
  },

  create: async (payload: any) => {
    const res = await apiClient.post<any>('/suppliers', payload);
    return res.data?.data ?? res.data;
  },

  update: async (id: string, payload: any) => {
    const res = await apiClient.patch<any>(`/suppliers/${id}`, payload);
    return res.data?.data ?? res.data;
  },

  remove: async (id: string) => {
    const res = await apiClient.delete<any>(`/suppliers/${id}`);
    return res.data?.data ?? res.data;
  },
};
