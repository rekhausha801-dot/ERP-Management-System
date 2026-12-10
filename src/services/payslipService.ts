import { apiClient } from './apiClient';

export interface BackendPayslip {
  id: string;
  payslipNumber?: string;
  employeeId: string;
  month: number;
  year: number;
  basicSalary: number;
  hra: number;
  da: number;
  otherAllowances: number;
  overtimeAmount: number;
  grossSalary: number;
  pf: number;
  esi: number;
  lopDeduction: number;
  otherDeductions: number;
  totalDeductions: number;
  netSalary: number;
  workingDays: number;
  presentDays: number;
  paidLeaves: number;
  unpaidLeaves: number;
  absentDays: number;
  halfDays: number;
  overtimeHours: number;
  status: string;
  paymentStatus: string;
  paidAt?: string;
  paymentReference?: string;
  employee?: {
    id: string;
    employeeCode: string;
    firstName: string;
    lastName: string;
    department?: { name: string };
    designation?: { name: string };
    branch?: { branchName: string };
  };
}

const MONTH_NAMES = [
  'Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun',
  'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec',
];

export const formatPayslipPeriod = (month: number, year: number) =>
  `${MONTH_NAMES[(month || 1) - 1] || 'Nov'} ${year || 2026}`;

export const payslipService = {
  // Live Payroll Attendance + Leave Summary
  getAttendanceSummary: async (month: number, year: number) => {
    try {
      const res = await apiClient.get<any>('/payroll/attendance-summary', {
        params: { month, year },
      });
      const raw = res.data?.data || res.data;
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },

  // Admin APIs
  getAdminSummary: async () => {
    try {
      const res = await apiClient.get<any>('/payslips/dashboard/summary');
      return res.data?.data || res.data;
    } catch {
      return null;
    }
  },

  getAllAdmin: async (params?: any): Promise<BackendPayslip[]> => {
    try {
      const res = await apiClient.get<any>('/payslips', { params });
      const raw = res.data?.data || res.data;
      return Array.isArray(raw?.items) ? raw.items : Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },

  generatePayslips: async (month: number, year: number, employeeIds?: string[]) => {
    const res = await apiClient.post<any>('/payslips/generate', {
      month,
      year,
      employeeIds,
    });
    return res.data?.data || res.data;
  },

  updatePaymentStatus: async (
    id: string,
    paymentStatus: 'PAID' | 'PENDING' | 'PROCESSING',
    paymentReference?: string,
  ) => {
    const res = await apiClient.patch<any>(`/payslips/${id}/payment`, {
      paymentStatus,
      paymentReference,
    });
    return res.data?.data || res.data;
  },

  downloadAdminPdf: async (id: string, filename?: string) => {
    const res = await apiClient.get<Blob>(`/payslips/${id}/download`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || `Payslip_${id}.pdf`;
    a.click();
    window.URL.revokeObjectURL(url);
  },

  // Employee Self-Service APIs (/my-payslips)
  getMyLatest: async (): Promise<BackendPayslip | null> => {
    try {
      const res = await apiClient.get<any>('/my-payslips/latest');
      return res.data?.data || res.data || null;
    } catch {
      return null;
    }
  },

  getMyPayslips: async (months?: number): Promise<BackendPayslip[]> => {
    try {
      const res = await apiClient.get<any>('/my-payslips', {
        params: months ? { months } : undefined,
      });
      const raw = res.data?.data || res.data;
      return Array.isArray(raw) ? raw : [];
    } catch {
      return [];
    }
  },

  downloadMyPdf: async (id: string, filename?: string) => {
    const res = await apiClient.get<Blob>(`/my-payslips/${id}/download`, {
      responseType: 'blob',
    });
    const url = window.URL.createObjectURL(new Blob([res.data], { type: 'application/pdf' }));
    const a = document.createElement('a');
    a.href = url;
    a.download = filename || `Payslip_${id}.pdf`;
    a.click();
    window.URL.revokeObjectURL(url);
  },
};

export default payslipService;
