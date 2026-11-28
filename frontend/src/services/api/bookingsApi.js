import apiClient from '../apiClient';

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
