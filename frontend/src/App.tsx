import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom';

import PublicLayout from './components/layout/PublicLayout';
import AuthGuard from './components/layout/AuthGuard';
import AppShell from './components/layout/AppShell';
import AdminGuard from './components/layout/AdminGuard';
import ToastContainer from './components/ui/ToastContainer';
import GlobalLoader from './components/ui/GlobalLoader';
import { useAuthStore } from './stores/authStore';
import { useLoadingStore } from './stores/loadingStore';

// Route-level code splitting: each page is its own chunk
const LoginPage             = lazy(() => import('./features/auth/LoginPage'));
const SignUpPage            = lazy(() => import('./features/auth/SignUpPage'));
const ForgotPasswordPage    = lazy(() => import('./features/auth/ForgotPasswordPage'));
const SharedTripPage        = lazy(() => import('./features/shared/SharedTripPage'));
const ExplorePage           = lazy(() => import('./features/explore/ExplorePage'));
const TripListingPage       = lazy(() => import('./features/trips/TripListingPage'));
const CreateTripPage        = lazy(() => import('./features/trips/CreateTripPage'));
const ItineraryBuilderPage  = lazy(() => import('./features/trips/ItineraryBuilderPage'));
const ItineraryViewPage     = lazy(() => import('./features/trips/ItineraryViewPage'));
const CalendarViewPage      = lazy(() => import('./features/calendar/CalendarViewPage'));
const CommunityFeedPage     = lazy(() => import('./features/community/CommunityFeedPage'));
const SearchResultsPage     = lazy(() => import('./features/search/SearchResultsPage'));
const UserProfilePage       = lazy(() => import('./features/profile/ProfilePage'));
const AdminDashboardPage    = lazy(() => import('./features/admin/AdminDashboardPage'));
const NotFoundPage          = lazy(() => import('./features/errors/NotFoundPage'));

/** Route listener that cleans up page-transition loaders seamlessly once new route is ready */
const RouteTransitionListener = () => {
  const location = useLocation();
  const hideLoader = useLoadingStore((s) => s.hideLoader);

  useEffect(() => {
    // Give browser a frame to complete DOM paint before clearing loader
    const timer = setTimeout(() => {
      hideLoader();
    }, 80);
    return () => clearTimeout(timer);
  }, [location.pathname, hideLoader]);

  return null;
};

/** Full-screen squircle loader shown while a lazy chunk loads */
const PageLoader = () => <GlobalLoader forceShow={true} message="Loading..." />;

function App() {
  const initializeAuth = useAuthStore((s) => s.initializeAuth);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return (
    <BrowserRouter>
      <RouteTransitionListener />
      <GlobalLoader />
      <ToastContainer />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public routes */}
          <Route element={<PublicLayout />}>
            <Route path="/login"            element={<LoginPage />} />
            <Route path="/signup"           element={<SignUpPage />} />
            <Route path="/register"         element={<Navigate to="/signup" replace />} />
            <Route path="/forgot-password"  element={<ForgotPasswordPage />} />
            <Route path="/shared/:slug"     element={<SharedTripPage />} />
          </Route>

          {/* Authenticated routes */}
          <Route element={<AuthGuard />}>
            <Route element={<AppShell />}>
              <Route index                                  element={<ExplorePage />} />
              <Route path="/trips"                          element={<TripListingPage />} />
              <Route path="/trips/new"                      element={<CreateTripPage />} />
              <Route path="/trips/:tripId/itinerary"        element={<ItineraryBuilderPage />} />
              <Route path="/trips/:tripId"                  element={<ItineraryViewPage />} />
              <Route path="/calendar"                       element={<CalendarViewPage />} />
              <Route path="/community"                      element={<CommunityFeedPage />} />
              <Route path="/search"                         element={<SearchResultsPage />} />
              <Route path="/profile"                        element={<UserProfilePage />} />

              {/* Admin sub-route */}
              <Route element={<AdminGuard />}>
                <Route path="/admin" element={<AdminDashboardPage />} />
              </Route>
            </Route>
          </Route>

          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Suspense>
    </BrowserRouter>
  );
}

export default App;
