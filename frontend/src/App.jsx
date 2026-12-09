import { Suspense, lazy, useEffect, useState } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { AuthProvider } from './context/AuthContext';
import { ToastProvider } from './context/ToastContext';
import PublicLayout from './layouts/PublicLayout';
import ProtectedRoute from './components/common/ProtectedRoute';
import RouteErrorBoundary from './components/common/RouteErrorBoundary';
import SportsPreloader from './components/ui/SportsPreloader';
import FloatingChatWidget from './components/chat/FloatingChatWidget';

// Public & Auth Pages
import HomePage from './pages/home/HomePage';
import AppDownloadPage from './pages/home/AppDownloadPage';
import GroundsSearchPage from './pages/book-ground/GroundsSearchPage';
import GroundDetailsPage from './pages/book-ground/GroundDetailsPage';
import SportsPage from './pages/book-ground/SportsPage';
import DealsPage from './pages/book-ground/DealsPage';
import LoginPage from './pages/auth/LoginPage';
import RegisterPage from './pages/auth/RegisterPage';

// Lazy-loaded authenticated modules
const CheckoutPage = lazy(() => import('./pages/book-ground/CheckoutPage'));
const PaymentResultPage = lazy(() => import('./pages/book-ground/PaymentResultPage'));
const MyBookingsPage = lazy(() => import('./pages/book-ground/MyBookingsPage'));
const FollowedGroundsPage = lazy(() => import('./pages/book-ground/FollowedGroundsPage'));
const PlayerProfilePage = lazy(() => import('./pages/player/PlayerProfilePage'));
const PlayerMessagesPage = lazy(() => import('./pages/player/PlayerMessagesPage'));

const OwnerPortalLayout = lazy(() => import('./pages/ground-owner/OwnerPortalLayout'));
const OwnerOnboardingPage = lazy(() => import('./pages/ground-owner/OwnerOnboardingPage'));
const OwnerDashboardPage = lazy(() => import('./pages/ground-owner/OwnerDashboardPage'));
const OwnerGroundsPage = lazy(() => import('./pages/ground-owner/OwnerGroundsPage'));
const OwnerPricingPage = lazy(() => import('./pages/ground-owner/OwnerPricingPage'));
const OwnerHostsPage = lazy(() => import('./pages/ground-owner/OwnerHostsPage'));
const OwnerSupportPage = lazy(() => import('./pages/ground-owner/OwnerSupportPage'));
const OwnerMessagesPage = lazy(() => import('./pages/ground-owner/OwnerMessagesPage'));
const OwnerSlotsPage = lazy(() => import('./pages/ground-owner/OwnerSlotsPage'));
const OwnerBookingsPage = lazy(() => import('./pages/ground-owner/OwnerBookingsPage'));
const OwnerDealsPage = lazy(() => import('./pages/ground-owner/OwnerDealsPage'));
const OwnerEarningsPage = lazy(() => import('./pages/ground-owner/OwnerEarningsPage'));
const OwnerSubscriptionsPage = lazy(() => import('./pages/ground-owner/OwnerSubscriptionsPage'));
const OwnerAnalyticsPage = lazy(() => import('./pages/ground-owner/OwnerAnalyticsPage'));

const HostPortalLayout = lazy(() => import('./pages/host/HostPortalLayout'));
const HostDashboardPage = lazy(() => import('./pages/host/HostDashboardPage'));
const HostAssignedGroundsPage = lazy(() => import('./pages/host/HostAssignedGroundsPage'));
const HostSlotsPage = lazy(() => import('./pages/host/HostSlotsPage'));
const HostBookingsPage = lazy(() => import('./pages/host/HostBookingsPage'));
const HostDealsPage = lazy(() => import('./pages/host/HostDealsPage'));
const HostReportsPage = lazy(() => import('./pages/host/HostReportsPage'));
const HostSubscriptionsPage = lazy(() => import('./pages/host/HostSubscriptionsPage'));

const AdminPortalLayout = lazy(() => import('./pages/admin/AdminPortalLayout'));
const AdminDashboardPage = lazy(() => import('./pages/admin/AdminDashboardPage'));
const AdminFeedPage = lazy(() => import('./pages/admin/AdminFeedPage'));
const AdminUsersPage = lazy(() => import('./pages/admin/AdminUsersPage'));
const AdminGroundsPage = lazy(() => import('./pages/admin/AdminGroundsPage'));
const AdminBookingsPage = lazy(() => import('./pages/admin/AdminBookingsPage'));
const AdminSupportPage = lazy(() => import('./pages/admin/AdminSupportPage'));

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

// Show ArenaSlot spinning football loader while a lazy page chunk downloads
function PageLoader() {
  return <SportsPreloader label="Loading..." />;
}

// Wrap routes in an error boundary that resets automatically when changing pages
function AppRoutesWrapper({ children }) {
  const location = useLocation();
  useEffect(() => {
    // Clear stale Vite chunk reload flag after successful navigation
    sessionStorage.removeItem('arenaslot_chunk_reload');
  }, [location.pathname]);

  return <RouteErrorBoundary resetKey={location.pathname}>{children}</RouteErrorBoundary>;
}

export default function App() {
  // Brief 700ms startup animation when the user reloads or opens the website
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
            <AppRoutesWrapper>
              <Suspense fallback={<PageLoader />}>
              <Routes>
                {/* Public Marketplace & Player Routes */}
                <Route element={<PublicLayout />}>
                  <Route path="/" element={<HomePage />} />
                  <Route path="/download" element={<AppDownloadPage />} />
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
                  <Route path="/u/:userId" element={<PlayerProfilePage />} />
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
            </AppRoutesWrapper>
            <FloatingChatWidget />
          </BrowserRouter>
        </AuthProvider>
      </ToastProvider>
    </QueryClientProvider>
  );
}
