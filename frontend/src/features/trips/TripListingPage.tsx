import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchWithFilters from '@/components/shared/SearchWithFilters';
import TripCard from './components/TripCard';
import { tripService } from '@/services/tripService';
import { TripListItem, TripStatus } from '@/types/models';

export const TripListingPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState('');
  const [groupBy, setGroupBy] = useState('status');
  const [filterBy, setFilterBy] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');
  const [trips, setTrips] = useState<TripListItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      setLoading(true);
      const res = await tripService.getAll();
      const list = Array.isArray(res) ? res : ((res as any)?.data || []);
      setTrips(list);
    } catch (err) {
      console.error('Failed to fetch trips:', err);
    } finally {
      setLoading(false);
    }
  };

  const processedTrips = useMemo(() => {
    let result = [...trips];

    // Filter by search
    if (searchValue.trim()) {
      const q = searchValue.toLowerCase();
      result = result.filter((t) => t.title.toLowerCase().includes(q));
    }

    // Filter by status
    if (filterBy !== 'all') {
      result = result.filter((t) => t.status === filterBy);
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'date-desc') {
        return new Date(b.startDate).getTime() - new Date(a.startDate).getTime();
      }
      if (sortBy === 'date-asc') {
        return new Date(a.startDate).getTime() - new Date(b.startDate).getTime();
      }
      if (sortBy === 'title-asc') {
        return a.title.localeCompare(b.title);
      }
      return 0;
    });

    return result;
  }, [trips, searchValue, filterBy, sortBy]);

  // Grouping
  const { ongoingTrips, upcomingTrips, completedTrips, flatTrips } = useMemo(() => {
    if (groupBy === 'none') {
      return { ongoingTrips: [], upcomingTrips: [], completedTrips: [], flatTrips: processedTrips };
    }

    const ongoing: TripListItem[] = [];
    const upcoming: TripListItem[] = [];
    const completed: TripListItem[] = [];

    for (const t of processedTrips) {
      if (t.status === TripStatus.ACTIVE) ongoing.push(t);
      else if (t.status === TripStatus.PLANNED) upcoming.push(t);
      else if (t.status === TripStatus.COMPLETED) completed.push(t);
      else upcoming.push(t); // Drafts
    }
    return { ongoingTrips: ongoing, upcomingTrips: upcoming, completedTrips: completed, flatTrips: [] };
  }, [processedTrips, groupBy]);

  const handleTripAction = (id: string, path: string) => {
    navigate(`/trips/${id}${path}`);
  };

  return (
    <div className="max-w-screen-xl mx-auto px-4 md:px-8 py-6 flex flex-col gap-10">
      <div className="flex flex-col gap-2">
        <h1 className="text-3xl font-bold">My Trips</h1>
        <p className="text-base-content/60">Manage your planned and completed itineraries.</p>
      </div>

      <SearchWithFilters
        searchPlaceholder="Search your planned or previous itineraries..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        groupBy={{
          options: [
            { label: 'Group by: Status', value: 'status' },
            { label: 'Group by: None', value: 'none' },
          ],
          value: groupBy,
          onChange: setGroupBy,
        }}
        filter={{
          options: [
            { label: 'Filter: All Trips', value: 'all' },
            { label: 'Status: Active', value: TripStatus.ACTIVE },
            { label: 'Status: Planned', value: TripStatus.PLANNED },
            { label: 'Status: Completed', value: TripStatus.COMPLETED },
          ],
          value: filterBy,
          onChange: setFilterBy,
        }}
        sortBy={{
          options: [
            { label: 'Sort by: Date (Newest)', value: 'date-desc' },
            { label: 'Sort by: Date (Oldest)', value: 'date-asc' },
            { label: 'Sort by: Title (A-Z)', value: 'title-asc' },
          ],
          value: sortBy,
          onChange: setSortBy,
        }}
      />

      {loading ? (
        <div className="py-20 text-center flex flex-col items-center gap-3">
          <span className="loading loading-spinner loading-lg text-primary"></span>
          <p className="text-sm text-base-content/60 font-semibold">Loading your trips...</p>
        </div>
      ) : (
        <>
          {groupBy === 'none' && flatTrips.length > 0 && (
            <section>
              <div className="flex flex-col gap-4">
                {flatTrips.map((trip) => (
                  <TripCard
                    key={trip.id}
                    trip={trip}
                    variant={
                      trip.status === TripStatus.COMPLETED
                        ? 'completed'
                        : trip.status === TripStatus.ACTIVE
                        ? 'ongoing'
                        : 'upcoming'
                    }
                    onAction={() => handleTripAction(trip.id, '')}
                  />
                ))}
              </div>
            </section>
          )}

          {groupBy === 'status' && ongoingTrips.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-4">Ongoing Trips</h2>
              <div className="flex flex-col gap-4">
                {ongoingTrips.map((trip) => (
                  <TripCard
                    key={trip.id}
                    trip={trip}
                    variant="ongoing"
                    onAction={() => handleTripAction(trip.id, '')}
                  />
                ))}
              </div>
            </section>
          )}

          {groupBy === 'status' && upcomingTrips.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-4">Upcoming Trips</h2>
              <div className="flex flex-col gap-4">
                {upcomingTrips.map((trip) => (
                  <TripCard
                    key={trip.id}
                    trip={trip}
                    variant="upcoming"
                    onAction={() => handleTripAction(trip.id, '')}
                  />
                ))}
              </div>
            </section>
          )}

          {groupBy === 'status' && completedTrips.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-4">Completed Trips</h2>
              <div className="flex flex-col gap-4">
                {completedTrips.map((trip) => (
                  <TripCard
                    key={trip.id}
                    trip={trip}
                    variant="completed"
                    onAction={() => handleTripAction(trip.id, '')}
                  />
                ))}
              </div>
            </section>
          )}

          {processedTrips.length === 0 && (
            <div className="text-center py-20 border-2 border-dashed border-base-300 rounded-3xl p-8">
              <p className="text-base-content/60 text-lg font-semibold">No trips found matching your criteria.</p>
              <p className="text-xs text-base-content/40 mt-1">Create a new trip to start planning your journey.</p>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default TripListingPage;
