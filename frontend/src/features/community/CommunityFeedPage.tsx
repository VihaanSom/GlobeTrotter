import React, { useState, useMemo } from 'react';
import SearchWithFilters from '@/components/shared/SearchWithFilters';
import CommunityPostCard from './components/CommunityPostCard';
import TripDetailModal from '@/components/shared/TripDetailModal';
import { mockCommunityPosts } from '@/mock/community';
import { mockTokyoTripDetail } from '@/mock/trips';
import type { CommunityPost } from '@/types/ui';

const CommunityFeedPage = () => {
  const [searchValue, setSearchValue] = useState('');
  const [selectedPost, setSelectedPost] = useState<CommunityPost | null>(null);

  const filteredPosts = useMemo(() => {
    if (!searchValue.trim()) return mockCommunityPosts;
    const q = searchValue.toLowerCase();
    return mockCommunityPosts.filter(post => 
      post.trip.title.toLowerCase().includes(q) || 
      post.trip.location.toLowerCase().includes(q) ||
      post.author.name.toLowerCase().includes(q)
    );
  }, [searchValue]);

  const modalTrip = useMemo(() => {
    if (!selectedPost) return mockTokyoTripDetail;
    return {
      ...mockTokyoTripDetail,
      title: selectedPost.trip.title,
      coverImageUrl: selectedPost.trip.coverImageUrl,
    };
  }, [selectedPost]);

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
        />
      </div>

      <div className="flex flex-col gap-8 w-full">
        {filteredPosts.length > 0 ? (
          filteredPosts.map(post => (
            <CommunityPostCard 
              key={post.id} 
              post={post} 
              onViewDetail={() => setSelectedPost(post)}
            />
          ))
        ) : (
          <div className="text-center py-10 text-base-content/50">No posts found matching your search.</div>
        )}
      </div>

      <TripDetailModal 
        isOpen={!!selectedPost}
        onClose={() => setSelectedPost(null)}
        trip={modalTrip}
        likeCount={selectedPost?.likes ?? 0}
      />
    </div>
  );
};

export default CommunityFeedPage;
