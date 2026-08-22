import { BrowserRouter, Routes, Route } from 'react-router-dom';

import PublicLayout from './components/layout/PublicLayout';
import AuthGuard from './components/layout/AuthGuard';
import AppShell from './components/layout/AppShell';
import AdminGuard from './components/layout/AdminGuard';

import LoginPage from './features/auth/LoginPage';
import RegisterPage from './features/auth/RegisterPage';
import SharedTripPage from './features/shared/SharedTripPage';
import ExplorePage from './features/explore/ExplorePage';
import TripListingPage from './features/trips/TripListingPage';
import CreateTripPage from './features/trips/CreateTripPage';
import ItineraryBuilderPage from './features/itinerary/ItineraryBuilderPage';
import ItineraryViewPage from './features/itinerary-view/ItineraryViewPage';
import CalendarViewPage from './features/calendar/CalendarViewPage';
import CommunityFeedPage from './features/community/CommunityFeedPage';
import SearchResultsPage from './features/search/SearchResultsPage';
import UserProfilePage from './features/profile/UserProfilePage';
import AdminDashboardPage from './features/admin/AdminDashboardPage';
import NotFoundPage from './features/errors/NotFoundPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public routes */}
        <Route element={<PublicLayout />}>
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/shared/:slug" element={<SharedTripPage />} />
        </Route>

        {/* Authenticated routes */}
        <Route element={<AuthGuard />}>
          <Route element={<AppShell />}>
            <Route index element={<ExplorePage />} />
            <Route path="/trips" element={<TripListingPage />} />
            <Route path="/trips/new" element={<CreateTripPage />} />
            <Route path="/trips/:tripId/itinerary" element={<ItineraryBuilderPage />} />
            <Route path="/trips/:tripId" element={<ItineraryViewPage />} />
            <Route path="/calendar" element={<CalendarViewPage />} />
            <Route path="/community" element={<CommunityFeedPage />} />
            <Route path="/search" element={<SearchResultsPage />} />
            <Route path="/profile" element={<UserProfilePage />} />

            {/* Admin sub-route */}
            <Route element={<AdminGuard />}>
              <Route path="/admin" element={<AdminDashboardPage />} />
            </Route>
          </Route>
        </Route>

        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
