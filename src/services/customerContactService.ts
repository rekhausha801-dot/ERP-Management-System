import apiClient from './apiClient';

export const customerContactService = {
  async getDashboard() {
    const res = await apiClient.get('/customer-contacts/dashboard');
    return res.data?.data ?? res.data;
  },

  async list(params?: Record<string, any>) {
    const res = await apiClient.get('/customer-contacts', { params });
    return res.data?.data ?? res.data;
  },

  async getByCustomer(customerId: string) {
    const res = await apiClient.get(`/customer-contacts/customer/${customerId}`);
    return res.data?.data ?? res.data;
  },

  async create(payload: Record<string, any>) {
    const res = await apiClient.post('/customer-contacts', payload);
    return res.data?.data ?? res.data;
  },

  async update(id: string, payload: Record<string, any>) {
    const res = await apiClient.patch(`/customer-contacts/${id}`, payload);
    return res.data?.data ?? res.data;
  },

  async setPrimary(id: string) {
    const res = await apiClient.patch(`/customer-contacts/${id}/set-primary`);
    return res.data?.data ?? res.data;
  },

  async updateStatus(id: string, status: 'ACTIVE' | 'INACTIVE') {
    const res = await apiClient.patch(`/customer-contacts/${id}/status`, { status });
    return res.data?.data ?? res.data;
  },

  async remove(id: string) {
    const res = await apiClient.delete(`/customer-contacts/${id}`);
    return res.data?.data ?? res.data;
  },
};
