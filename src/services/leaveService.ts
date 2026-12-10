import { apiClient } from './apiClient';

export interface LeaveRequestItem {
  id: string;
  requestId?: string;
  employeeId?: string;
  empName: string;
  employeeName?: string;
  employeeCode?: string;
  department?: string;
  branch?: string;
  designation?: string;
  leaveType: string;
  leaveTypeId?: string;
  startDate: string;
  endDate: string;
  days: number;
  reason: string;
  status: 'Pending' | 'Approved' | 'Rejected' | 'Cancelled';
  appliedOn?: string;
  halfDay?: boolean;
  isHalfDay?: boolean;
  halfDaySession?: string;
  documentUrl?: string;
  contactNumber?: string;
  adminRemarks?: string;
  rejectionReason?: string;
}

export interface LeaveBalanceItem {
  key: string;
  employeeId: string;
  employeeName: string;
  department: string;
  branch: string;
  casualLeave: number;
  casualTotal: number;
  sickLeave: number;
  sickTotal: number;
  earnedLeave: number;
  earnedTotal: number;
  usedLeaves: number;
  remainingBalance: number;
  totalQuota: number;
}

export interface HolidayItem {
  id: string;
  name: string;
  date: string;
  day: string;
  type: 'Public' | 'Company' | 'Optional';
  applicableBranch: string;
  description: string;
  status: 'Active' | 'Inactive';
}

export interface LeavePolicyType {
  id: string;
  code: string;
  name: string;
  annualAllocation: number;
  maxConsecutiveDays: number;
  carryForward: 'Yes' | 'No';
  maxCarryForward?: number;
  paidUnpaid: 'Paid' | 'Unpaid';
  encashable: 'Yes' | 'No';
  description: string;
  status: 'Active' | 'Inactive';
}

export const leaveService = {
  // =========================================================================
  // ADMIN & SHARED APIS
  // =========================================================================

  // 1. Get Leave Requests (Admin or filter)
  getLeaveRequests: async (params?: any): Promise<LeaveRequestItem[]> => {
    try {
      const res = await apiClient.get<any>('/leave-requests', { params });
      const raw = res.data?.data || res.data;
      const list = Array.isArray(raw?.items) ? raw.items : Array.isArray(raw) ? raw : [];
      return list.map((item: any) => ({
        id: item.id,
        requestId: item.requestNumber || `LR-${item.id.slice(-3).toUpperCase()}`,
        employeeId: item.employeeId,
        empName: item.employee ? `${item.employee.firstName || ''} ${item.employee.lastName || ''}`.trim() : 'Employee',
        employeeName: item.employee ? `${item.employee.firstName || ''} ${item.employee.lastName || ''}`.trim() : 'Employee',
        employeeCode: item.employee?.employeeCode || 'EMP',
        department: item.employee?.department?.name || 'Service',
        branch: item.employee?.branch?.branchName || 'Head Office',
        designation: item.employee?.designation?.name || 'Staff',
        leaveType: item.leaveType?.name || 'Casual Leave',
        leaveTypeId: item.leaveTypeId,
        startDate: item.startDate ? item.startDate.split('T')[0] : '',
        endDate: item.endDate ? item.endDate.split('T')[0] : '',
        days: Number(item.totalDays) || 1,
        reason: item.reason || '',
        status: (item.status === 'APPROVED' ? 'Approved' : item.status === 'REJECTED' ? 'Rejected' : item.status === 'CANCELLED' ? 'Cancelled' : 'Pending') as any,
        appliedOn: item.appliedAt ? item.appliedAt.split('T')[0] : (item.createdAt ? item.createdAt.split('T')[0] : ''),
        adminRemarks: item.adminRemarks || '',
        rejectionReason: item.rejectionReason || '',
        isHalfDay: item.isHalfDay,
        halfDaySession: item.halfDaySession,
      }));
    } catch {
      return [];
    }
  },

  // 2. Admin Dashboard Summary
  getAdminSummary: async () => {
    try {
      const res = await apiClient.get<any>('/leave-dashboard/summary');
      return res.data?.data || res.data;
    } catch {
      return {
        pendingApprovals: 0,
        approvedLeaves: 0,
        casualLeavePool: '12 Days',
        upcomingHolidays: 0,
      };
    }
  },

  // 3. Approve Leave (Admin)
  approveLeave: async (id: string, adminRemarks?: string) => {
    try {
      const res = await apiClient.patch<any>(`/leave-requests/${id}/approve`, {
        adminRemarks,
      });
      return res.data?.data || res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to approve leave');
    }
  },

  // 4. Reject Leave (Admin)
  rejectLeave: async (id: string, rejectionReason: string, adminRemarks?: string) => {
    try {
      const res = await apiClient.patch<any>(`/leave-requests/${id}/reject`, {
        rejectionReason,
        adminRemarks,
      });
      return res.data?.data || res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to reject leave');
    }
  },

  // 5. Staff Balances
  getStaffBalances: async (year?: number, branchId?: string, departmentId?: string): Promise<LeaveBalanceItem[]> => {
    try {
      const res = await apiClient.get<any>('/leave/balances', {
        params: { year, branchId, departmentId },
      });
      const raw = res.data?.data || res.data;
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },

  // 6. Leave Types CRUD
  getLeaveTypes: async (): Promise<LeavePolicyType[]> => {
    try {
      const res = await apiClient.get<any>('/leave/types');
      const raw = res.data?.data || res.data;
      const list = Array.isArray(raw) ? raw : [];
      return list.map((item: any) => ({
        id: item.id,
        code: item.code,
        name: item.name,
        annualAllocation: item.daysAllowed || 12,
        maxConsecutiveDays: item.maxCarryForward || 5,
        carryForward: item.isCarryForward ? 'Yes' : 'No',
        paidUnpaid: item.isPaid ? 'Paid' : 'Unpaid',
        encashable: 'No',
        description: item.description || '',
        status: item.isActive ? 'Active' : 'Inactive',
      }));
    } catch {
      return [];
    }
  },

  createLeaveType: async (payload: any) => {
    try {
      const res = await apiClient.post<any>('/leave/types', payload);
      return res.data?.data || res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to create leave type');
    }
  },

  updateLeaveType: async (id: string, payload: any) => {
    try {
      const res = await apiClient.patch<any>(`/leave/types/${id}`, payload);
      return res.data?.data || res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to update leave type');
    }
  },

  deleteLeaveType: async (id: string) => {
    try {
      const res = await apiClient.delete<any>(`/leave/types/${id}`);
      return res.data?.data || res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to delete leave type');
    }
  },

  // 7. Holidays CRUD
  getHolidays: async (year?: number, month?: number): Promise<HolidayItem[]> => {
    try {
      const res = await apiClient.get<any>('/holidays', { params: { year, month } });
      const raw = res.data?.data || res.data;
      const list = Array.isArray(raw) ? raw : [];
      const daysArr = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
      return list.map((item: any) => {
        const d = item.date ? new Date(item.date) : new Date();
        const dateStr = item.date ? item.date.split('T')[0] : '';
        return {
          id: item.id,
          name: item.name,
          date: dateStr,
          day: daysArr[d.getDay()],
          type: item.type || 'Public',
          applicableBranch: item.applicableBranch || (item.branch?.branchName) || 'All Branches',
          description: item.description || '',
          status: item.status || 'Active',
        };
      });
    } catch {
      return [];
    }
  },

  createHoliday: async (payload: any) => {
    try {
      const res = await apiClient.post<any>('/holidays', payload);
      return res.data?.data || res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to create holiday');
    }
  },

  deleteHoliday: async (id: string) => {
    try {
      const res = await apiClient.delete<any>(`/holidays/${id}`);
      return res.data?.data || res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to delete holiday');
    }
  },

  // =========================================================================
  // EMPLOYEE PORTAL APIS
  // =========================================================================

  // Employee summary cards
  getMySummary: async () => {
    try {
      const res = await apiClient.get<any>('/my-leaves/summary');
      return res.data?.data || res.data;
    } catch {
      return {
        totalLeaves: 24,
        takenLeaves: 0,
        remainingBalance: 24,
        pendingRequests: 0,
      };
    }
  },

  // Employee my-leaves history
  getMyLeaves: async (params?: any) => {
    try {
      const res = await apiClient.get<any>('/my-leaves', { params });
      const raw = res.data?.data || res.data;
      const list = Array.isArray(raw?.items) ? raw.items : Array.isArray(raw) ? raw : [];
      return list.map((item: any) => ({
        id: item.id,
        leaveType: item.leaveType?.name || 'Casual Leave',
        fromDate: item.startDate ? item.startDate.split('T')[0] : '',
        toDate: item.endDate ? item.endDate.split('T')[0] : '',
        days: Number(item.totalDays) || 1,
        reason: item.reason || '',
        status: (item.status === 'APPROVED' ? 'Approved' : item.status === 'REJECTED' ? 'Rejected' : item.status === 'CANCELLED' ? 'Cancelled' : 'Pending') as any,
        adminRemarks: item.adminRemarks || '',
        rejectionReason: item.rejectionReason || '',
      }));
    } catch {
      return [];
    }
  },

  // Employee submits leave
  applyMyLeave: async (payload: {
    leaveTypeId: string;
    startDate: string;
    endDate: string;
    totalDays?: number;
    isHalfDay?: boolean;
    halfDaySession?: string;
    reason: string;
    attachment?: string;
  }) => {
    try {
      const res = await apiClient.post<any>('/my-leaves', payload);
      return res.data?.data || res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to submit leave request');
    }
  },

  // Employee cancels leave
  cancelMyLeave: async (id: string) => {
    try {
      const res = await apiClient.patch<any>(`/my-leaves/${id}/cancel`);
      return res.data?.data || res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to cancel leave request');
    }
  },

  // Admin or Employee generic apply
  applyLeave: async (payload: any) => {
    try {
      const res = await apiClient.post<any>('/leave', payload);
      return res.data?.data || res.data;
    } catch (err: any) {
      throw new Error(err.response?.data?.message || 'Failed to submit leave request');
    }
  },
};

export default leaveService;
