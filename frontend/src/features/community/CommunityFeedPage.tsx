import React, { useState } from 'react';
import SearchWithFilters from '@/components/shared/SearchWithFilters';
import CommunityPostCard from './components/CommunityPostCard';
import TripDetailModal from '@/components/shared/TripDetailModal';
import { mockCommunityPosts, mockTokyoTripDetail } from '@/mock';

const CommunityFeedPage = () => {
  const [searchValue, setSearchValue] = useState('');
  const [selectedPost, setSelectedPost] = useState<any>(null);

  return (
    <div className="flex flex-col items-center gap-8 max-w-3xl mx-auto px-4 py-8 relative">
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
            onViewDetail={() => setSelectedPost(post)}
          />
        ))}
      </div>

      <TripDetailModal 
        isOpen={!!selectedPost}
        onClose={() => setSelectedPost(null)}
        trip={{
          ...mockTokyoTripDetail,
          title: selectedPost?.trip.title || mockTokyoTripDetail.title,
          coverImageUrl: selectedPost?.trip.coverImageUrl || mockTokyoTripDetail.coverImageUrl
        }}
        likeCount={selectedPost?.likes || 0}
      />
    </div>
  );
};

export default CommunityFeedPage;
