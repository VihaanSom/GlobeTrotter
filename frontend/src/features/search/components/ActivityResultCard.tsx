import React from 'react';
import Button from '@/components/ui/Button';
import StarRating from '@/components/ui/StarRating';
import ImageWithFallback from '@/components/ui/ImageWithFallback';

interface ActivityResultCardProps {
  imageUrl: string;
  title: string;
  location: string;
  rating?: number;
  priceRange: string;
  description: string;
  onAddToTrip: () => void;
  className?: string;
}

const ActivityResultCard: React.FC<ActivityResultCardProps> = ({
  imageUrl,
  title,
  location,
  rating = 0,
  priceRange,
  description,
  onAddToTrip,
  className = '',
}) => {
  return (
    <div className={`flex flex-col sm:flex-row sm:items-center gap-6 p-5 border-b border-base-200 last:border-0 ${className}`}>
      <ImageWithFallback 
        src={imageUrl} 
        alt={title} 
        className="w-full sm:w-32 h-32 rounded-xl object-cover shrink-0" 
      />
      <div className="flex-1 min-w-0 flex flex-col justify-center">
        <h3 className="font-bold text-lg text-base-content">{title}</h3>
        <a href="#" className="text-sm text-primary hover:underline mt-0.5 inline-block w-fit">
          {location}
        </a>
        <div className="flex items-center gap-3 mt-2">
          <StarRating rating={rating} size="sm" />
          <span className="text-sm font-bold text-base-content">{priceRange}</span>
        </div>
        <p className="text-sm text-base-content/60 mt-2 line-clamp-2">{description}</p>
      </div>
      <div className="shrink-0 mt-4 sm:mt-0">
        <Button variant="primary" size="sm" onClick={onAddToTrip} className="w-full sm:w-auto px-6">
          Add to Trip
        </Button>
      </div>
    </div>
  );
};

export default ActivityResultCard;

