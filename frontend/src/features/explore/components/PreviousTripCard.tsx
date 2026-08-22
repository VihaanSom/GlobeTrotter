import React from 'react';
import { CalendarBlankIcon } from '@phosphor-icons/react';
import { TripListItem } from '@/types/models';
import ImageWithFallback from '@/components/ui/ImageWithFallback';

interface PreviousTripCardProps {
  trip: TripListItem;
  onClick?: () => void;
  className?: string;
}

const formatDate = (dateString?: string) => {
  if (!dateString) return '';
  try {
    return new Date(dateString).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  } catch (e) {
    return dateString;
  }
};

const PreviousTripCard: React.FC<PreviousTripCardProps> = ({
  trip,
  onClick,
  className = '',
}) => {
  return (
    <div 
      className={`flex items-center gap-4 p-4 bg-base-100 border border-base-200 rounded-2xl hover:shadow-sm transition-shadow ${className}`}
    >
      <ImageWithFallback 
        src={trip.coverImageUrl || ''} 
        alt={trip.title} 
        className="w-16 h-16 rounded-xl object-cover shrink-0 bg-base-200" 
      />
      <div className="flex-1 min-w-0">
        <h4 className="font-bold truncate text-base-content">{trip.title}</h4>
        <div className="flex items-center gap-1.5 text-xs text-base-content/60 mt-1 mb-2">
          <CalendarBlankIcon weight="duotone" />
          <span>{formatDate(trip.startDate)} - {formatDate(trip.endDate)}</span>
        </div>
        <button onClick={onClick} className="text-primary text-xs font-semibold hover:underline">
          View itinerary details
        </button>
      </div>
    </div>
  );
};

export default PreviousTripCard;

