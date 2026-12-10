import apiClient from './apiClient';

export const serviceDashboardService = {
  async getOverview() {
    const res = await apiClient.get('/service-dashboard/overview');
    return res.data?.data ?? res.data;
  },

  async getMonthlyTickets() {
    const res = await apiClient.get('/service-dashboard/monthly-tickets');
    return res.data?.data ?? res.data;
  },

  async getTopEngineers() {
    const res = await apiClient.get('/service-dashboard/top-engineers');
    return res.data?.data ?? res.data;
  },

  async listWorkOrders(params?: Record<string, any>) {
    const res = await apiClient.get('/service-work-orders', { params });
    return res.data?.data ?? res.data;
  },

  async assignTechnician(id: string, technicianId: string) {
    const res = await apiClient.patch(`/service-work-orders/${id}/assign-technician`, { technicianId });
    return res.data?.data ?? res.data;
  },

  async acceptWorkOrder(id: string) {
    const res = await apiClient.patch(`/service-work-orders/${id}/accept`);
    return res.data?.data ?? res.data;
  },

  async startWorkOrder(id: string) {
    const res = await apiClient.patch(`/service-work-orders/${id}/start`);
    return res.data?.data ?? res.data;
  },

  async completeWorkOrder(id: string) {
    const res = await apiClient.patch(`/service-work-orders/${id}/complete`);
    return res.data?.data ?? res.data;
  },
};
