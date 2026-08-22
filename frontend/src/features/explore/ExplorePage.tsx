import { useState, useEffect, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { PlusIcon } from '@phosphor-icons/react';
import HeroBanner from './components/HeroBanner';
import DestinationCard from './components/DestinationCard';
import PreviousTripCard from './components/PreviousTripCard';
import SearchWithFilters from '@/components/shared/SearchWithFilters';
import { mockDestinations, Destination } from '@/mock/destinations';
import { tripService } from '@/services/tripService';
import { TripListItem, TripStatus } from '@/types/models';

// Helper to randomly shuffle an array
function shuffleArray<T>(array: T[]): T[] {
  const arr = [...array];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

const ExplorePage = () => {
  const navigate = useNavigate();
  const [searchValue, setSearchValue] = useState('');
  const [trips, setTrips] = useState<TripListItem[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Randomize / shuffle regional selections on mount
  const [shuffledDestinations, setShuffledDestinations] = useState<Destination[]>(() =>
    shuffleArray(mockDestinations)
  );

  useEffect(() => {
    setShuffledDestinations(shuffleArray(mockDestinations));
  }, []);

  useEffect(() => {
    tripService.getAll({ limit: 3 })
      .then(setTrips)
      .catch(console.error)
      .finally(() => setIsLoading(false));
  }, []);
  
  const filteredDestinations = useMemo(() => {
    if (!searchValue.trim()) return shuffledDestinations;
    const q = searchValue.toLowerCase();
    return shuffledDestinations.filter(d => 
      d.name.toLowerCase().includes(q) ||
      d.description.toLowerCase().includes(q) ||
      d.country.toLowerCase().includes(q) ||
      d.region.toLowerCase().includes(q)
    );
  }, [searchValue, shuffledDestinations]);

  const previousTrips = useMemo(() => {
    let completed = trips.filter(t => t.status === TripStatus.COMPLETED);
    // If no completed trips, show recent trips for preview
    if (completed.length === 0 && trips.length > 0) completed = trips;
    
    if (searchValue.trim()) {
      const q = searchValue.toLowerCase();
      completed = completed.filter(t => t.title.toLowerCase().includes(q));
    }
    return completed;
  }, [searchValue, trips]);

  const handleDestinationClick = (dest: Destination) => {
    navigate(`/trips/new?destination=${encodeURIComponent(dest.name)}&country=${encodeURIComponent(dest.country || '')}`);
  };

  const handleQuickPlan = (dest: Destination) => {
    navigate(`/trips/new?destination=${encodeURIComponent(dest.name)}&country=${encodeURIComponent(dest.country || '')}`);
  };

  return (
    <div className="w-full pb-20">
      <div className="max-w-screen-xl mx-auto px-4 md:px-8 py-6 flex flex-col gap-12">
        
        {/* Hero Section */}
        <section>
          <HeroBanner 
            title="Your Next Trip Awaits"
            subtitle="Discover incredible destinations, build seamless multi-day schedules, and share journeys with explorers."
          />
          {/* Search Bar */}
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
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-black text-base-content tracking-tight">Top Regional Selections</h2>
              <p className="text-xs text-base-content/60 mt-0.5">Curated travel inspiration from around the globe</p>
            </div>
            <button
              onClick={() => setShuffledDestinations(shuffleArray(mockDestinations))}
              className="text-xs font-bold text-primary hover:underline cursor-pointer"
            >
              Shuffle Places ↻
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
            {isLoading ? (
              Array(8).fill(0).map((_, i) => (
                <div 
                  key={i} 
                  className="card bg-base-100 border border-base-200 rounded-3xl overflow-hidden shadow-xs flex flex-col justify-between"
                >
                  <div className="aspect-[4/3] w-full bg-base-300 animate-pulse" />
                  <div className="p-5 flex flex-col gap-2">
                    <div className="h-5 w-3/4 bg-base-300 rounded-lg animate-pulse" />
                    <div className="h-3 w-full bg-base-300 rounded-md animate-pulse" />
                    <div className="h-3 w-2/3 bg-base-300 rounded-md animate-pulse" />
                    <div className="pt-2 flex justify-between">
                      <div className="h-4 w-24 bg-base-300 rounded-md animate-pulse" />
                      <div className="h-4 w-4 bg-base-300 rounded-full animate-pulse" />
                    </div>
                  </div>
                </div>
              ))
            ) : filteredDestinations.length > 0 ? (
              filteredDestinations.slice(0, 8).map((dest) => (
                <DestinationCard 
                  key={dest.name}
                  imageUrl={dest.imageUrl}
                  name={dest.name}
                  country={dest.country}
                  region={dest.region}
                  description={dest.description}
                  onClick={() => handleDestinationClick(dest)}
                  onQuickPlan={() => handleQuickPlan(dest)}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-base-content/50 bg-base-100 rounded-3xl border border-base-200">
                No destinations matching "{searchValue}" found. Try another search.
              </div>
            )}
          </div>
        </section>

        {/* Previous Trips */}
        <section>
          <div className="flex items-center justify-between mb-6">
            <div>
              <h2 className="text-2xl font-black text-base-content tracking-tight">Previous Trips</h2>
              <p className="text-xs text-base-content/60 mt-0.5">Revisit your completed journeys and itineraries</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
            {isLoading ? (
              Array(3).fill(0).map((_, i) => (
                <div 
                  key={i} 
                  className="flex items-center gap-4 p-4 bg-base-100 border border-base-200 rounded-2xl"
                >
                  <div className="w-16 h-16 rounded-xl bg-base-300 animate-pulse shrink-0" />
                  <div className="flex-1 min-w-0 flex flex-col gap-2">
                    <div className="h-4 w-3/4 bg-base-300 rounded animate-pulse" />
                    <div className="h-3 w-1/2 bg-base-300 rounded animate-pulse" />
                    <div className="h-3 w-1/4 bg-base-300 rounded animate-pulse" />
                  </div>
                </div>
              ))
            ) : previousTrips.length > 0 ? (
              previousTrips.map(trip => (
                <PreviousTripCard 
                  key={trip.id}
                  trip={trip as any}
                  onClick={() => navigate(`/trips/${trip.id}`)}
                />
              ))
            ) : (
              <div className="col-span-full text-center py-12 text-base-content/50 bg-base-100 rounded-3xl border border-base-200">
                You haven't planned or completed any trips yet. Click the + button below to start your first journey!
              </div>
            )}
          </div>
        </section>

      </div>

      {/* Floating Action Button with Tooltip */}
      <div 
        className="fixed bottom-8 right-8 z-40 tooltip tooltip-left" 
        data-tip="Create New Trip"
      >
        <button 
          onClick={() => navigate('/trips/new')}
          aria-label="Create New Trip"
          className="btn btn-primary btn-circle btn-lg shadow-2xl hover:scale-110 active:scale-95 transition-transform cursor-pointer"
        >
          <PlusIcon weight="bold" size={26} />
        </button>
      </div>
    </div>
  );
};

export default ExplorePage;
