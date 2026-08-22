import React, { useState, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusIcon } from '@phosphor-icons/react';
import HeroBanner from './components/HeroBanner';
import DestinationCard from './components/DestinationCard';
import PreviousTripCard from './components/PreviousTripCard';
import SearchWithFilters from '@/components/shared/SearchWithFilters';
import { mockDestinations } from '@/mock/destinations';
import { mockTrips } from '@/mock/trips';
import { TripStatus } from '@/types/models';

const ExplorePage = () => {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState('');
  
  const filteredDestinations = useMemo(() => {
    if (!searchValue.trim()) return mockDestinations;
    const q = searchValue.toLowerCase();
    return mockDestinations.filter(d => 
      d.name.toLowerCase().includes(q) || d.description.toLowerCase().includes(q)
    );
  }, [searchValue]);

  const previousTrips = useMemo(() => {
    let trips = mockTrips.filter(t => t.status === TripStatus.COMPLETED);
    if (searchValue.trim()) {
      const q = searchValue.toLowerCase();
      trips = trips.filter(t => t.title.toLowerCase().includes(q));
    }
    return trips;
  }, [searchValue]);

  return (
    <div className="w-full pb-20">
      <div className="max-w-screen-xl mx-auto px-4 md:px-8 py-6 flex flex-col gap-12">
        
        {/* Hero Section */}
        <section>
          <HeroBanner 
            title="Your Next Adventure Awaits"
            subtitle="Discover incredible destinations and meticulously planned itineraries from our community of travelers."
            backgroundImageUrl="https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=1200&auto=format&fit=crop"
          />
          <div className="mt-8">
            <SearchWithFilters 
              searchPlaceholder="Where would you like to explore?..."
              searchValue={searchValue}
              onSearchChange={setSearchValue}
            />
          </div>
        </section>

        {/* Top Regional Selections */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Top Regional Selections</h2>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {filteredDestinations.length > 0 ? (
              filteredDestinations.map((dest) => (
                <DestinationCard 
                  key={dest.name}
                  imageUrl={dest.imageUrl}
                  name={dest.name}
                  description={dest.description}
                  onClick={() => {}}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-8 text-base-content/50">No destinations found.</div>
            )}
          </div>
        </section>

        {/* Previous Trips */}
        <section>
          <h2 className="text-2xl font-bold mb-6">Previous Trips</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {previousTrips.length > 0 ? (
              previousTrips.map(trip => (
                <PreviousTripCard 
                  key={trip.id}
                  trip={trip}
                  onClick={() => navigate(`/trips/${trip.id}`)}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-8 text-base-content/50">No trips found.</div>
            )}
          </div>
        </section>

      </div>

      {/* Floating Action Button */}
      <button 
        onClick={() => navigate('/trips/new')}
        className="fixed bottom-8 right-8 btn btn-primary btn-circle btn-lg shadow-lg"
      >
        <PlusIcon weight="bold" size={24} />
      </button>
    </div>
  );
};

export default ExplorePage;
