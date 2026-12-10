import { apiClient } from './apiClient';

export const workOrderService = {
  // Admin Work Orders
  getAll: async (params?: any) => {
    if (!localStorage.getItem('access_token') && !localStorage.getItem('universal_erp_token')) {
      return [];
    }
    try {
      const res = await apiClient.get<any>('/services/work-orders', { params });
      const raw = res.data?.data || res.data;
      return Array.isArray(raw?.items) ? raw.items : Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },

  getById: async (id: string) => {
    const res = await apiClient.get<any>(`/services/work-orders/${id}`);
    return res.data?.data || res.data;
  },

  create: async (payload: {
    serviceRequestId?: string;
    employeeId?: string;
    customerSite?: string;
    orderDate: string;
    assignedDate?: string;
    scheduledDate?: string;
    priority?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
    description: string;
    notes?: string;
  }) => {
    const res = await apiClient.post<any>('/services/work-orders', payload);
    return res.data?.data || res.data;
  },

  assignWork: async (
    id: string,
    payload: {
      employeeId: string;
      assignedDate?: string;
      scheduledDate?: string;
      notes?: string;
    },
  ) => {
    const res = await apiClient.post<any>(`/services/work-orders/${id}/assign`, payload);
    return res.data?.data || res.data;
  },

  // Employee Assigned Services
  getMyAssignedServices: async () => {
    if (!localStorage.getItem('access_token') && !localStorage.getItem('universal_erp_token')) {
      return [];
    }
    try {
      const res = await apiClient.get<any>('/services/work-orders/employee/my-assigned');
      const raw = res.data?.data || res.data;
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },

  acceptWork: async (id: string) => {
    const res = await apiClient.post<any>(`/services/work-orders/${id}/accept`, {});
    return res.data?.data || res.data;
  },

  rejectWork: async (id: string, rejectionReason: string) => {
    const res = await apiClient.post<any>(`/services/work-orders/${id}/reject`, {
      rejectionReason,
    });
    return res.data?.data || res.data;
  },

  startWork: async (id: string) => {
    const res = await apiClient.post<any>(`/services/work-orders/${id}/start`, {});
    return res.data?.data || res.data;
  },

  updateProgress: async (
    id: string,
    payload: {
      progressPercentage: number;
      description: string;
      hoursWorked?: number;
      materials?: string;
    },
  ) => {
    const res = await apiClient.post<any>(`/services/work-orders/${id}/progress`, payload);
    return res.data?.data || res.data;
  },

  submitCompletion: async (
    id: string,
    payload: {
      completionDescription: string;
      partsUsed?: string;
      completionNotes?: string;
      beforePhotos?: string[];
      afterPhotos?: string[];
    },
  ) => {
    const res = await apiClient.post<any>(
      `/services/work-orders/${id}/submit-completion`,
      payload,
    );
    return res.data?.data || res.data;
  },

  // Admin Completion Verification
  getPendingCompletions: async () => {
    const res = await apiClient.get<any>('/services/work-orders/admin/completions/pending');
    const raw = res.data?.data || res.data;
    return Array.isArray(raw) ? raw : [];
  },

  getEmployeeTaskOverview: async () => {
    try {
      const res = await apiClient.get<any>('/services/work-orders/admin/employee-task-overview');
      const raw = res.data?.data || res.data;
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },

  getEmployeeTasks: async (employeeId: string) => {
    try {
      const res = await apiClient.get<any>(`/services/work-orders/admin/employee/${employeeId}/tasks`);
      const raw = res.data?.data || res.data;
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },

  approveCompletion: async (completionId: string) => {
    const res = await apiClient.post<any>(
      `/services/work-orders/completions/${completionId}/approve`,
      {},
    );
    return res.data?.data || res.data;
  },

  requestRework: async (completionId: string, reworkRemarks: string) => {
    const res = await apiClient.post<any>(
      `/services/work-orders/completions/${completionId}/request-rework`,
      { reworkRemarks },
    );
    return res.data?.data || res.data;
  },

  // Notifications
  getNotifications: async (params?: any) => {
    const res = await apiClient.get<any>('/notifications', { params });
    const raw = res.data?.data || res.data;
    return Array.isArray(raw?.items) ? raw.items : Array.isArray(raw) ? raw : [];
  },

  getUnreadCount: async () => {
    const res = await apiClient.get<any>('/notifications/unread-count');
    return res.data?.data?.unreadCount ?? res.data?.unreadCount ?? 0;
  },

  markNotificationRead: async (id: string) => {
    const res = await apiClient.patch<any>(`/notifications/${id}/read`, {});
    return res.data?.data || res.data;
  },

  markAllNotificationsRead: async () => {
    const res = await apiClient.patch<any>('/notifications/read-all', {});
    return res.data?.data || res.data;
  },
};
