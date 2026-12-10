import apiClient from './apiClient';

export const slaService = {
  getAll: async (params?: any) => {
    const res = await apiClient.get<any>('/sla', { params });
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  getOne: async (id: string) => {
    const res = await apiClient.get<any>(`/sla/${id}`);
    return res.data?.data ?? res.data;
  },

  create: async (payload: any) => {
    const res = await apiClient.post<any>('/sla', payload);
    return res.data?.data ?? res.data;
  },

  update: async (id: string, payload: any) => {
    const res = await apiClient.patch<any>(`/sla/${id}`, payload);
    return res.data?.data ?? res.data;
  },

  remove: async (id: string) => {
    const res = await apiClient.delete<any>(`/sla/${id}`);
    return res.data?.data ?? res.data;
  },
};
