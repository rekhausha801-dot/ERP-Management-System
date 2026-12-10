import apiClient from './apiClient';

export interface NotificationConfigDto {
  id: string;
  code: string;
  name: string;
  type: string;
  description?: string;
  triggerEvent: string;
  recipientType: string;
  recipientIds: string[];
  roleIds: string[];
  deliveryChannel: string;
  emailSubject?: string;
  messageTemplate: string;
  status: 'ACTIVE' | 'INACTIVE' | 'PENDING_APPROVAL' | 'APPROVED' | 'REJECTED';
  updatedBy: string;
  updatedAt: string;
  createdAt: string;
}

export interface NotificationDashboardSummary {
  totalNotifications: number;
  activeNotifications: number;
  pendingApprovals: number;
  inactiveNotifications: number;
  totalChangePercent: number | null;
}

export const notificationService = {
  async getDashboardSummary(): Promise<NotificationDashboardSummary> {
    const res = await apiClient.get('/notifications/dashboard-summary');
    return res.data?.data ?? res.data;
  },

  async list(params?: Record<string, any>): Promise<{ items: NotificationConfigDto[]; meta: any }> {
    const res = await apiClient.get('/notifications', { params });
    return res.data?.data ?? res.data;
  },

  async create(payload: Partial<NotificationConfigDto>) {
    const res = await apiClient.post('/notifications', payload);
    return res.data?.data ?? res.data;
  },

  async update(id: string, payload: Partial<NotificationConfigDto>) {
    const res = await apiClient.patch(`/notifications/${id}`, payload);
    return res.data?.data ?? res.data;
  },

  async updateStatus(id: string, status: NotificationConfigDto['status']) {
    const res = await apiClient.patch(`/notifications/${id}/status`, { status });
    return res.data?.data ?? res.data;
  },

  async approve(id: string) {
    const res = await apiClient.post(`/notifications/${id}/approve`);
    return res.data?.data ?? res.data;
  },

  async reject(id: string, reason: string) {
    const res = await apiClient.post(`/notifications/${id}/reject`, { reason });
    return res.data?.data ?? res.data;
  },

  async remove(id: string) {
    const res = await apiClient.delete(`/notifications/${id}`);
    return res.data?.data ?? res.data;
  },

  async exportExcel(params?: Record<string, any>) {
    const res = await apiClient.get('/notifications/export/excel', {
      params,
      responseType: 'blob',
    });
    return res.data;
  },

  async exportPdf(params?: Record<string, any>) {
    const res = await apiClient.get('/notifications/export/pdf', {
      params,
      responseType: 'blob',
    });
    return res.data;
  },
};
