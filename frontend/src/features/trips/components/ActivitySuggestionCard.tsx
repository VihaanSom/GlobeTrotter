import React from 'react';
import ImageWithFallback from '@/components/ui/ImageWithFallback';

interface ActivitySuggestionCardProps {
  imageUrl: string;
  title: string;
  category: string;
  onClick?: () => void;
  className?: string;
}

const ActivitySuggestionCard: React.FC<ActivitySuggestionCardProps> = ({
  imageUrl,
  title,
  category,
  onClick,
  className = '',
}) => {
  return (
    <div 
      onClick={onClick}
      className={`relative overflow-hidden rounded-xl cursor-pointer group aspect-[4/3] ${className}`}
    >
      <ImageWithFallback 
        src={imageUrl} 
        alt={title} 
        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" 
      />
      <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/30 to-transparent"></div>
      
      <div className="absolute top-3 left-3">
        <span className="badge badge-sm badge-neutral border-0 bg-white/20 backdrop-blur-md text-white font-semibold text-[10px] tracking-wider uppercase">
          {category}
        </span>
      </div>
      
      <div className="absolute bottom-3 left-3 right-3">
        <h4 className="text-white font-bold leading-tight line-clamp-2">{title}</h4>
      </div>
    </div>
  );
};

export default ActivitySuggestionCard;

