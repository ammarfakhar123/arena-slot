import axios from 'axios';

const rawBase = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1').replace(/\/+$/, '');
const API_BASE_URL = rawBase.endsWith('/api/v1') ? rawBase : `${rawBase}/api/v1`;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
  timeout: 45000,
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem('arenaslot_access');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  }
  return config;
});

let refreshPromise = null;

apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    if (
      error.response?.status === 401 &&
      !originalRequest._retry &&
      !originalRequest.url?.includes('/auth/login/') &&
      !originalRequest.url?.includes('/auth/refresh/')
    ) {
      const refreshToken = localStorage.getItem('arenaslot_refresh');
      if (refreshToken) {
        originalRequest._retry = true;
        try {
          if (!refreshPromise) {
            refreshPromise = axios.post(`${API_BASE_URL}/auth/refresh/`, {
              refresh: refreshToken,
            });
          }
          const res = await refreshPromise;
          refreshPromise = null;
          localStorage.setItem('arenaslot_access', res.data.access);
          if (res.data.refresh) {
            localStorage.setItem('arenaslot_refresh', res.data.refresh);
          }
          originalRequest.headers.Authorization = `Bearer ${res.data.access}`;
          return apiClient(originalRequest);
        } catch (refreshErr) {
          refreshPromise = null;
          localStorage.removeItem('arenaslot_access');
          localStorage.removeItem('arenaslot_refresh');
          localStorage.removeItem('arenaslot_user');
        }
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
