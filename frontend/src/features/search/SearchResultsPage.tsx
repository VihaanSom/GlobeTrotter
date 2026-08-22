import React, { useState, useMemo } from 'react';
import SearchWithFilters from '@/components/shared/SearchWithFilters';
import ActivityResultCard from './components/ActivityResultCard';
import { mockActivityResults } from '@/mock/activityResults';

const SearchResultsPage = () => {
  const [searchValue, setSearchValue] = useState('');

  const filteredResults = useMemo(() => {
    if (!searchValue.trim()) return mockActivityResults;
    const q = searchValue.toLowerCase();
    return mockActivityResults.filter(act => 
      act.title.toLowerCase().includes(q) ||
      act.location.toLowerCase().includes(q) ||
      act.description.toLowerCase().includes(q)
    );
  }, [searchValue]);

  return (
    <div className="flex flex-col gap-6 max-w-4xl mx-auto px-4 md:px-8 py-8">
      <SearchWithFilters 
        searchPlaceholder="Search experiences..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
      />

      <div>
        <h1 className="text-2xl font-bold mb-1">{filteredResults.length} Active Adventures Found</h1>
        <p className="text-base-content/60 mb-6">Showing professional paragliding and extreme sports.</p>
        
        <div className="bg-base-100 border border-base-200 rounded-2xl overflow-hidden shadow-sm">
          {filteredResults.length > 0 ? (
            filteredResults.map(act => (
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
            ))
          ) : (
            <div className="text-center py-10 text-base-content/50">No activities found matching your search.</div>
          )}
        </div>
      </div>
    </div>
  );
};

export default SearchResultsPage;
