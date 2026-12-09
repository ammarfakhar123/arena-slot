import apiClient from '../apiClient';

export const groundsApi = {
  listSports: () => apiClient.get('/grounds/sports/').then((r) => r.data),
  listLocations: () => apiClient.get('/grounds/locations/').then((r) => r.data),
  searchGrounds: (params) => apiClient.get('/grounds/', { params }).then((r) => r.data),
  getGround: (id) => apiClient.get(`/grounds/${id}/`).then((r) => r.data),
  listMyGrounds: () => apiClient.get('/grounds/mine/').then((r) => r.data),
  createGround: (payload) => apiClient.post('/grounds/mine/', payload).then((r) => r.data),
  updateGround: (id, payload) => apiClient.patch(`/grounds/mine/${id}/`, payload).then((r) => r.data),
  deleteGround: (id) => apiClient.delete(`/grounds/mine/${id}/`),
  submitGround: (id) => apiClient.post(`/grounds/mine/${id}/submit/`).then((r) => r.data),
  uploadGroundImage: (id, formData) =>
    apiClient
      .post(`/grounds/mine/${id}/images/`, formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data),
  deleteGroundImage: (id, imageId) => apiClient.delete(`/grounds/mine/${id}/images/${imageId}/`),
  listAssignedGrounds: () => apiClient.get('/grounds/assigned/').then((r) => r.data),
  updateAssignedGround: (id, payload) =>
    apiClient.patch(`/grounds/assigned/${id}/`, payload).then((r) => r.data),
};

export const slotsApi = {
  listPublicSlots: (groundId, params) =>
    apiClient.get(`/slots/public/${groundId}/`, { params }).then((r) => r.data),
  listManagedSlots: (params) => apiClient.get('/slots/manage/', { params }).then((r) => r.data),
  createSlot: (payload) => apiClient.post('/slots/manage/', payload).then((r) => r.data),
  updateSlot: (id, payload) => apiClient.patch(`/slots/manage/${id}/`, payload).then((r) => r.data),
  deleteSlot: (id) => apiClient.delete(`/slots/manage/${id}/`),
  bulkGenerateSlots: (payload) =>
    apiClient.post('/slots/manage/bulk-generate/', payload).then((r) => r.data),
  bulkUpdatePrice: (payload) =>
    apiClient.post('/slots/manage/bulk-price/', payload).then((r) => r.data),
};

export const reviewsApi = {
  listGroundReviews: (groundId) =>
    apiClient.get('/reviews/', { params: { ground: groundId } }).then((r) => r.data),
  listMyReviews: () => apiClient.get('/reviews/mine/').then((r) => r.data),
  createReview: (payload) => apiClient.post('/reviews/', payload).then((r) => r.data),
};

export const followsApi = {
  listFollowedGrounds: () => apiClient.get('/follows/').then((r) => r.data),
  toggleFollow: (groundId) =>
    apiClient.post('/follows/toggle/', { ground_id: groundId }).then((r) => r.data),
  toggleUserFollow: (userId) =>
    apiClient.post('/follows/users/toggle/', { user_id: userId }).then((r) => r.data),
  listFollowedFeed: () => apiClient.get('/follows/feed/').then((r) => r.data),
};
