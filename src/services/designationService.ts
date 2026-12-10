import apiClient from './apiClient';
import { DesignationItem, DesignationLevel, DesignationStatus } from '../pages/designations/types/designation.types';

export interface DesignationListResponse {
  data: DesignationItem[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface DesignationSummaryResponse {
  totalDesignations: number;
  activeDesignations: number;
  totalDepartments: number;
  assignedEmployees: number;
}

export const designationService = {
  getSummary: async (): Promise<DesignationSummaryResponse> => {
    const res = await apiClient.get('/designations/summary');
    return res.data?.data || res.data;
  },

  getAll: async (params?: {
    page?: number;
    limit?: number;
    search?: string;
    branchId?: string;
    departmentId?: string;
    level?: string;
    status?: string;
  }): Promise<DesignationListResponse> => {
    const res = await apiClient.get('/designations', { params });
    return res.data?.data ? res.data : { data: res.data || [], meta: { total: 0, page: 1, limit: 10, totalPages: 1 } };
  },

  getById: async (id: string): Promise<DesignationItem> => {
    const res = await apiClient.get(`/designations/${id}`);
    return res.data?.data || res.data;
  },

  create: async (payload: {
    designationName: string;
    companyId?: string;
    branchId?: string;
    branchName?: string;
    departmentId?: string;
    departmentName?: string;
    level?: DesignationLevel;
    description?: string;
    status?: DesignationStatus;
  }): Promise<any> => {
    const res = await apiClient.post('/designations', payload);
    return res.data?.data || res.data;
  },

  update: async (
    id: string,
    payload: {
      designationName?: string;
      branchId?: string;
      branchName?: string;
      departmentId?: string;
      departmentName?: string;
      level?: DesignationLevel;
      description?: string;
      status?: DesignationStatus;
    }
  ): Promise<any> => {
    const res = await apiClient.patch(`/designations/${id}`, payload);
    return res.data?.data || res.data;
  },

  updateStatus: async (id: string, status: string): Promise<any> => {
    const res = await apiClient.patch(`/designations/${id}/status`, { status });
    return res.data?.data || res.data;
  },

  delete: async (id: string): Promise<any> => {
    const res = await apiClient.delete(`/designations/${id}`);
    return res.data?.data || res.data;
  },
};
export default designationService;
