import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api/v1';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 15000,
});

// Interceptor to attach Authorization Bearer token from localStorage or cookie
apiClient.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('access_token') || localStorage.getItem('universal_erp_token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    // Attach active company ID if present
    const companyId = localStorage.getItem('universal_erp_company_id_v2');
    if (companyId && !config.headers['x-company-id']) {
      config.headers['x-company-id'] = companyId;
    }

    return config;
  },
  (error) => Promise.reject(error),
);

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    // If backend is not running or connection refused, handle silently
    if (error.code === 'ERR_NETWORK' || error.message?.includes('Network Error')) {
      return Promise.resolve({ data: null });
    }
    // If 401 Unauthorized or 404 Not Found occurs during service initialization/transition, resolve gracefully
    if (error.response?.status === 401 || error.response?.status === 404) {
      return Promise.resolve({ data: null });
    }
    const msg = error.response?.data?.message || error.message || 'An unexpected error occurred';
    return Promise.reject(new Error(Array.isArray(msg) ? msg.join(', ') : msg));
  },
);

export default apiClient;
