import apiClient from './apiClient';

export const sparePartsService = {
  getDashboard: async () => {
    const res = await apiClient.get<any>('/inventory/dashboard');
    return res.data?.data ?? res.data;
  },

  getAll: async (params?: { category?: string; status?: string; search?: string }) => {
    const res = await apiClient.get<any>('/inventory/spare-parts', { params });
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  create: async (payload: any) => {
    const res = await apiClient.post<any>('/inventory/spare-parts', payload);
    return res.data?.data ?? res.data;
  },

  update: async (id: string, payload: any) => {
    const res = await apiClient.patch<any>(`/inventory/spare-parts/${id}`, payload);
    return res.data?.data ?? res.data;
  },

  remove: async (id: string) => {
    const res = await apiClient.delete<any>(`/inventory/spare-parts/${id}`);
    return res.data?.data ?? res.data;
  },

  getStockInList: async () => {
    const res = await apiClient.get<any>('/inventory/stock-in');
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  createStockIn: async (payload: any) => {
    const res = await apiClient.post<any>('/inventory/stock-in', payload);
    return res.data?.data ?? res.data;
  },

  getStockOutList: async () => {
    const res = await apiClient.get<any>('/inventory/stock-out');
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  createStockOut: async (payload: any) => {
    const res = await apiClient.post<any>('/inventory/stock-out', payload);
    return res.data?.data ?? res.data;
  },

  stockIn: async (partId: string, quantity: number) => {
    const res = await apiClient.post<any>('/inventory/stock-in', { partId, quantity });
    return res.data?.data ?? res.data;
  },

  stockOut: async (partId: string, quantity: number) => {
    const res = await apiClient.post<any>('/inventory/stock-out', { partId, quantity });
    return res.data?.data ?? res.data;
  },

  getLowStock: async () => {
    const res = await apiClient.get<any>('/inventory/low-stock');
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  getOutOfStock: async () => {
    const res = await apiClient.get<any>('/inventory/out-of-stock');
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  getServicePartsUsage: async () => {
    const res = await apiClient.get<any>('/inventory/service-parts-usage');
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  createServicePartsUsage: async (payload: any) => {
    const res = await apiClient.post<any>('/inventory/service-parts-usage', payload);
    return res.data?.data ?? res.data;
  },

  getAdjustments: async () => {
    const res = await apiClient.get<any>('/inventory/stock-adjustments');
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  createAdjustment: async (payload: any) => {
    const res = await apiClient.post<any>('/inventory/stock-adjustments', payload);
    return res.data?.data ?? res.data;
  },
};
