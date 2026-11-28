import apiClient from './apiClient';

export const authApi = {
  register: (payload) => apiClient.post('/auth/register/', payload).then((r) => r.data),
  login: (payload) => apiClient.post('/auth/login/', payload).then((r) => r.data),
  logout: (refresh) => apiClient.post('/auth/logout/', { refresh }).then((r) => r.data),
  getMe: () => apiClient.get('/auth/me/').then((r) => r.data),
  updateMe: (payload) => apiClient.patch('/auth/me/', payload).then((r) => r.data),
};

export const groundsApi = {
  listSports: () => apiClient.get('/grounds/sports/').then((r) => r.data),
  listLocations: () => apiClient.get('/grounds/locations/').then((r) => r.data),
  searchGrounds: (params) => apiClient.get('/grounds/', { params }).then((r) => r.data),
  getGround: (id) => apiClient.get(`/grounds/${id}/`).then((r) => r.data),
  // Owner endpoints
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
  // Host endpoints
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
};

export const bookingsApi = {
  listMyBookings: (params) => apiClient.get('/bookings/', { params }).then((r) => r.data),
  createBooking: (payload) => apiClient.post('/bookings/', payload).then((r) => r.data),
  getBooking: (id) => apiClient.get(`/bookings/${id}/`).then((r) => r.data),
  cancelBooking: (id, reason = '') =>
    apiClient.post(`/bookings/${id}/cancel/`, { reason }).then((r) => r.data),
  applyCoupon: (id, code) =>
    apiClient.post(`/bookings/${id}/apply-coupon/`, { code }).then((r) => r.data),
  listManagedBookings: (params) => apiClient.get('/bookings/managed/', { params }).then((r) => r.data),
};

export const paymentsApi = {
  initiatePayment: (payload) => apiClient.post('/payments/initiate/', payload).then((r) => r.data),
  verifyPayment: (payload) => apiClient.post('/payments/verify/', payload).then((r) => r.data),
  listMyPayments: () => apiClient.get('/payments/').then((r) => r.data),
  listManagedPayments: () => apiClient.get('/payments/managed/').then((r) => r.data),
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
  listFollowedFeed: () => apiClient.get('/follows/feed/').then((r) => r.data),
};

export const hostsApi = {
  listEligibleHosts: (search = '') =>
    apiClient.get('/hosts/eligible/', { params: { search } }).then((r) => r.data),
  createHostAccount: (payload) => apiClient.post('/hosts/create-account/', payload).then((r) => r.data),
  listAssignments: () => apiClient.get('/hosts/assignments/').then((r) => r.data),
  createAssignment: (payload) => apiClient.post('/hosts/assignments/', payload).then((r) => r.data),
  updateAssignment: (id, payload) =>
    apiClient.patch(`/hosts/assignments/${id}/`, payload).then((r) => r.data),
  deleteAssignment: (id) => apiClient.delete(`/hosts/assignments/${id}/`),
  listMyAssignments: () => apiClient.get('/hosts/my-assignments/').then((r) => r.data),
};

export const dealsApi = {
  listPublicDeals: (params) => apiClient.get('/deals/', { params }).then((r) => r.data),
  listManagedDeals: (params) => apiClient.get('/deals/manage/', { params }).then((r) => r.data),
  createDeal: (payload) => apiClient.post('/deals/manage/', payload).then((r) => r.data),
  updateDeal: (id, payload) => apiClient.patch(`/deals/manage/${id}/`, payload).then((r) => r.data),
  deleteDeal: (id) => apiClient.delete(`/deals/manage/${id}/`),
  listFeed: (params) => apiClient.get('/deals/feed/', { params }).then((r) => r.data),
  createFeedPost: (payload) => apiClient.post('/deals/feed/', payload).then((r) => r.data),
  deleteFeedPost: (id) => apiClient.delete(`/deals/feed/${id}/`),
  reactFeedPost: (id, reactionType) =>
    apiClient.post(`/deals/feed/${id}/react/`, { reaction_type: reactionType }).then((r) => r.data),
  voteFeedPoll: (id, optionIndex) =>
    apiClient.post(`/deals/feed/${id}/vote/`, { option_index: optionIndex }).then((r) => r.data),
  listNotifications: () => apiClient.get('/deals/notifications/').then((r) => r.data),
  markNotificationsRead: (notificationId = null) =>
    apiClient
      .post('/deals/notifications/mark-read/', notificationId ? { notification_id: notificationId } : {})
      .then((r) => r.data),
};

export const subscriptionsApi = {
  listPlans: () => apiClient.get('/subscriptions/plans/').then((r) => r.data),
  getMySubscriptions: () => apiClient.get('/subscriptions/').then((r) => r.data),
  selectPlan: (payload) => apiClient.post('/subscriptions/', payload).then((r) => r.data),
};

export const revenueApi = {
  getSummary: (params) => apiClient.get('/revenue/summary/', { params }).then((r) => r.data),
};

export const recommendationsApi = {
  listRecommendations: (limit = 6) =>
    apiClient.get('/recommendations/', { params: { limit } }).then((r) => r.data),
};

export const forecastingApi = {
  getForecast: (params) => apiClient.get('/forecasting/', { params }).then((r) => r.data),
};

export const pricingApi = {
  getOverview: () => apiClient.get('/pricing/overview/').then((r) => r.data),
  updateBasePrice: (groundId, sportId, basePrice) =>
    apiClient
      .patch(`/pricing/${groundId}/sports/${sportId}/base-price/`, { base_price: basePrice })
      .then((r) => r.data),
  generateSuggestion: (groundId, sportId) =>
    apiClient.post(`/pricing/${groundId}/sports/${sportId}/suggest/`).then((r) => r.data),
};

export const analyticsApi = {
  getDashboard: (params) => apiClient.get('/analytics/dashboard/', { params }).then((r) => r.data),
};

export const supportApi = {
  listMyRequests: () => apiClient.get('/support/').then((r) => r.data),
  createRequest: (payload) => apiClient.post('/support/', payload).then((r) => r.data),
};


export const chatApi = {
  listThreads: () => apiClient.get('/chat/threads/').then((r) => r.data),
  startThread: (payload) => apiClient.post('/chat/threads/', payload).then((r) => r.data),
  listMessages: (threadId) => apiClient.get(`/chat/threads/${threadId}/messages/`).then((r) => r.data),
  sendMessage: (threadId, message) =>
    apiClient.post(`/chat/threads/${threadId}/messages/`, { message }).then((r) => r.data),
  issueCoupon: (threadId, payload) =>
    apiClient.post(`/chat/threads/${threadId}/issue-coupon/`, payload).then((r) => r.data),
};
