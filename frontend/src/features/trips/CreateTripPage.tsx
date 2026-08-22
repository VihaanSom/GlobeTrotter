import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import CreateTripForm from './components/CreateTripForm';
import ActivitySuggestionCard from './components/ActivitySuggestionCard';
import { mockActivityResults } from '@/mock/activityResults';
import { tripService } from '@/services/tripService';
import { stopService } from '@/services/stopService';
import { placesService } from '@/services/placesService';
import { PlacePrediction } from '@/types/models';

interface SuggestionItem {
  id?: string;
  title: string;
  imageUrl: string;
  category: string;
}

const DEFAULT_SUGGESTIONS: SuggestionItem[] = mockActivityResults.slice(0, 6).map((act, idx) => ({
  id: act.id || String(idx),
  title: act.title,
  imageUrl: act.imageUrl,
  category: 'SIGHTSEEING',
}));

const CreateTripPage = () => {
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = useState(false);
  const [selectedDestination, setSelectedDestination] = useState<PlacePrediction | null>(null);
  const [suggestions, setSuggestions] = useState<SuggestionItem[]>(DEFAULT_SUGGESTIONS);

  // Dynamically load suggestions when destination is chosen
  useEffect(() => {
    if (!selectedDestination) return;

    let cancelled = false;
    const loadDynamicSuggestions = async () => {
      try {
        const places = await placesService.searchPlaces(selectedDestination.mainText);
        if (cancelled) return;
        if (places && places.length > 0) {
          const mapped: SuggestionItem[] = places.slice(0, 6).map((p) => ({
            id: p.id,
            title: p.name,
            imageUrl: p.photoRef
              ? `/api/places/photo?photoRef=${p.photoRef}&maxWidth=400`
              : 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=400&auto=format&fit=crop',
            category: p.types?.[0]?.toUpperCase() || 'SIGHTSEEING',
          }));
          setSuggestions(mapped);
        }
      } catch (e) {
        console.error('Failed to load places for destination', e);
      }
    };

    loadDynamicSuggestions();
    return () => {
      cancelled = true;
    };
  }, [selectedDestination]);

  const handleCreate = async (data: any) => {
    try {
      setIsLoading(true);
      const newTrip = await tripService.create({
        title: data.title,
        startDate: data.startDate,
        endDate: data.endDate,
        totalBudget: data.totalBudget,
        currency: data.currency || 'INR',
      });
      
      if (data.destination) {
        await stopService.create(newTrip.id, {
          googlePlaceId: data.destination.googlePlaceId,
          arrivalDate: data.startDate,
          departureDate: data.endDate,
        });
      }

      navigate(`/trips/${newTrip.id}/itinerary`);
    } catch (error) {
      console.error('Failed to create trip', error);
      // Fallback for UI testing if backend is down
      navigate('/trips/trip-new/itinerary');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-8 min-h-[calc(100vh-4rem)] p-4 md:p-8">
      {/* Left Panel */}
      <div className="bg-base-100 border border-base-200 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-center">
        <CreateTripForm 
          onSubmit={handleCreate} 
          onDestinationChange={setSelectedDestination}
          isLoading={isLoading} 
        />
      </div>

      {/* Right Panel */}
      <div className="bg-base-100 border border-base-200 rounded-3xl p-8 shadow-sm flex flex-col">
        <h2 className="text-2xl font-bold mb-2">
          {selectedDestination ? `Top Experiences in ${selectedDestination.mainText}` : 'Suggestions for Places to Visit / Activities to Perform'}
        </h2>
        <p className="text-base-content/60 mb-8">
          {selectedDestination ? `Curated attractions and places around ${selectedDestination.description}` : 'Curated experiences matching your selected destination.'}
        </p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 flex-1 content-start">
          {suggestions.map((act) => (
            <ActivitySuggestionCard 
              key={act.title}
              title={act.title}
              imageUrl={act.imageUrl}
              category={act.category || 'SIGHTSEEING'}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default CreateTripPage;
