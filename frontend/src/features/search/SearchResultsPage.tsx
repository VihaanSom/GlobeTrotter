import React, { useState } from 'react';
import SearchWithFilters from '@/components/shared/SearchWithFilters';
import ActivityResultCard from './components/ActivityResultCard';
import { mockActivityResults } from '@/mock/activityResults';

const SearchResultsPage = () => {
  const [searchValue, setSearchValue] = useState('Paragliding');

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto px-4 md:px-8 py-8">
      <SearchWithFilters 
        searchPlaceholder="Search experiences..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
        onFilter={() => {}}
        onSortBy={() => {}}
      />

      <div>
        <h1 className="text-2xl font-bold mb-1">{mockActivityResults.length} Active Adventures Found</h1>
        <p className="text-base-content/60 mb-6">Showing professional paragliding and extreme sports.</p>
        
        <div className="bg-base-100 border border-base-200 rounded-2xl overflow-hidden shadow-sm">
          {mockActivityResults.map(act => (
            <ActivityResultCard 
              key={act.id}
              title={act.title}
              location={act.location}
              rating={act.rating}
              priceRange={act.priceRange}
              description={act.description}
              imageUrl={act.imageUrl}
              onAddToTrip={() => {}}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default SearchResultsPage;
