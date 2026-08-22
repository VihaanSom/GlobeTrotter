import React from 'react';
import ImageWithFallback from '@/components/ui/ImageWithFallback';

interface DestinationCardProps {
  imageUrl: string;
  name: string;
  description: string;
  onClick?: () => void;
  className?: string;
}

const DestinationCard: React.FC<DestinationCardProps> = ({
  imageUrl,
  name,
  description,
  onClick,
  className = '',
}) => {
  return (
    <div 
      onClick={onClick}
      className={`card bg-base-100 shadow-sm border border-base-200 hover:shadow-md transition-shadow cursor-pointer ${className}`}
    >
      <figure className="aspect-[4/3] rounded-t-xl overflow-hidden w-full m-0">
        <ImageWithFallback src={imageUrl} alt={name} className="w-full h-full object-cover hover:scale-105 transition-transform duration-500" />
      </figure>
      <div className="card-body p-5">
        <h3 className="card-title text-lg">{name}</h3>
        <p className="text-sm text-base-content/60 line-clamp-2">{description}</p>
      </div>
    </div>
  );
};

export default DestinationCard;

