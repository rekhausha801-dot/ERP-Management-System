import apiClient from './apiClient';

export interface IntegrationRecord {
  id: string;
  code: string;
  name: string;
  category: string;
  type: string;
  description?: string;
  providerName?: string;
  apiUrl?: string;
  authType?: string;
  webhookUrl?: string;
  status: string;
  lastTestStatus?: string;
  lastTestedAt?: string;
  lastExecutionStatus?: string;
  lastExecutedAt?: string;
  updatedBy: string;
  updatedAt: string;
  createdAt: string;
}

export const integrationService = {
  async getDashboardSummary() {
    const res = await apiClient.get('/integrations/dashboard-summary');
    return res.data?.data ?? res.data;
  },

  async list(params?: Record<string, any>): Promise<{ items: IntegrationRecord[]; meta: any }> {
    const res = await apiClient.get('/integrations', { params });
    return res.data?.data ?? res.data;
  },

  async getById(id: string) {
    const res = await apiClient.get(`/integrations/${id}`);
    return res.data?.data ?? res.data;
  },

  async create(payload: Record<string, any>) {
    const res = await apiClient.post('/integrations', payload);
    return res.data?.data ?? res.data;
  },

  async update(id: string, payload: Record<string, any>) {
    const res = await apiClient.patch(`/integrations/${id}`, payload);
    return res.data?.data ?? res.data;
  },

  async updateStatus(id: string, status: string, reason?: string) {
    const res = await apiClient.patch(`/integrations/${id}/status`, { status, reason });
    return res.data?.data ?? res.data;
  },

  async approve(id: string) {
    const res = await apiClient.post(`/integrations/${id}/approve`);
    return res.data?.data ?? res.data;
  },

  async reject(id: string, reason: string) {
    const res = await apiClient.post(`/integrations/${id}/reject`, { reason });
    return res.data?.data ?? res.data;
  },

  async testConnection(id: string) {
    const res = await apiClient.post(`/integrations/${id}/test-connection`);
    return res.data?.data ?? res.data;
  },

  async execute(id: string, payload?: Record<string, any>) {
    const res = await apiClient.post(`/integrations/${id}/execute`, { payload });
    return res.data?.data ?? res.data;
  },

  async remove(id: string) {
    const res = await apiClient.delete(`/integrations/${id}`);
    return res.data?.data ?? res.data;
  },
};
