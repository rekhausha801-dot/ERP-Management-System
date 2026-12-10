import apiClient from './apiClient';

export const amcService = {
  getAll: async (params?: { status?: string; contractType?: string; customerId?: string; search?: string }) => {
    const res = await apiClient.get<any>('/amc-contracts', { params });
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  getOne: async (id: string) => {
    const res = await apiClient.get<any>(`/amc-contracts/${id}`);
    return res.data?.data ?? res.data;
  },

  create: async (payload: any) => {
    const res = await apiClient.post<any>('/amc-contracts', payload);
    return res.data?.data ?? res.data;
  },

  update: async (id: string, payload: any) => {
    const res = await apiClient.patch<any>(`/amc-contracts/${id}`, payload);
    return res.data?.data ?? res.data;
  },

  remove: async (id: string) => {
    const res = await apiClient.delete<any>(`/amc-contracts/${id}`);
    return res.data?.data ?? res.data;
  },

  renew: async (id: string, payload: any) => {
    const res = await apiClient.post<any>(`/amc-contracts/${id}/renew`, payload);
    return res.data?.data ?? res.data;
  },

  getDashboardSummary: async () => {
    const res = await apiClient.get<any>('/amc-contracts/dashboard-summary');
    return res.data?.data ?? res.data;
  },

  getVisits: async (contractId: string) => {
    const res = await apiClient.get<any>(`/amc-contracts/${contractId}/visits`);
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  createVisit: async (contractId: string, payload: any) => {
    const res = await apiClient.post<any>(`/amc-contracts/${contractId}/visits`, payload);
    return res.data?.data ?? res.data;
  },

  updateVisit: async (visitId: string, payload: any) => {
    const res = await apiClient.patch<any>(`/amc-visits/${visitId}`, payload);
    return res.data?.data ?? res.data;
  },
};
