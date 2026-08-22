import React from 'react';
import { HeartIcon, ChatCircleIcon, ShareNetworkIcon } from '@phosphor-icons/react';
import { CommunityPost } from '@/types/ui';
import Avatar from '@/components/ui/Avatar';
import ImageWithFallback from '@/components/ui/ImageWithFallback';

interface CommunityPostCardProps {
  post: CommunityPost;
  onLike?: () => void;
  onComment?: () => void;
  onShare?: () => void;
  onViewDetail?: () => void;
  className?: string;
}

const CommunityPostCard: React.FC<CommunityPostCardProps> = ({
  post,
  onLike,
  onComment,
  onShare,
  onViewDetail,
  className = '',
}) => {
  return (
    <div className={`flex flex-col gap-4 p-6 bg-base-100 border border-base-200 rounded-2xl ${className}`}>
      {/* Author Row */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Avatar src={post.author.avatarUrl} alt={post.author.name} size="sm" />
          <div>
            <span className="font-bold text-sm mr-1">{post.author.name}</span>
            <span className="text-xs text-base-content/50">@{post.author.username}</span>
          </div>
        </div>
        <span className="text-xs text-base-content/40">{post.postedAt}</span>
      </div>

      {/* Trip Content */}
      <div className="cursor-pointer group" onClick={onViewDetail}>
        <div className="w-full aspect-video rounded-xl overflow-hidden mb-3">
          <ImageWithFallback 
            src={post.trip.coverImageUrl} 
            alt={post.trip.title} 
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" 
          />
        </div>
        <div>
          <h3 className="font-bold text-lg">{post.trip.title}</h3>
          <p className="text-sm text-base-content/70 mt-1 line-clamp-2">{post.trip.description}</p>
          <div className="flex items-center gap-2 mt-2 text-xs text-base-content/50 font-medium">
            <span>{post.trip.location}</span>
            <span>•</span>
            <span>{post.trip.dateRange}</span>
          </div>
        </div>
      </div>

      {/* Interaction Footer */}
      <div className="flex items-center gap-6 mt-2 pt-4 border-t border-base-200/60">
        <button onClick={onLike} className="flex items-center gap-1.5 text-base-content/60 hover:text-error transition-colors">
          <HeartIcon weight="duotone" size={20} />
          <span className="text-sm font-medium">{post.likes}</span>
        </button>
        <button onClick={onComment} className="flex items-center gap-1.5 text-base-content/60 hover:text-primary transition-colors">
          <ChatCircleIcon weight="duotone" size={20} />
          <span className="text-sm font-medium">{post.comments}</span>
        </button>
        <button onClick={onShare} className="flex items-center gap-1.5 text-base-content/60 hover:text-accent transition-colors ml-auto">
          <ShareNetworkIcon weight="duotone" size={20} />
        </button>
      </div>
    </div>
  );
};

export default CommunityPostCard;

