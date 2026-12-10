import apiClient from './apiClient';

export const importExportService = {
  async getDashboardSummary() {
    const res = await apiClient.get('/import-export/dashboard-summary');
    return res.data?.data ?? res.data;
  },

  async listOperations(params?: Record<string, any>) {
    const res = await apiClient.get('/import-export/operations', { params });
    return res.data?.data ?? res.data;
  },

  async uploadFile(file: File) {
    const formData = new FormData();
    formData.append('file', file);
    const res = await apiClient.post('/import-export/import/upload', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
    return res.data?.data ?? res.data;
  },

  async previewImport(payload: {
    moduleType: string;
    fileName: string;
    fileFormat?: string;
    records: Record<string, any>[];
  }) {
    const res = await apiClient.post('/import-export/import/preview', payload);
    return res.data?.data ?? res.data;
  },

  async confirmImport(payload: {
    moduleType: string;
    fileName: string;
    fileFormat?: string;
    records: Record<string, any>[];
  }) {
    const res = await apiClient.post('/import-export/import/confirm', payload);
    return res.data?.data ?? res.data;
  },

  async exportData(payload: {
    moduleType: string;
    fileFormat: 'CSV' | 'XLSX' | 'PDF' | 'JSON';
    filters?: Record<string, any>;
  }) {
    const res = await apiClient.post('/import-export/export', payload, {
      responseType: 'blob',
    });
    return res.data;
  },
};
