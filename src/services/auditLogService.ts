import apiClient from './apiClient';

export const auditLogService = {
  async getDashboardSummary(params?: Record<string, any>) {
    const res = await apiClient.get('/audit-logs/dashboard-summary', { params });
    return res.data?.data ?? res.data;
  },

  async list(params?: Record<string, any>) {
    const res = await apiClient.get('/audit-logs', { params });
    return res.data?.data ?? res.data;
  },

  async getById(id: string) {
    const res = await apiClient.get(`/audit-logs/${id}`);
    return res.data?.data ?? res.data;
  },

  async getHistory(id: string) {
    const res = await apiClient.get(`/audit-logs/${id}/history`);
    return res.data?.data ?? res.data;
  },

  async exportLogs(params?: Record<string, any>, format: 'CSV' | 'PDF' = 'CSV') {
    const res = await apiClient.get('/audit-logs/export', {
      params: { ...params, format },
      responseType: 'blob',
    });
    return res.data;
  },
};
