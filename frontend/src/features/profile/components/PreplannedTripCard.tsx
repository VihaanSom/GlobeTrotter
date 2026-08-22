import React from 'react';
import Button from '@/components/ui/Button';
import ImageWithFallback from '@/components/ui/ImageWithFallback';

interface PreplannedTripCardProps {
  imageUrl: string;
  title: string;
  duration: string;
  onView: () => void;
  className?: string;
}

const PreplannedTripCard: React.FC<PreplannedTripCardProps> = ({
  imageUrl,
  title,
  duration,
  onView,
  className = '',
}) => {
  return (
    <div className={`card bg-base-100 shadow-sm border border-base-200 ${className}`}>
      <figure className="aspect-video w-full rounded-t-xl overflow-hidden m-0">
        <ImageWithFallback src={imageUrl} alt={title} className="w-full h-full object-cover" />
      </figure>
      <div className="card-body p-5">
        <h3 className="card-title text-lg leading-tight">{title}</h3>
        <p className="text-sm text-base-content/60 mb-3">{duration}</p>
        <Button variant="primary" className="w-full" onClick={onView}>View</Button>
      </div>
    </div>
  );
};

export default PreplannedTripCard;

