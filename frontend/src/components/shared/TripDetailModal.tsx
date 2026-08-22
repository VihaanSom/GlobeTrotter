
import React from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { XIcon, MapPinIcon, HeartIcon } from '@phosphor-icons/react';
import { TripDetail, ActivityCategory, ExpenseCategory } from '@/types/models';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import ImageWithFallback from '@/components/ui/ImageWithFallback';

interface TripDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  trip: TripDetail;
  likeCount: number;
}

const getCategoryIcon = (category: ActivityCategory | ExpenseCategory) => {
  // Mock simple placeholder icon
  return <div className="w-6 h-6 rounded-full bg-base-300 flex items-center justify-center text-xs">★</div>;
};

const TripDetailModal: React.FC<TripDetailModalProps> = ({
  isOpen,
  onClose,
  trip,
  likeCount,
}) => {
  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-base-300/40 backdrop-blur-sm"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-2xl bg-base-100 rounded-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
          >
            {/* Cover Image */}
            <div className="relative h-48 w-full shrink-0">
              <ImageWithFallback src={trip.coverImageUrl || ''} alt={trip.title} className="w-full h-full object-cover" />
              <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent" />
              <button
                onClick={onClose}
                className="absolute top-4 right-4 btn btn-sm btn-circle bg-white text-black hover:bg-base-200 border-none"
              >
                <XIcon weight="bold" size={16} />
              </button>
              <div className="absolute bottom-4 left-6 right-6">
                <h2 className="text-2xl font-extrabold text-white mb-1">{trip.title}</h2>
                <div className="flex items-center gap-2 text-white/80 text-sm font-medium">
                  <MapPinIcon weight="duotone" />
                  <span>{trip.stops[0]?.place.name}</span>
                  <span>•</span>
                  <span>{trip.startDate} - {trip.endDate}</span>
                </div>
              </div>
            </div>

            {/* Body */}
            <div className="grid grid-cols-1 md:grid-cols-[3fr_2fr] gap-6 p-6 overflow-y-auto">
              
              {/* Left: Highlights */}
              <div className="flex flex-col gap-6 border-r border-base-200 pr-6">
                <h3 className="font-bold text-lg">Trip Highlights Itinerary</h3>
                <div className="flex flex-col gap-6">
                  {trip.stops.map((stop, i) => (
                    <div key={stop.id} className="flex flex-col gap-3">
                      <Badge variant="primary">Day {i + 1} · {stop.place.name}</Badge>
                      <div className="flex flex-col gap-2 pl-2">
                        {stop.stopActivities.slice(0, 3).map(act => (
                          <div key={act.id} className="flex items-center gap-3">
                            {getCategoryIcon(act.category)}
                            <span className="text-sm font-medium">{act.name}</span>
                            {act.startTime ? <span className="text-xs text-base-content/50 ml-auto">{act.startTime}</span> : null}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right: Budget */}
              <div className="flex flex-col gap-4">
                <h3 className="font-bold text-lg">Budget Snapshot</h3>
                <div className="flex flex-col">
                  {trip.expenses?.map((exp, i) => (
                    <div key={exp.id || i} className="flex items-center justify-between py-2 border-b border-base-200 last:border-0">
                      <div className="flex items-center gap-2">
                        {getCategoryIcon(exp.category)}
                        <span className="text-sm">{exp.description}</span>
                      </div>
                      <span className="text-sm font-medium text-base-content/80">${(exp.amount).toLocaleString()}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 bg-base-200 rounded-xl p-4 text-center">
                  <Badge variant="primary" className="mb-2">ESTIMATED SPEND</Badge>
                  <div className="text-3xl font-bold">${(trip.totalBudget || 0).toLocaleString()}</div>
                </div>
              </div>
            </div>

            {/* Footer */}
            <div className="p-4 border-t border-base-200 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2 text-error">
                <HeartIcon weight="fill" size={24} />
                <span className="font-bold">{likeCount}</span>
              </div>
              <Button variant="outline" onClick={onClose}>Close Preview</Button>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TripDetailModal;

