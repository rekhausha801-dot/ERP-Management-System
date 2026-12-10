import { apiClient } from './apiClient';

export const serviceRequestService = {
  getStats: async () => {
    try {
      const res = await apiClient.get<any>('/services/requests/dashboard/stats');
      return res.data?.data || res.data;
    } catch {
      return null;
    }
  },

  getAll: async (params?: any) => {
    try {
      const res = await apiClient.get<any>('/services/requests', { params });
      const raw = res.data?.data || res.data;
      return Array.isArray(raw?.items) ? raw.items : Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },

  create: async (payload: any) => {
    const res = await apiClient.post<any>('/services/requests', payload);
    return res.data?.data || res.data;
  },

  update: async (id: string, payload: any) => {
    const res = await apiClient.patch<any>(`/services/requests/${id}`, payload);
    return res.data?.data || res.data;
  },

  approve: async (id: string, comments?: string) => {
    const res = await apiClient.patch<any>(`/services/requests/${id}/approve`, { comments });
    return res.data?.data || res.data;
  },

  reject: async (id: string, rejectionReason: string) => {
    const res = await apiClient.patch<any>(`/services/requests/${id}/reject`, { rejectionReason });
    return res.data?.data || res.data;
  },

  requestMoreInfo: async (id: string, message: string) => {
    const res = await apiClient.patch<any>(`/services/requests/${id}/request-info`, { message });
    return res.data?.data || res.data;
  },
};

export default serviceRequestService;
