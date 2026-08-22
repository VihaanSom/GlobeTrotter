import React from 'react';
import { useNavigate } from 'react-router-dom';
import CreateTripForm from './components/CreateTripForm';
import ActivitySuggestionCard from './components/ActivitySuggestionCard';
import { mockActivityResults } from '@/mock/activityResults';
import { tripService } from '@/services/tripService';
import { stopService } from '@/services/stopService';

const CreateTripPage = () => {
  const navigate = useNavigate();

  const [isLoading, setIsLoading] = React.useState(false);

  const handleCreate = async (data: any) => {
    try {
      setIsLoading(true);
      const newTrip = await tripService.create({
        title: data.title,
        startDate: data.startDate,
        endDate: data.endDate,
      });
      
      if (data.destination) {
        const offset = Math.max(0, Math.ceil((new Date(data.endDate).getTime() - new Date(data.startDate).getTime()) / (1000 * 3600 * 24)));
        await stopService.create(newTrip.id, {
          tripId: newTrip.id,
          placeId: data.destination.googlePlaceId,
          placeAlias: data.destination.mainText,
          arrivalOffset: 0,
          departureOffset: offset,
          budget: 0,
        } as any);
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
        <CreateTripForm onSubmit={handleCreate} isLoading={isLoading} />
      </div>

      {/* Right Panel */}
      <div className="bg-base-100 border border-base-200 rounded-3xl p-8 shadow-sm flex flex-col">
        <h2 className="text-2xl font-bold mb-2">Suggestions for Places to Visit / Activities to Perform</h2>
        <p className="text-base-content/60 mb-8">Curated experiences matching your selected destination.</p>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-4 flex-1 content-start">
          {mockActivityResults.slice(0, 6).map((act) => (
            <ActivitySuggestionCard 
              key={act.title}
              title={act.title}
              imageUrl={act.imageUrl}
              category="SIGHTSEEING"
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default CreateTripPage;
