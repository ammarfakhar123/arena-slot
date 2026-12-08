import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import PublicLayout from './layouts/PublicLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import RouteErrorBoundary from './components/common/RouteErrorBoundary';
import SportsPreloader from './components/ui/SportsPreloader';
import FloatingChatWidget from './components/chat/FloatingChatWidget';

// Public & Auth Pages
import HomePage from './pages/public/home/HomePage';
import GroundsSearchPage from './pages/public/grounds-search/GroundsSearchPage';
import GroundDetailsPage from './pages/public/ground-details/GroundDetailsPage';
import SportsPage from './pages/public/sports/SportsPage';
import DealsPage from './pages/public/deals/DealsPage';
import LoginPage from './pages/auth/login/LoginPage';
import RegisterPage from './pages/auth/register/RegisterPage';

// Lazy-loaded authenticated modules
const CheckoutPage = lazy(() => import('./pages/player/checkout/CheckoutPage'));
const PaymentResultPage = lazy(() => import('./pages/player/payment-result/PaymentResultPage'));
const MyBookingsPage = lazy(() => import('./pages/player/bookings/MyBookingsPage'));
const FollowedGroundsPage = lazy(() => import('./pages/player/followed/FollowedGroundsPage'));
const PlayerProfilePage = lazy(() => import('./pages/player/profile/PlayerProfilePage'));
const PlayerMessagesPage = lazy(() => import('./pages/player/messages/PlayerMessagesPage'));

const OwnerPortalLayout = lazy(() => import('./pages/owner/OwnerPortalLayout'));
const OwnerOnboardingPage = lazy(() => import('./pages/owner/onboarding/OwnerOnboardingPage'));
const OwnerDashboardPage = lazy(() => import('./pages/owner/dashboard/OwnerDashboardPage'));
const OwnerGroundsPage = lazy(() => import('./pages/owner/grounds/OwnerGroundsPage'));
const OwnerPricingPage = lazy(() => import('./pages/owner/pricing/OwnerPricingPage'));
const OwnerHostsPage = lazy(() => import('./pages/owner/hosts/OwnerHostsPage'));
const OwnerSupportPage = lazy(() => import('./pages/owner/support/OwnerSupportPage'));
const OwnerMessagesPage = lazy(() => import('./pages/owner/messages/OwnerMessagesPage'));
const OwnerSlotsPage = lazy(() => import('./pages/owner/slots/OwnerSlotsPage'));
const OwnerBookingsPage = lazy(() => import('./pages/owner/bookings/OwnerBookingsPage'));
const OwnerDealsPage = lazy(() => import('./pages/owner/deals/OwnerDealsPage'));
const OwnerEarningsPage = lazy(() => import('./pages/owner/earnings/OwnerEarningsPage'));
const OwnerSubscriptionsPage = lazy(() => import('./pages/owner/subscriptions/OwnerSubscriptionsPage'));
const OwnerAnalyticsPage = lazy(() => import('./pages/owner/analytics/OwnerAnalyticsPage'));

const HostPortalLayout = lazy(() => import('./pages/host/HostPortalLayout'));
const HostDashboardPage = lazy(() => import('./pages/host/dashboard/HostDashboardPage'));
const HostAssignedGroundsPage = lazy(() => import('./pages/host/assigned-grounds/HostAssignedGroundsPage'));
const HostSlotsPage = lazy(() => import('./pages/host/slots/HostSlotsPage'));
const HostBookingsPage = lazy(() => import('./pages/host/bookings/HostBookingsPage'));
const HostDealsPage = lazy(() => import('./pages/host/deals/HostDealsPage'));
const HostReportsPage = lazy(() => import('./pages/host/reports/HostReportsPage'));
const HostSubscriptionsPage = lazy(() => import('./pages/host/subscriptions/HostSubscriptionsPage'));

const AdminPortalLayout = lazy(() => import('./pages/admin/AdminPortalLayout'));
const AdminDashboardPage = lazy(() => import('./pages/admin/dashboard/AdminDashboardPage'));
const AdminFeedPage = lazy(() => import('./pages/admin/feed/AdminFeedPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/users/AdminUsersPage'));
const AdminGroundsPage = lazy(() => import('./pages/admin/grounds/AdminGroundsPage'));
const AdminBookingsPage = lazy(() => import('./pages/admin/bookings/AdminBookingsPage'));
const AdminSupportPage = lazy(() => import('./pages/admin/support/AdminSupportPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function PageLoader() {
  return <SportsPreloader label="Loading..." />;
}

export default function App() {
  const [booting, setBooting] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => setBooting(false), 700);
    return () => clearTimeout(timer);
  }, []);

  return (
    <QueryClientProvider client={queryClient}>
      <ToastProvider>
        <AuthProvider>
          <BrowserRouter>
            {booting && <SportsPreloader label="Warming Up the Pitch..." />}
            <RouteErrorBoundary>
              <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public Marketplace & Player Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/grounds" element={<GroundsSearchPage />} />
                  <Route path="/grounds/:id" element={<GroundDetailsPage />} />
                  <Route path="/sports" element={<SportsPage />} />
                  <Route
                    path="/deals"
                    element={
                      <ProtectedRoute>
                        <DealsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route path="/login" element={<LoginPage />} />
                  <Route path="/register" element={<RegisterPage />} />

                  <Route
                    path="/checkout/:bookingId"
                    element={
                      <ProtectedRoute allowedRoles={['player']}>
                        <CheckoutPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/payment/result/:transactionId"
                    element={
                      <ProtectedRoute allowedRoles={['player']}>
                        <PaymentResultPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/player/bookings"
                    element={
                      <ProtectedRoute allowedRoles={['player']}>
                        <MyBookingsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/player/followed"
                    element={
                      <ProtectedRoute allowedRoles={['player']}>
                        <FollowedGroundsPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/profile"
                    element={
                      <ProtectedRoute>
                        <PlayerProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/player/profile"
                    element={
                      <ProtectedRoute allowedRoles={['player']}>
                        <PlayerProfilePage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/messages"
                    element={
                      <ProtectedRoute>
                        <PlayerMessagesPage />
                      </ProtectedRoute>
                    }
                  />
                  <Route
                    path="/player/messages"
                    element={
                      <ProtectedRoute allowedRoles={['player']}>
                        <PlayerMessagesPage />
                      </ProtectedRoute>
                    }
                  />
                </Route>

                {/* Ground Owner Portal */}
                <Route
                  path="/owner"
                  element={
                    <ProtectedRoute allowedRoles={['ground_owner']}>
                      <OwnerPortalLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/owner/dashboard" replace />} />
                  <Route path="onboarding" element={<OwnerOnboardingPage />} />
                  <Route path="dashboard" element={<OwnerDashboardPage />} />
                  <Route path="grounds" element={<OwnerGroundsPage />} />
                  <Route path="slots" element={<OwnerSlotsPage />} />
                  <Route path="bookings" element={<OwnerBookingsPage />} />
                  <Route path="pricing" element={<OwnerPricingPage />} />
                  <Route path="hosts" element={<OwnerHostsPage />} />
                  <Route path="deals" element={<OwnerDealsPage />} />
                  <Route path="earnings" element={<OwnerEarningsPage />} />
                  <Route path="subscriptions" element={<OwnerSubscriptionsPage />} />
                  <Route path="analytics" element={<OwnerAnalyticsPage />} />
                  <Route path="messages" element={<OwnerMessagesPage />} />
                  <Route path="support" element={<OwnerSupportPage />} />
                </Route>

                {/* Host Portal */}
                <Route
                  path="/host"
                  element={
                    <ProtectedRoute allowedRoles={['host']}>
                      <HostPortalLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/host/dashboard" replace />} />
                  <Route path="dashboard" element={<HostDashboardPage />} />
                  <Route path="grounds" element={<HostAssignedGroundsPage />} />
                  <Route path="slots" element={<HostSlotsPage />} />
                  <Route path="bookings" element={<HostBookingsPage />} />
                  <Route path="deals" element={<HostDealsPage />} />
                  <Route path="reports" element={<HostReportsPage />} />
                  <Route path="subscriptions" element={<HostSubscriptionsPage />} />
                </Route>

                {/* Admin Portal */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute allowedRoles={['admin']}>
                      <AdminPortalLayout />
                    </ProtectedRoute>
                  }
                >
                  <Route index element={<Navigate to="/admin/dashboard" replace />} />
                  <Route path="dashboard" element={<AdminDashboardPage />} />
                  <Route path="feed" element={<AdminFeedPage />} />
                  <Route path="users" element={<AdminUsersPage />} />
                  <Route path="grounds" element={<AdminGroundsPage />} />
                  <Route path="bookings" element={<AdminBookingsPage />} />
                  <Route path="support" element={<AdminSupportPage />} />
                </Route>

                <Route path="*" element={<Navigate to="/" replace />} />
              </Routes>
              </Suspense>
            </RouteErrorBoundary>
            <FloatingChatWidget />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
