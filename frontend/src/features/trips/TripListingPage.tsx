import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import SearchWithFilters from '@/components/shared/SearchWithFilters';
import TripCard from './components/TripCard';
import { mockTrips } from '@/mock/trips';
import { TripStatus } from '@/types/models';

const TripListingPage = () => {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState('');

  // Single-pass partition: avoids three separate O(n) filter passes per render
  const { ongoingTrips, upcomingTrips, completedTrips } = useMemo(() => {
    const ongoing: typeof mockTrips = [];
    const upcoming: typeof mockTrips = [];
    const completed: typeof mockTrips = [];
    for (const t of mockTrips) {
      if (t.status === TripStatus.ACTIVE)     ongoing.push(t);
      else if (t.status === TripStatus.PLANNED)   upcoming.push(t);
      else if (t.status === TripStatus.COMPLETED) completed.push(t);
    }
    return { ongoingTrips: ongoing, upcomingTrips: upcoming, completedTrips: completed };
  }, []); // mockTrips is static; re-derive when source changes in the future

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
        onGroupBy={() => {}}
        onFilter={() => {}}
        onSortBy={() => {}}
      />

      {ongoingTrips.length > 0 && (
        <section>
          <h2 className="text-xl font-bold mb-4">Ongoing Trips</h2>
          <div className="flex flex-col gap-4">
            {ongoingTrips.map(trip => (
              <TripCard 
                key={trip.id} 
                trip={trip} 
                variant="ongoing"
                onAction={() => handleTripAction(trip.id, '/itinerary')}
              />
            ))}
          </div>
        </section>
      )}

      {upcomingTrips.length > 0 && (
        <section>
          <h2 className="text-xl font-bold mb-4">Upcoming Trips</h2>
          <div className="flex flex-col gap-4">
            {upcomingTrips.map(trip => (
              <TripCard 
                key={trip.id} 
                trip={trip} 
                variant="upcoming"
                onAction={() => handleTripAction(trip.id, '/itinerary')}
              />
            ))}
          </div>
        </section>
      )}

      {completedTrips.length > 0 && (
        <section>
          <h2 className="text-xl font-bold mb-4">Completed Trips</h2>
          <div className="flex flex-col gap-4">
            {completedTrips.map(trip => (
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
    </div>
  );
};

export default TripListingPage;
