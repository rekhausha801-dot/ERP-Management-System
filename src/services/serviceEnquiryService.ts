import apiClient from './apiClient';

export const serviceEnquiryService = {
  async list(params?: Record<string, any>) {
    const res = await apiClient.get('/service-enquiries', { params });
    return res.data?.data ?? res.data;
  },

  async create(payload: Record<string, any>) {
    const res = await apiClient.post('/service-enquiries', payload);
    return res.data?.data ?? res.data;
  },

  async update(id: string, payload: Record<string, any>) {
    const res = await apiClient.patch(`/service-enquiries/${id}`, payload);
    return res.data?.data ?? res.data;
  },

  async assign(id: string, assignedTo: string) {
    const res = await apiClient.patch(`/service-enquiries/${id}/assign`, { assignedTo });
    return res.data?.data ?? res.data;
  },

  async approve(id: string) {
    const res = await apiClient.post(`/service-enquiries/${id}/approve`);
    return res.data?.data ?? res.data;
  },

  async reject(id: string, reason: string) {
    const res = await apiClient.post(`/service-enquiries/${id}/reject`, { reason });
    return res.data?.data ?? res.data;
  },

  async convertToServiceRequest(id: string) {
    const res = await apiClient.post(`/service-enquiries/${id}/convert-to-service-request`);
    return res.data?.data ?? res.data;
  },

  async exportEnquiries(params?: Record<string, any>, format: 'excel' | 'pdf' = 'excel') {
    const res = await apiClient.get('/service-enquiries/export', {
      params: { ...params, format },
      responseType: 'blob',
    });
    return res.data;
  },
};
