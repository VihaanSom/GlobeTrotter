import { lazy, Suspense, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import AuthGuard from './components/layout/AuthGuard';
import AdminGuard from './components/layout/AdminGuard';
import AppShell from './components/layout/AppShell';
import PublicLayout from './components/layout/PublicLayout';
import ToastContainer from './components/ui/ToastContainer';
import GlobalLoader from './components/ui/GlobalLoader';
import { useAuthStore } from './stores/authStore';
import { Role } from './types/models';

// Lazy-loaded feature pages
const LoginPage = lazy(() => import('./features/auth/LoginPage'));
const SignUpPage = lazy(() => import('./features/auth/SignUpPage'));
const ForgotPasswordPage = lazy(() => import('./features/auth/ForgotPasswordPage'));
const ExplorePage = lazy(() => import('./features/explore/ExplorePage'));
const TripListingPage = lazy(() => import('./features/trips/TripListingPage'));
const CreateTripPage = lazy(() => import('./features/trips/CreateTripPage'));
const ItineraryBuilderPage = lazy(() => import('./features/trips/ItineraryBuilderPage'));
const ItineraryViewPage = lazy(() => import('./features/trips/ItineraryViewPage'));
const CalendarViewPage = lazy(() => import('./features/calendar/CalendarViewPage'));
const CommunityFeedPage = lazy(() => import('./features/community/CommunityFeedPage'));
const SearchResultsPage = lazy(() => import('./features/search/SearchResultsPage'));
const UserProfilePage = lazy(() => import('./features/profile/ProfilePage'));
const AdminDashboardPage = lazy(() => import('./features/admin/AdminDashboardPage'));
const SharedTripPage = lazy(() => import('./features/shared/SharedTripPage'));
const NotFoundPage = lazy(() => import('./features/errors/NotFoundPage'));

// Route guard to prevent Admins from accessing user features (redirects to /admin)
function AdminRestrictedUserRoute({ children }: { children: React.ReactNode }) {
  const user = useAuthStore((s) => s.user);
  if (user && (user.role === Role.ADMIN || (user.role as string) === 'ADMIN')) {
    return <Navigate to="/admin" replace />;
  }
  return <>{children}</>;
}

const PageLoader = () => (
  <div className="flex items-center justify-center min-h-[60vh]">
    <div className="relative flex items-center justify-center w-20 h-20">
      <div className="absolute w-16 h-16 border-2 border-primary/40 bg-primary/10 animate-squircle-spin shadow-xl shadow-primary/20" />
      <div className="absolute w-12 h-12 border border-primary/60 bg-primary/20 animate-squircle-reverse" />
      <div className="absolute w-6 h-6 bg-primary animate-squircle-pulse shadow-md" />
    </div>
  </div>
);

export function App() {
  const initializeAuth = useAuthStore((s) => s.initializeAuth);

  useEffect(() => {
    initializeAuth();
  }, [initializeAuth]);

  return (
    <BrowserRouter>
      <GlobalLoader />
      <ToastContainer />
      <Suspense fallback={<PageLoader />}>
        <Routes>
          {/* Public routes */}
          <Route element={<PublicLayout />}>
            <Route path="/login" element={<LoginPage />} />
            <Route path="/signup" element={<SignUpPage />} />
            <Route path="/register" element={<Navigate to="/signup" replace />} />
            <Route path="/forgot-password" element={<ForgotPasswordPage />} />
            <Route path="/shared/:slug" element={<SharedTripPage />} />
          </Route>

          {/* Authenticated routes */}
          <Route element={<AuthGuard />}>
            <Route element={<AppShell />}>
              <Route index element={<AdminRestrictedUserRoute><ExplorePage /></AdminRestrictedUserRoute>} />
              <Route path="/trips" element={<AdminRestrictedUserRoute><TripListingPage /></AdminRestrictedUserRoute>} />
              <Route path="/trips/new" element={<AdminRestrictedUserRoute><CreateTripPage /></AdminRestrictedUserRoute>} />
              <Route path="/trips/:tripId/itinerary" element={<AdminRestrictedUserRoute><ItineraryBuilderPage /></AdminRestrictedUserRoute>} />
              <Route path="/trips/:tripId" element={<AdminRestrictedUserRoute><ItineraryViewPage /></AdminRestrictedUserRoute>} />
              <Route path="/calendar" element={<AdminRestrictedUserRoute><CalendarViewPage /></AdminRestrictedUserRoute>} />
              <Route path="/community" element={<AdminRestrictedUserRoute><CommunityFeedPage /></AdminRestrictedUserRoute>} />
              <Route path="/search" element={<AdminRestrictedUserRoute><SearchResultsPage /></AdminRestrictedUserRoute>} />
              <Route path="/profile" element={<AdminRestrictedUserRoute><UserProfilePage /></AdminRestrictedUserRoute>} />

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
