import apiClient from './apiClient';

export const reportsService = {
  async getDashboardSummary(params?: Record<string, any>) {
    const res = await apiClient.get('/reports/dashboard-summary', { params });
    return res.data?.data ?? res.data;
  },

  async getServiceIncome(params?: Record<string, any>) {
    const res = await apiClient.get('/reports/service-income', { params });
    return res.data?.data ?? res.data;
  },

  async getExpenses(params?: Record<string, any>) {
    const res = await apiClient.get('/reports/expenses', { params });
    return res.data?.data ?? res.data;
  },

  async getPayments(params?: Record<string, any>) {
    const res = await apiClient.get('/reports/payments', { params });
    return res.data?.data ?? res.data;
  },

  async getPendingPayments(params?: Record<string, any>) {
    const res = await apiClient.get('/reports/pending-payments', { params });
    return res.data?.data ?? res.data;
  },

  async getProfitLoss(params?: Record<string, any>) {
    const res = await apiClient.get('/reports/profit-loss', { params });
    return res.data?.data ?? res.data;
  },

  async getGst(params?: Record<string, any>) {
    const res = await apiClient.get('/reports/gst', { params });
    return res.data?.data ?? res.data;
  },

  async getFilters() {
    const res = await apiClient.get('/reports/filters');
    return res.data?.data ?? res.data;
  },

  async exportReport(
    reportType: 'service-income' | 'expenses' | 'payments' | 'pending-payments' | 'profit-loss' | 'gst',
    params?: Record<string, any>,
  ) {
    const res = await apiClient.get(`/reports/${reportType}/export`, {
      params,
      responseType: 'blob',
    });
    return res.data;
  },
};
