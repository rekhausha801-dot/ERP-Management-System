import { apiClient } from './apiClient';

export const technicianService = {
  getAll: async () => {
    try {
      const res = await apiClient.get<any>('/technicians');
      const raw = res.data?.data || res.data;
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },

  getDashboardSummary: async () => {
    try {
      const res = await apiClient.get<any>('/technicians/dashboard-summary');
      return res.data?.data || res.data;
    } catch {
      return null;
    }
  },

  getAvailable: async () => {
    try {
      const res = await apiClient.get<any>('/technicians/available');
      const raw = res.data?.data || res.data;
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },

  getById: async (id: string) => {
    const res = await apiClient.get<any>(`/technicians/${id}`);
    return res.data?.data || res.data;
  },

  create: async (payload: {
    employeeId: string;
    specialization: string;
    skills?: string;
    experienceYears?: number;
    certifications?: string;
    status?: string;
  }) => {
    const res = await apiClient.post<any>('/technicians', payload);
    return res.data?.data || res.data;
  },

  update: async (id: string, payload: any) => {
    const res = await apiClient.patch<any>(`/technicians/${id}`, payload);
    return res.data?.data || res.data;
  },

  updateStatus: async (id: string, status: string) => {
    const res = await apiClient.patch<any>(`/technicians/${id}/status`, { status });
    return res.data?.data || res.data;
  },

  getWorkOrders: async (id: string) => {
    const res = await apiClient.get<any>(`/technicians/${id}/work-orders`);
    return res.data?.data || res.data;
  },

  getSchedules: async (id: string) => {
    const res = await apiClient.get<any>(`/technicians/${id}/schedules`);
    return res.data?.data || res.data;
  },

  getDailyReport: async (date?: string) => {
    try {
      const res = await apiClient.get<any>('/technicians/daily-report', { params: date ? { date } : undefined });
      const raw = res.data?.data || res.data;
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },

  getDailyPerformance: async (id: string, date?: string) => {
    const res = await apiClient.get<any>(`/technicians/${id}/daily-performance`, {
      params: date ? { date } : undefined,
    });
    return res.data?.data || res.data;
  },
};
