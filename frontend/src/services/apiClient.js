import axios from 'axios';
import { clearStoredSession } from '../utils/format';
import { resolveResponseAssets } from '../utils/resolveAssetUrl';

const rawBase = (import.meta.env.VITE_API_BASE_URL || 'http://127.0.0.1:8000/api/v1').replace(/\/+$/, '');
const API_BASE_URL = rawBase.endsWith('/api/v1') ? rawBase : `${rawBase}/api/v1`;

const apiClient = axios.create({
  baseURL: API_BASE_URL,
  headers: { 'Content-Type': 'application/json' },
  timeout: 45000,
});

// Request interceptor: attach JWT access token and let browser set boundary for FormData uploads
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

// Shared promise ensures multiple simultaneous 401 responses trigger only ONE refresh request
let refreshPromise = null;

async function refreshAccessToken() {
  const refreshToken = localStorage.getItem('arenaslot_refresh');
  if (!refreshToken) return null;

  if (!refreshPromise) {
    refreshPromise = axios
      .post(`${API_BASE_URL}/auth/refresh/`, { refresh: refreshToken })
      .finally(() => {
        refreshPromise = null;
      });
  }

  const res = await refreshPromise;
  localStorage.setItem('arenaslot_access', res.data.access);
  if (res.data.refresh) {
    localStorage.setItem('arenaslot_refresh', res.data.refresh);
  }
  return res.data.access;
}

// Response interceptor: resolve local src/assets URLs and refresh expired JWT tokens once
apiClient.interceptors.response.use(
  (response) => {
    response.data = resolveResponseAssets(response.data);
    return response;
  },
  async (error) => {
    const originalRequest = error.config;
    const isAuthEndpoint =
      originalRequest.url?.includes('/auth/login/') ||
      originalRequest.url?.includes('/auth/refresh/');

    if (error.response?.status === 401 && !originalRequest._retry && !isAuthEndpoint) {
      originalRequest._retry = true;
      try {
        const newToken = await refreshAccessToken();
        if (newToken) {
          originalRequest.headers.Authorization = `Bearer ${newToken}`;
          return apiClient(originalRequest);
        }
      } catch {
        clearStoredSession();
      }
    }
    return Promise.reject(error);
  }
);

export default apiClient;
