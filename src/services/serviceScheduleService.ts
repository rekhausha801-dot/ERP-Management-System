import { apiClient } from './apiClient';

export const serviceScheduleService = {
  getAll: async () => {
    try {
      const res = await apiClient.get<any>('/service-schedules');
      const raw = res.data?.data || res.data;
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },

  getDashboardSummary: async () => {
    try {
      const res = await apiClient.get<any>('/service-schedules/dashboard-summary');
      return res.data?.data || res.data;
    } catch {
      return null;
    }
  },

  getCalendar: async () => {
    try {
      const res = await apiClient.get<any>('/service-schedules/calendar');
      const raw = res.data?.data || res.data;
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },

  getMySchedule: async () => {
    try {
      const res = await apiClient.get<any>('/service-schedules/my-schedule');
      const raw = res.data?.data || res.data;
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },

  create: async (payload: any) => {
    const res = await apiClient.post<any>('/service-schedules', payload);
    return res.data?.data || res.data;
  },

  update: async (id: string, payload: any) => {
    const res = await apiClient.patch<any>(`/service-schedules/${id}`, payload);
    return res.data?.data || res.data;
  },

  reschedule: async (id: string, payload: any) => {
    const res = await apiClient.patch<any>(`/service-schedules/${id}/reschedule`, payload);
    return res.data?.data || res.data;
  },

  cancel: async (id: string) => {
    const res = await apiClient.patch<any>(`/service-schedules/${id}/cancel`, {});
    return res.data?.data || res.data;
  },
};
