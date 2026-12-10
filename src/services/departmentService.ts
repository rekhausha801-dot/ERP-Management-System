import apiClient from './apiClient';

export interface DepartmentItem {
  id: string;
  code: string;
  name: string;
  departmentCode?: string;
  departmentName?: string;
  company?: string;
  companyId?: string;
  branch?: string;
  branchId?: string | null;
  head?: string;
  departmentHead?: string;
  departmentHeadId?: string | null;
  headEmail?: string;
  headPhone?: string;
  staffCount: number;
  totalStaff?: number;
  budget?: string;
  budgetFormatted?: string;
  numericBudget: number;
  monthlyBudget?: number;
  description: string;
  status: 'Active' | 'Inactive' | 'ACTIVE' | 'INACTIVE';
  createdDate: string;
  createdAt?: string;
  employees?: {
    id: string;
    employeeCode?: string;
    name: string;
    role?: string;
    designation?: string;
    email: string;
    phone?: string;
    status: 'Active' | 'On Leave' | 'Inactive';
  }[];
}

export interface DepartmentListResponse {
  data: DepartmentItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export const departmentService = {
  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    branchId?: string;
    status?: string;
  }): Promise<DepartmentListResponse> => {
    const res = await apiClient.get('/departments', { params });
    return res.data?.data ? res.data : { data: res.data || [], meta: { total: 0, page: 1, limit: 10, totalPages: 1 } };
  },

  getById: async (id: string): Promise<DepartmentItem> => {
    const res = await apiClient.get(`/departments/${id}`);
    return res.data?.data || res.data;
  },

  create: async (payload: {
    departmentName: string;
    companyId?: string;
    branchId?: string;
    departmentHeadId?: string;
    departmentHeadName?: string;
    description?: string;
    monthlyBudget?: number;
    status?: string;
  }): Promise<any> => {
    const res = await apiClient.post('/departments', payload);
    return res.data?.data || res.data;
  },

  update: async (
    id: string,
    payload: {
      departmentName?: string;
      branchId?: string;
      departmentHeadId?: string;
      departmentHeadName?: string;
      description?: string;
      monthlyBudget?: number;
      status?: string;
    }
  ): Promise<any> => {
    const res = await apiClient.patch(`/departments/${id}`, payload);
    return res.data?.data || res.data;
  },

  delete: async (id: string): Promise<any> => {
    const res = await apiClient.delete(`/departments/${id}`);
    return res.data?.data || res.data;
  },
};
