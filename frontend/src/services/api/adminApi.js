import apiClient from '../apiClient';

export const adminApi = {
  getOverview: () => apiClient.get('/admin/overview/').then((r) => r.data),
  listUsers: (params) => apiClient.get('/admin/users/', { params }).then((r) => r.data),
  toggleSuspendUser: (id, payload = {}) =>
    apiClient.post(`/admin/users/${id}/toggle-suspend/`, payload).then((r) => r.data),
  updateUserRestrictions: (id, payload) =>
    apiClient.post(`/admin/users/${id}/restrictions/`, payload).then((r) => r.data),
  listAppeals: (params) => apiClient.get('/admin/appeals/', { params }).then((r) => r.data),
  decideAppeal: (id, payload) => apiClient.post(`/admin/appeals/${id}/decide/`, payload).then((r) => r.data),
  warnUser: (id, message) => apiClient.post(`/admin/users/${id}/warn/`, { message }).then((r) => r.data),
  listGrounds: (params) => apiClient.get('/admin/grounds/', { params }).then((r) => r.data),
  decideGround: (id, payload) => apiClient.post(`/admin/grounds/${id}/decision/`, payload).then((r) => r.data),
  listBookings: (params) => apiClient.get('/admin/bookings/', { params }).then((r) => r.data),
  listSupport: () => apiClient.get('/admin/support/').then((r) => r.data),
  resolveSupport: (id, payload) => apiClient.patch(`/admin/support/${id}/`, payload).then((r) => r.data),
  deleteFeedPost: (id) => apiClient.delete(`/admin/feed/${id}/`),
  deleteStory: (id) => apiClient.delete(`/admin/stories/${id}/`),
  listVerifications: () => apiClient.get('/admin/verifications/').then((r) => r.data),
  decideVerification: (payload) => apiClient.post('/admin/verifications/decide/', payload).then((r) => r.data),
};
