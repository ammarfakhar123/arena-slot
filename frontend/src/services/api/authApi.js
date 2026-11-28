import apiClient from '../apiClient';

export const authApi = {
  register: (payload) => apiClient.post('/auth/register/', payload).then((r) => r.data),
  login: (payload) => apiClient.post('/auth/login/', payload).then((r) => r.data),
  logout: (refresh) => apiClient.post('/auth/logout/', { refresh }).then((r) => r.data),
  getMe: () => apiClient.get('/auth/me/').then((r) => r.data),
  updateMe: (payload) => apiClient.patch('/auth/me/', payload).then((r) => r.data),
};
