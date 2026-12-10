import apiClient from './apiClient';

export const financeService = {
  getSummary: async (params?: { startDate?: string; endDate?: string }) => {
    const res = await apiClient.get<any>('/finance/summary', { params });
    return res.data?.data ?? res.data;
  },

  getDashboard: async (params?: { startDate?: string; endDate?: string }) => {
    const res = await apiClient.get<any>('/finance/summary', { params });
    return res.data?.data ?? res.data;
  },
};
