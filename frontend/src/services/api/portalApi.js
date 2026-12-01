import apiClient from '../apiClient';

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

export const subscriptionsApi = {
  listPlans: () => apiClient.get('/subscriptions/plans/').then((r) => r.data),
  getMySubscriptions: () => apiClient.get('/subscriptions/').then((r) => r.data),
  selectPlan: (payload) => apiClient.post('/subscriptions/', payload).then((r) => r.data),
  startTrial: (planCode) =>
    apiClient.post('/subscriptions/start-trial/', { plan_code: planCode }).then((r) => r.data),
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
