import apiClient from './apiClient';

export const rbacService = {
  getDashboardSummary: async () => {
    const res = await apiClient.get<any>('/rbac/dashboard-summary');
    return res.data?.data ?? res.data;
  },

  getMatrix: async () => {
    const res = await apiClient.get<any>('/rbac/matrix');
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  saveMatrix: async (items: Array<{ moduleKey: string; moduleName: string; scope?: string; role: string; permissions: string[] }>) => {
    const res = await apiClient.put<any>('/rbac/matrix', { items });
    return res.data?.data ?? res.data;
  },

  resetDefaults: async () => {
    const res = await apiClient.post<any>('/rbac/reset-defaults');
    return res.data?.data ?? res.data;
  },
};
