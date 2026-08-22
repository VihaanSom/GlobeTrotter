import { CommunityPost } from '@/types/ui';
import { TripStatus } from '@/types/models';

export const mockCommunityPosts: CommunityPost[] = [
  {
    id: 'post-1',
    author: {
      name: 'Elena Rostova',
      username: 'elena_explores',
      avatarUrl: 'https://i.pravatar.cc/150?u=elena'
    },
    postedAt: '2 hours ago',
    trip: {
      title: '7 Days in Cultural Kyoto',
      description: 'An immersive week exploring ancient temples, traditional tea houses, and the beautiful Arashiyama bamboo forest.',
      location: 'Kyoto, Japan',
      dateRange: 'Apr 2 - Apr 9, 2024',
      coverImageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=800&auto=format&fit=crop'
    },
    likes: 342,
    comments: 28,
    shares: 12
  },
  {
    id: 'post-2',
    author: {
      name: 'Marco Rossi',
      username: 'marcotravels',
      avatarUrl: 'https://i.pravatar.cc/150?u=marco'
    },
    postedAt: '5 hours ago',
    trip: {
      title: 'Coastal Escape: Amalfi & Positano',
      description: 'Driving the scenic coastal roads, tasting fresh seafood, and relaxing on the beautiful beaches of southern Italy.',
      location: 'Campania, Italy',
      dateRange: 'Jun 10 - Jun 18, 2024',
      coverImageUrl: 'https://images.unsplash.com/photo-1533676802871-efaedc35b8cb?q=80&w=800&auto=format&fit=crop'
    },
    likes: 890,
    comments: 56,
    shares: 45
  },
  {
    id: 'post-3',
    author: {
      name: 'Sophia Lindqvist',
      username: 'sophia_nordic',
      avatarUrl: 'https://i.pravatar.cc/150?u=sophia'
    },
    postedAt: '1 day ago',
    trip: {
      title: 'Chasing Waterfalls & Glaciers',
      description: 'The ultimate Iceland ring road itinerary featuring geysers, black sand beaches, and the northern lights.',
      location: 'Reykjavik, Iceland',
      dateRange: 'Oct 5 - Oct 15, 2023',
      coverImageUrl: 'https://images.unsplash.com/photo-1476610283151-5232938e53be?q=80&w=800&auto=format&fit=crop'
    },
    likes: 1245,
    comments: 92,
    shares: 118
  },
  {
    id: 'post-4',
    author: {
      name: 'Liam Thompson',
      username: 'liam_hikes',
      avatarUrl: 'https://i.pravatar.cc/150?u=liam'
    },
    postedAt: '2 days ago',
    trip: {
      title: 'Alpine Hiking & Turquoise Lakes',
      description: 'A rugged adventure through Banff National Park, spotting wildlife and climbing stunning peaks.',
      location: 'Banff, Canada',
      dateRange: 'Jul 15 - Jul 25, 2023',
      coverImageUrl: 'https://images.unsplash.com/photo-1517594422361-5e1f137e2a4a?q=80&w=800&auto=format&fit=crop'
    },
    likes: 567,
    comments: 34,
    shares: 19
  }
];
