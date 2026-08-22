import React from 'react';
import { TripListItem } from '@/types/models';
import Badge from '@/components/ui/Badge';
import ProgressBar from '@/components/ui/ProgressBar';
import Button from '@/components/ui/Button';
import ImageWithFallback from '@/components/ui/ImageWithFallback';
import { Trash as TrashIcon } from '@phosphor-icons/react';

interface TripCardProps {
  trip: TripListItem;
  variant: 'ongoing' | 'upcoming' | 'completed';
  onAction?: () => void;
  onView?: () => void;
  onDelete?: (e: React.MouseEvent) => void;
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

const TripCard: React.FC<TripCardProps> = ({
  trip,
  variant,
  onAction,
  onView,
  onDelete,
  className = '',
}) => {
  return (
    <div className={`flex items-center gap-4 p-4 bg-base-100 border border-base-200 rounded-2xl group ${className}`}>
      <ImageWithFallback 
        src={trip.coverImageUrl || ''} 
        alt={trip.title} 
        className="w-24 h-24 rounded-xl object-cover shrink-0 bg-base-200" 
      />
      <div className="flex-1 flex flex-col justify-center min-w-0 py-1">
        <div className="flex items-center gap-2 mb-1">
          <h3 className="font-bold text-lg truncate">{trip.title}</h3>
          {variant === 'ongoing' && <Badge variant="success" size="sm">ACTIVE</Badge>}
          {variant === 'completed' && <Badge variant="neutral" size="sm">COMPLETED</Badge>}
          {variant === 'upcoming' && <Badge variant="accent" size="sm">UPCOMING</Badge>}
        </div>
        
        {variant === 'ongoing' && (
          <div className="mt-2 w-full max-w-xs">
            <ProgressBar value={45} max={100} label="Stop 2 of 4" color="success" />
          </div>
        )}
        
        {variant === 'upcoming' && (
          <p className="text-sm text-base-content/60 mt-1">
            {formatDate(trip.startDate)} - {formatDate(trip.endDate)} • {trip.stopCount} stops planned
          </p>
        )}
        
        {variant === 'completed' && (
          <p className="text-sm text-base-content/60 mt-1">
            {formatDate(trip.startDate)} - {formatDate(trip.endDate)}
          </p>
        )}
      </div>
      
      <div className="shrink-0 flex items-center gap-2">
        {onDelete && (
          <button
            onClick={onDelete}
            className="p-2 text-base-content/40 hover:text-error hover:bg-error/10 rounded-xl transition-colors opacity-0 group-hover:opacity-100"
            title="Delete Trip"
          >
            <TrashIcon size={20} />
          </button>
        )}
        {onView && variant !== 'completed' && (
          <Button variant="secondary" onClick={onView}>View</Button>
        )}
        {variant === 'ongoing' && (
          <Button variant="primary" onClick={onAction}>Track Live</Button>
        )}
        {variant === 'upcoming' && (
          <Button variant="outline" onClick={onAction}>Edit Plan</Button>
        )}
        {variant === 'completed' && (
          <Button variant="outline" onClick={onAction}>View Details</Button>
        )}
      </div>
    </div>
  );
};

export default TripCard;

