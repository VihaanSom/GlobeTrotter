import React from 'react';
import { SavedPlace } from '@/types/models';
import { BookmarkSimpleIcon, TrashIcon, MapPinIcon, StarIcon } from '@phosphor-icons/react';
import ImageWithFallback from '@/components/ui/ImageWithFallback';

interface SavedPlacesSectionProps {
  savedPlaces: SavedPlace[];
  isLoading: boolean;
  onRemovePlace: (placeId: string) => void;
}

export const SavedPlacesSection: React.FC<SavedPlacesSectionProps> = ({
  savedPlaces,
  isLoading,
  onRemovePlace,
}) => {
  return (
    <section className="flex flex-col gap-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <BookmarkSimpleIcon size={24} className="text-primary" weight="duotone" />
            Saved Destinations
          </h2>
          <p className="text-xs text-base-content/60">
            Places and cities you've bookmarked for your future travel plans.
          </p>
        </div>
        <span className="badge badge-neutral text-xs font-semibold">
          {savedPlaces.length} Saved
        </span>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="h-44 rounded-2xl bg-base-200 animate-pulse" />
          ))}
        </div>
      ) : savedPlaces.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {savedPlaces.map((sp) => {
            const photoUrl = sp.place.photoRef
              ? `${import.meta.env.VITE_API_URL || 'http://localhost:3001/api'}/places/photo?photoRef=${sp.place.photoRef}&maxWidth=400`
              : 'https://images.unsplash.com/photo-1488646953014-85cb44e25828?q=80&w=400&auto=format&fit=crop';

            return (
              <div
                key={sp.id}
                className="group relative bg-base-100 border border-base-200 rounded-2xl overflow-hidden shadow-sm hover:shadow-md transition-all flex flex-col"
              >
                <div className="relative h-32 w-full overflow-hidden bg-base-200">
                  <ImageWithFallback
                    src={photoUrl}
                    alt={sp.place.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <button
                    onClick={() => onRemovePlace(sp.placeId)}
                    className="absolute top-2 right-2 btn btn-circle btn-xs bg-black/60 hover:bg-error text-white border-0 transition-colors shadow-sm"
                    title="Remove from saved places"
                  >
                    <TrashIcon size={13} weight="bold" />
                  </button>
                  {sp.place.rating && (
                    <div className="absolute bottom-2 left-2 bg-black/60 backdrop-blur-xs text-white text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                      <StarIcon size={12} weight="fill" className="text-warning" />
                      <span>{sp.place.rating.toFixed(1)}</span>
                    </div>
                  )}
                </div>

                <div className="p-3 flex-1 flex flex-col justify-between">
                  <div>
                    <h3 className="font-bold text-sm text-base-content truncate">{sp.place.name}</h3>
                    {sp.place.country && (
                      <p className="text-xs text-base-content/60 flex items-center gap-1 mt-0.5 truncate">
                        <MapPinIcon size={13} className="text-primary shrink-0" />
                        <span>{sp.place.country}</span>
                      </p>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-8 text-center bg-base-100 border border-dashed border-base-200 rounded-2xl">
          <BookmarkSimpleIcon size={36} className="mx-auto text-base-content/30 mb-2" weight="duotone" />
          <p className="text-sm font-semibold text-base-content/70">No saved destinations yet</p>
          <p className="text-xs text-base-content/50 max-w-sm mx-auto mt-1">
            Browse destinations on the Explore or Search page and bookmark places to view them here.
          </p>
        </div>
      )}
    </section>
  );
};

export default SavedPlacesSection;
