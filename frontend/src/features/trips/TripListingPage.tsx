import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchWithFilters from '@/components/shared/SearchWithFilters';
import TripCard from './components/TripCard';
import { TripStatus, TripListItem } from '@/types/models';
import { tripService } from '@/services/tripService';
import Skeleton from '@/components/ui/Skeleton';
import Button from '@/components/ui/Button';
import Modal from '@/components/ui/Modal';
import { TrashIcon } from '@phosphor-icons/react';

export const TripListingPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState('');
  const [groupBy, setGroupBy] = useState('status');
  const [filterBy, setFilterBy] = useState('all');
  const [sortBy, setSortBy] = useState('date-desc');
  
  const [trips, setTrips] = useState<TripListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [tripToDelete, setTripToDelete] = useState<string | null>(null);

  const fetchTrips = async () => {
    setIsLoading(true);
    try {
      const data = await tripService.getAll();
      setTrips(data);
    } catch (err) {
      console.error('Failed to load trips', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchTrips();
  }, []);

  const confirmDeleteTrip = async () => {
    if (!tripToDelete) return;
    try {
      await tripService.deleteTrip(tripToDelete);
      fetchTrips();
      setTripToDelete(null);
    } catch (err) {
      console.error('Failed to delete trip', err);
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
        return new Date(a.startDate).getTime() - new Date(a.startDate).getTime();
      }
      if (sortBy === 'title-asc') {
        return a.title.localeCompare(b.title);
      }
      return 0;
    });

    return result;
  }, [searchValue, filterBy, sortBy, trips]);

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
      else upcoming.push(t); // Drafts go to upcoming
    }
    return { ongoingTrips: ongoing, upcomingTrips: upcoming, completedTrips: completed, flatTrips: [] };
  }, [processedTrips, groupBy]);

  const handleTripAction = (id: string, path: string) => {
    navigate(`/trips/${id}${path}`);
  };

  const renderTripCard = (trip: TripListItem, variant: 'ongoing' | 'upcoming' | 'completed') => (
    <TripCard 
      key={trip.id}
      trip={trip} 
      variant={variant}
      onAction={() => handleTripAction(trip.id, variant === 'completed' ? '' : '/itinerary')}
      onView={() => handleTripAction(trip.id, '')}
      onDelete={(e) => { e.stopPropagation(); setTripToDelete(trip.id); }}
    />
  );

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

      {isLoading ? (
        <div className="flex flex-col gap-4">
          {Array(3).fill(0).map((_, i) => (
            <div key={i} className="h-32 w-full">
              <Skeleton variant="rect" className="w-full h-full rounded-2xl" />
            </div>
          ))}
        </div>
      ) : (
        <>
          {groupBy === 'none' && flatTrips.length > 0 && (
            <section>
              <div className="flex flex-col gap-4">
                {flatTrips.map(trip => renderTripCard(
                  trip, 
                  trip.status === TripStatus.COMPLETED ? 'completed' : trip.status === TripStatus.ACTIVE ? 'ongoing' : 'upcoming'
                ))}
              </div>
            </section>
          )}

          {groupBy === 'status' && ongoingTrips.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-4">Ongoing Trips</h2>
              <div className="flex flex-col gap-4">
                {ongoingTrips.map(trip => renderTripCard(trip, 'ongoing'))}
              </div>
            </section>
          )}

          {groupBy === 'status' && upcomingTrips.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-4">Upcoming Trips</h2>
              <div className="flex flex-col gap-4">
                {upcomingTrips.map(trip => renderTripCard(trip, 'upcoming'))}
              </div>
            </section>
          )}

          {groupBy === 'status' && completedTrips.length > 0 && (
            <section>
              <h2 className="text-xl font-bold mb-4">Completed Trips</h2>
              <div className="flex flex-col gap-4">
                {completedTrips.map(trip => renderTripCard(trip, 'completed'))}
              </div>
            </section>
          )}

          {processedTrips.length === 0 && (
            <div className="text-center py-20 bg-base-100 rounded-3xl border border-base-200">
              <p className="text-base-content/60 text-lg mb-4">No trips found matching your criteria.</p>
              <Button variant="primary" onClick={() => navigate('/trips/new')}>Plan a New Trip</Button>
            </div>
          )}
        </>
      )}

      <Modal 
        isOpen={!!tripToDelete} 
        onClose={() => setTripToDelete(null)}
        title="Delete Trip"
      >
        <p className="py-4">Are you sure you want to delete this trip? This action cannot be undone.</p>
        <div className="flex justify-end gap-2 mt-4">
          <Button variant="ghost" onClick={() => setTripToDelete(null)}>Cancel</Button>
          <Button variant="primary" className="bg-error hover:bg-error/90 text-error-content border-none" onClick={confirmDeleteTrip}>Delete</Button>
        </div>
      </Modal>
    </div>
  );
};

export default TripListingPage;
