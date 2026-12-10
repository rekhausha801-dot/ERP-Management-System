import apiClient from './apiClient';

export const warrantyService = {
  getAll: async (params?: { status?: string; search?: string }) => {
    const res = await apiClient.get<any>('/warranty-claims', { params });
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  getOne: async (id: string) => {
    const res = await apiClient.get<any>(`/warranty-claims/${id}`);
    return res.data?.data ?? res.data;
  },

  create: async (payload: any) => {
    const res = await apiClient.post<any>('/warranty-claims', payload);
    return res.data?.data ?? res.data;
  },

  updateStatus: async (id: string, status: string, remarks?: string) => {
    const res = await apiClient.patch<any>(`/warranty-claims/${id}/status`, { status, remarks });
    return res.data?.data ?? res.data;
  },

  approve: async (id: string, remarks?: string) => {
    const res = await apiClient.post<any>(`/warranty-claims/${id}/approve`, { remarks });
    return res.data?.data ?? res.data;
  },

  reject: async (id: string, remarks?: string) => {
    const res = await apiClient.post<any>(`/warranty-claims/${id}/reject`, { remarks });
    return res.data?.data ?? res.data;
  },

  assignTechnician: async (id: string, payload: { technicianId: string; technicianName?: string; createWorkOrder?: boolean; remarks?: string }) => {
    const res = await apiClient.post<any>(`/warranty-claims/${id}/assign-technician`, payload);
    return res.data?.data ?? res.data;
  },

  getHistory: async (id: string) => {
    const res = await apiClient.get<any>(`/warranty-claims/${id}/history`);
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  getDashboardSummary: async () => {
    const res = await apiClient.get<any>('/warranty-claims/dashboard-summary');
    return res.data?.data ?? res.data;
  },

  // Warranties
  getAllWarranties: async (params?: { status?: string; search?: string }) => {
    const res = await apiClient.get<any>('/warranties', { params });
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  getWarrantyById: async (id: string) => {
    const res = await apiClient.get<any>(`/warranties/${id}`);
    return res.data?.data ?? res.data;
  },

  createWarranty: async (payload: any) => {
    const res = await apiClient.post<any>('/warranties', payload);
    return res.data?.data ?? res.data;
  },

  updateWarranty: async (id: string, payload: any) => {
    const res = await apiClient.patch<any>(`/warranties/${id}`, payload);
    return res.data?.data ?? res.data;
  },

  deleteWarranty: async (id: string) => {
    const res = await apiClient.delete<any>(`/warranties/${id}`);
    return res.data?.data ?? res.data;
  },

  getCustomerWarranties: async (customerId: string) => {
    const res = await apiClient.get<any>(`/warranties/customer/${customerId}`);
    const raw = res.data?.data ?? res.data;
    return Array.isArray(raw) ? raw : [];
  },

  checkCoverage: async (params: { customerId?: string; serialNumber?: string; serviceOrderId?: string }) => {
    const res = await apiClient.get<any>('/warranties/check-coverage', { params });
    return res.data?.data ?? res.data;
  },

  getWarrantyDashboardSummary: async () => {
    const res = await apiClient.get<any>('/warranties/dashboard-summary');
    return res.data?.data ?? res.data;
  },
};
