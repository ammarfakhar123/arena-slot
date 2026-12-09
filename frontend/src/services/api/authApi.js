import apiClient from '../apiClient';

export const authApi = {
  register: (payload) => apiClient.post('/auth/register/', payload).then((r) => r.data),
  login: (payload) => apiClient.post('/auth/login/', payload).then((r) => r.data),
  logout: (refresh) => apiClient.post('/auth/logout/', { refresh }).then((r) => r.data),
  getMe: () => apiClient.get('/auth/me/').then((r) => r.data),
  updateMe: (payload) => apiClient.patch('/auth/me/', payload).then((r) => r.data),
  getPublicProfile: (userId) => apiClient.get(`/auth/users/${userId}/`).then((r) => r.data),
  getUserConnections: (userId) => apiClient.get(`/auth/users/${userId}/connections/`).then((r) => r.data),
  getOfficialProfile: () => apiClient.get('/auth/official/').then((r) => r.data),
  listAppeals: () => apiClient.get('/auth/appeals/').then((r) => r.data),
  submitAppeal: (reason) => apiClient.post('/auth/appeals/', { reason }).then((r) => r.data),
  applyBlueTick: (payload) => apiClient.post('/auth/verification/apply/', payload).then((r) => r.data),
  purchaseBlueTick: (payload) => apiClient.post('/auth/verification/purchase/', payload).then((r) => r.data),
};
