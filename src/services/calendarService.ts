import apiClient from './apiClient';

export const calendarService = {
  // Admin APIs
  async getDashboardSummary() {
    const res = await apiClient.get('/company-calendar/dashboard-summary');
    return res.data?.data ?? res.data;
  },

  async listEvents(params?: Record<string, any>) {
    const res = await apiClient.get('/company-calendar/events', { params });
    return res.data?.data ?? res.data;
  },

  async createEvent(payload: Record<string, any>) {
    const res = await apiClient.post('/company-calendar/events', payload);
    return res.data?.data ?? res.data;
  },

  async updateEvent(id: string, payload: Record<string, any>) {
    const res = await apiClient.patch(`/company-calendar/events/${id}`, payload);
    return res.data?.data ?? res.data;
  },

  async deleteEvent(id: string) {
    const res = await apiClient.delete(`/company-calendar/events/${id}`);
    return res.data?.data ?? res.data;
  },

  async exportEvents(params?: Record<string, any>, format: 'CSV' | 'PDF' = 'CSV') {
    const res = await apiClient.get('/company-calendar/events/export', {
      params: { ...params, format },
      responseType: 'blob',
    });
    return res.data;
  },

  // Employee APIs
  async getEmployeeEvents(params?: Record<string, any>) {
    const res = await apiClient.get('/employee/calendar/events', { params });
    return res.data?.data ?? res.data;
  },

  async getEmployeeUpcoming() {
    const res = await apiClient.get('/employee/calendar/upcoming');
    return res.data?.data ?? res.data;
  },

  async getEmployeeToday() {
    const res = await apiClient.get('/employee/calendar/today');
    return res.data?.data ?? res.data;
  },
};
