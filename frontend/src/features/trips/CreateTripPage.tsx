import React from 'react';
import { useNavigate } from 'react-router-dom';
import CreateTripForm from './components/CreateTripForm';
import ActivitySuggestionCard from './components/ActivitySuggestionCard';
import { mockActivityResults } from '@/mock/activityResults';

const CreateTripPage = () => {
  const navigate = useNavigate();

  const handleCreate = (data: any) => {
    // Navigate to itinerary builder for the new trip (using a mock ID)
    navigate('/trips/trip-new/itinerary');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-[2fr_3fr] gap-8 min-h-[calc(100vh-4rem)] p-4 md:p-8">
      {/* Left Panel */}
      <div className="bg-base-100 border border-base-200 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-center">
        <CreateTripForm onSubmit={handleCreate} />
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
