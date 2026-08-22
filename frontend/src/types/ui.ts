export interface CommunityPost {
  id: string;
  author: {
    name: string;
    username: string;
    avatarUrl: string | null;
  };
  trip: {
    title: string;
    location: string;
    dateRange: string;
    description: string;
    coverImageUrl: string;
  };
  likes: number;
  comments: number;
  shares: number;
  postedAt: string;
}
