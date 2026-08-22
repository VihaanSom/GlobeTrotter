import React from 'react';
import ImageWithFallback from '@/components/ui/ImageWithFallback';
import { PlusIcon, MapPinIcon } from '@phosphor-icons/react';

interface DestinationCardProps {
  imageUrl: string;
  name: string;
  country?: string;
  region?: string;
  description: string;
  onClick?: () => void;
  onQuickPlan?: (e: React.MouseEvent) => void;
  className?: string;
}

const DestinationCard: React.FC<DestinationCardProps> = ({
  imageUrl,
  name,
  country,
  description,
  onClick,
  onQuickPlan,
  className = '',
}) => {
  return (
    <div 
      onClick={onClick}
      className={`group card bg-base-100 shadow-sm border border-base-200 hover:shadow-xl hover:border-primary/40 transition-all duration-300 cursor-pointer overflow-hidden rounded-3xl flex flex-col justify-between ${className}`}
    >
      <figure className="relative aspect-[4/3] w-full m-0 overflow-hidden">
        <ImageWithFallback 
          src={imageUrl} 
          alt={name} 
          className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700" 
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent opacity-60 group-hover:opacity-80 transition-opacity" />
        
        {country && (
          <div className="absolute bottom-3 left-3 flex items-center gap-1 text-[11px] font-bold text-white bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-full border border-white/10">
            <MapPinIcon size={12} weight="fill" className="text-primary" />
            <span>{country}</span>
          </div>
        )}

        {/* Quick Add / Plan Button with Tooltip */}
        <div 
          className="absolute top-3 right-3 tooltip tooltip-left z-10" 
          data-tip={`Plan trip to ${name}`}
        >
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickPlan?.(e);
            }}
            aria-label={`Plan trip to ${name}`}
            className="w-8 h-8 rounded-full bg-base-100/90 backdrop-blur-md text-base-content hover:bg-primary hover:text-white shadow-md flex items-center justify-center transition-all group-hover:scale-105 cursor-pointer"
          >
            <PlusIcon size={16} weight="bold" />
          </button>
        </div>
      </figure>

      <div className="card-body p-4 sm:p-5 flex flex-col gap-1.5 flex-1 justify-between">
        <div>
          <h3 className="card-title text-base sm:text-lg font-bold text-base-content group-hover:text-primary transition-colors line-clamp-1">
            {name}
          </h3>
          <p className="text-xs text-base-content/60 line-clamp-2 mt-1 leading-relaxed">
            {description}
          </p>
        </div>

        <div className="pt-2 flex items-center justify-between text-xs text-primary font-bold">
          <span>Explore itineraries</span>
          <span className="transform group-hover:translate-x-1 transition-transform">→</span>
        </div>
      </div>
    </div>
  );
};

export default DestinationCard;
