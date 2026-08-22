import React, { useState } from 'react';
import SearchWithFilters from '@/components/shared/SearchWithFilters';
import CommunityPostCard from './components/CommunityPostCard';
import { mockCommunityPosts } from '@/mock';

const CommunityFeedPage = () => {
  const [searchValue, setSearchValue] = useState('');

  return (
    <div className="flex flex-col items-center gap-8 max-w-3xl mx-auto px-4 py-8">
      <div className="text-center">
        <h1 className="text-3xl font-bold mb-2">Community</h1>
        <p className="text-base-content/60">Be inspired by curated itineraries from travelers worldwide.</p>
      </div>

      <div className="w-full">
        <SearchWithFilters 
          searchPlaceholder="Search community trips..."
          searchValue={searchValue}
          onSearchChange={setSearchValue}
          onFilter={() => {}}
          onSortBy={() => {}}
        />
      </div>

      <div className="flex flex-col gap-8 w-full">
        {mockCommunityPosts.map(post => (
          <CommunityPostCard 
            key={post.id} 
            post={post} 
            onViewDetail={() => {}}
          />
        ))}
      </div>
    </div>
  );
};

export default CommunityFeedPage;
