import apiClient from '../apiClient';

export const adminApi = {
  getOverview: () => apiClient.get('/admin/overview/').then((r) => r.data),
  listUsers: (params) => apiClient.get('/admin/users/', { params }).then((r) => r.data),
  toggleSuspendUser: (id) => apiClient.post(`/admin/users/${id}/toggle-suspend/`).then((r) => r.data),
  warnUser: (id, message) => apiClient.post(`/admin/users/${id}/warn/`, { message }).then((r) => r.data),
  listGrounds: (params) => apiClient.get('/admin/grounds/', { params }).then((r) => r.data),
  decideGround: (id, payload) => apiClient.post(`/admin/grounds/${id}/decision/`, payload).then((r) => r.data),
  listBookings: (params) => apiClient.get('/admin/bookings/', { params }).then((r) => r.data),
  listSupport: () => apiClient.get('/admin/support/').then((r) => r.data),
  resolveSupport: (id, payload) => apiClient.patch(`/admin/support/${id}/`, payload).then((r) => r.data),
  deleteFeedPost: (id) => apiClient.delete(`/admin/feed/${id}/`),
  deleteStory: (id) => apiClient.delete(`/admin/stories/${id}/`),
};
