import React, { useState, useEffect } from 'react';
import SearchWithFilters from '@/components/shared/SearchWithFilters';
import ActivityResultCard from './components/ActivityResultCard';
import AddToTripModal from './components/AddToTripModal';
import { placesService } from '@/services/placesService';
import { Place } from '@/types/models';

const SearchResultsPage = () => {
  const [searchValue, setSearchValue] = useState('');
  const [results, setResults] = useState<Place[]>([]);
  const [loading, setLoading] = useState(false);

  // Modal State
  const [selectedPlace, setSelectedPlace] = useState<Place | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  useEffect(() => {
    const fetchResults = async () => {
      if (!searchValue.trim()) {
        setResults([]);
        return;
      }
      try {
        setLoading(true);
        const data = await placesService.searchPlaces(searchValue);
        setResults(data);
      } catch (err) {
        console.error('Failed to search places', err);
      } finally {
        setLoading(false);
      }
    };

    const timer = setTimeout(() => {
      fetchResults();
    }, 500); // 500ms debounce

    return () => clearTimeout(timer);
  }, [searchValue]);

  const handleAddToTrip = (place: Place) => {
    setSelectedPlace(place);
    setIsModalOpen(true);
  };

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto px-4 md:px-8 py-8">
      <SearchWithFilters 
        searchPlaceholder="Search destinations, activities, or places..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
      />

      <div>
        <h1 className="text-2xl font-bold mb-1">
          {searchValue.trim() ? (
            loading ? 'Searching...' : `${results.length} Results Found`
          ) : (
            'Search for Places & Activities'
          )}
        </h1>
        <p className="text-base-content/60 mb-6">
          {searchValue.trim() ? `Showing results for "${searchValue}"` : 'Type in the search bar above to discover amazing places to add to your itinerary.'}
        </p>
        
        <div className="bg-base-100 border border-base-200 rounded-2xl overflow-hidden shadow-sm">
          {!searchValue.trim() ? (
             <div className="text-center py-10 text-base-content/50">Start typing to explore destinations worldwide.</div>
          ) : loading ? (
             <div className="text-center py-10 text-base-content/50">
               <span className="loading loading-spinner text-primary"></span>
             </div>
          ) : results.length > 0 ? (
            results.map(place => (
              <ActivityResultCard 
                key={place.id}
                title={place.name}
                location={place.formattedAddress || place.country || 'Unknown Location'}
                rating={place.rating ?? undefined}
                priceRange={place.priceLevel != null ? '$'.repeat(place.priceLevel) : ''}
                description={place.types.join(', ').replace(/_/g, ' ')}
                imageUrl={place.photoRef ? `/api/places/photo?photoRef=${place.photoRef}&maxWidth=400` : ''}
                onAddToTrip={() => handleAddToTrip(place)}
              />
            ))
          ) : (
            <div className="text-center py-10 text-base-content/50">No places found matching your search.</div>
          )}
        </div>
      </div>

      <AddToTripModal 
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        place={selectedPlace}
      />
    </div>
  );
};

export default SearchResultsPage;
