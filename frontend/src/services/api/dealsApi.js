import apiClient from '../apiClient';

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

export const chatApi = {
  listThreads: () => apiClient.get('/chat/threads/').then((r) => r.data),
  startThread: (payload) => apiClient.post('/chat/threads/', payload).then((r) => r.data),
  listMessages: (threadId) => apiClient.get(`/chat/threads/${threadId}/messages/`).then((r) => r.data),
  sendMessage: (threadId, message) =>
    apiClient.post(`/chat/threads/${threadId}/messages/`, { message }).then((r) => r.data),
  issueCoupon: (threadId, payload) =>
    apiClient.post(`/chat/threads/${threadId}/issue-coupon/`, payload).then((r) => r.data),
};
