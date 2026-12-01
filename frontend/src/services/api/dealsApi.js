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
  commentFeedPost: (id, text) =>
    apiClient.post(`/deals/feed/${id}/comment/`, { text }).then((r) => r.data),
  shareFeedPost: (id, caption = '') =>
    apiClient.post(`/deals/feed/${id}/share/`, { caption }).then((r) => r.data),
  listStories: () => apiClient.get('/deals/stories/').then((r) => r.data),
  createStory: (payload) => apiClient.post('/deals/stories/', payload).then((r) => r.data),
  deleteStory: (id) => apiClient.delete(`/deals/stories/${id}/`),
  viewStory: (id) => apiClient.post(`/deals/stories/${id}/view/`).then((r) => r.data),
  likeStory: (id) => apiClient.post(`/deals/stories/${id}/like/`).then((r) => r.data),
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
  searchPeople: (search = '') =>
    apiClient.get('/chat/people/', { params: { search } }).then((r) => r.data),
  listGroups: () => apiClient.get('/chat/groups/').then((r) => r.data),
  createGroup: (payload) => apiClient.post('/chat/groups/', payload).then((r) => r.data),
  toggleJoinGroup: (groupId) => apiClient.post(`/chat/groups/${groupId}/join/`).then((r) => r.data),
  listGroupMessages: (groupId) => apiClient.get(`/chat/groups/${groupId}/messages/`).then((r) => r.data),
  sendGroupMessage: (groupId, text) =>
    apiClient.post(`/chat/groups/${groupId}/messages/`, { text }).then((r) => r.data),
};
