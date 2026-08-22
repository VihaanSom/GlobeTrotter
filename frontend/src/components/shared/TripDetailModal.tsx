import React from 'react';
import { useNavigate } from 'react-router-dom';
import { AnimatePresence, motion } from 'motion/react';
import {
  XIcon,
  MapPinIcon,
  HeartIcon,
  CompassIcon,
  ForkKnifeIcon,
  MountainsIcon,
  BankIcon,
  MartiniIcon,
  ShoppingCartIcon,
  StarIcon,
  BedIcon,
  CarIcon,
  TicketIcon,
  ShoppingBagIcon,
  ArrowSquareOutIcon,
  SparkleIcon,
  CalendarBlankIcon,
  CurrencyDollarIcon,
} from '@phosphor-icons/react';
import { TripDetail, ActivityCategory, ExpenseCategory } from '@/types/models';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import ImageWithFallback from '@/components/ui/ImageWithFallback';

interface TripDetailModalProps {
  isOpen: boolean;
  onClose: () => void;
  trip: TripDetail;
  likeCount: number;
  isLiked?: boolean;
  onLikeToggle?: () => void;
}

const getActivityIcon = (category: ActivityCategory) => {
  switch (category) {
    case ActivityCategory.SIGHTSEEING:
      return <CompassIcon weight="duotone" size={16} />;
    case ActivityCategory.FOOD:
      return <ForkKnifeIcon weight="duotone" size={16} />;
    case ActivityCategory.ADVENTURE:
      return <MountainsIcon weight="duotone" size={16} />;
    case ActivityCategory.CULTURE:
      return <BankIcon weight="duotone" size={16} />;
    case ActivityCategory.NIGHTLIFE:
      return <MartiniIcon weight="duotone" size={16} />;
    case ActivityCategory.SHOPPING:
      return <ShoppingCartIcon weight="duotone" size={16} />;
    default:
      return <StarIcon weight="duotone" size={16} />;
  }
};

const getExpenseIcon = (category: ExpenseCategory) => {
  switch (category) {
    case ExpenseCategory.STAY:
      return <BedIcon weight="duotone" size={16} />;
    case ExpenseCategory.TRANSPORT:
      return <CarIcon weight="duotone" size={16} />;
    case ExpenseCategory.FOOD:
      return <ForkKnifeIcon weight="duotone" size={16} />;
    case ExpenseCategory.ACTIVITY:
      return <TicketIcon weight="duotone" size={16} />;
    default:
      return <ShoppingBagIcon weight="duotone" size={16} />;
  }
};

export const TripDetailModal: React.FC<TripDetailModalProps> = ({
  isOpen,
  onClose,
  trip,
  likeCount,
  isLiked = false,
  onLikeToggle,
}) => {
  const navigate = useNavigate();

  const handleOpenFullItinerary = () => {
    onClose();
    if (trip.shareSlug) {
      navigate(`/shared/${trip.shareSlug}`);
    } else {
      navigate(`/trips/${trip.id}`);
    }
  };

  const totalActivities =
    trip.stops?.reduce((sum, s) => sum + (s.stopActivities?.length || 0), 0) || 0;

  return (
    <AnimatePresence>
      {isOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="absolute inset-0 bg-black/60 backdrop-blur-xs"
          />
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            exit={{ opacity: 0, scale: 0.95 }}
            transition={{ duration: 0.2 }}
            className="relative w-full max-w-3xl bg-base-100 rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh] border border-base-200"
          >
            {/* Cover Image Header */}
            <div className="relative h-52 w-full shrink-0 bg-base-300">
              <ImageWithFallback
                src={trip.coverImageUrl || ''}
                alt={trip.title}
                className="w-full h-full object-cover"
              />
              <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent" />
              <button
                onClick={onClose}
                className="absolute top-4 right-4 btn btn-sm btn-circle bg-base-100/80 hover:bg-base-100 text-base-content border-none shadow-md"
              >
                <XIcon weight="bold" size={16} />
              </button>

              <div className="absolute bottom-4 left-6 right-6 flex flex-col gap-1 text-white">
                <div className="flex items-center gap-2">
                  <Badge variant="primary" size="sm" className="text-white font-bold uppercase">
                    Public Itinerary
                  </Badge>
                  {totalActivities > 0 && (
                    <span className="text-xs text-white/80 font-semibold">
                      {totalActivities} Activities
                    </span>
                  )}
                </div>
                <h2 className="text-2xl font-black tracking-tight">{trip.title}</h2>
                <div className="flex items-center gap-3 text-white/80 text-xs font-medium flex-wrap">
                  <span className="flex items-center gap-1">
                    <MapPinIcon weight="duotone" size={14} />
                    {trip.stops?.[0]?.place?.name || 'Multiple Destinations'}
                    {trip.stops?.length > 1 && ` +${trip.stops.length - 1} more`}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1">
                    <CalendarBlankIcon size={14} />
                    {trip.startDate?.split('T')[0]} – {trip.endDate?.split('T')[0]}
                  </span>
                </div>
              </div>
            </div>

            {/* Modal Body */}
            <div className="grid grid-cols-1 md:grid-cols-[3fr_2fr] gap-6 p-6 overflow-y-auto">
              {/* Left Column: Itinerary Highlights */}
              <div className="flex flex-col gap-5 md:border-r md:border-base-200 md:pr-6">
                <div>
                  <h3 className="font-extrabold text-base text-base-content mb-1 flex items-center gap-2">
                    <SparkleIcon size={18} weight="duotone" className="text-primary" />
                    Itinerary Highlights
                  </h3>
                  {trip.description && (
                    <p className="text-xs text-base-content/70 mt-1 line-clamp-3">
                      {trip.description}
                    </p>
                  )}
                </div>

                {(!trip.stops || trip.stops.length === 0) ? (
                  <div className="py-8 text-center border-2 border-dashed border-base-200 rounded-2xl text-xs text-base-content/50">
                    No destination stops recorded.
                  </div>
                ) : (
                  <div className="flex flex-col gap-4">
                    {trip.stops.map((stop, i) => (
                      <div
                        key={stop.id || i}
                        className="p-3.5 rounded-2xl bg-base-200/40 border border-base-200 flex flex-col gap-2"
                      >
                        <div className="flex items-center justify-between">
                          <span className="font-bold text-xs text-primary flex items-center gap-1">
                            <MapPinIcon size={14} weight="bold" />
                            Stop {i + 1}: {stop.place?.name || `City ${i + 1}`}
                          </span>
                          <span className="text-[11px] text-base-content/50 font-medium">
                            {stop.arrivalDate?.split('T')[0]}
                          </span>
                        </div>

                        {stop.stopActivities && stop.stopActivities.length > 0 ? (
                          <div className="flex flex-col gap-1.5 pt-1">
                            {stop.stopActivities.slice(0, 3).map((act) => (
                              <div key={act.id} className="flex items-center justify-between text-xs">
                                <div className="flex items-center gap-2 truncate">
                                  <span className="text-primary shrink-0">
                                    {getActivityIcon(act.category)}
                                  </span>
                                  <span className="font-medium text-base-content truncate">
                                    {act.name}
                                  </span>
                                </div>
                                {act.startTime && (
                                  <span className="text-[10px] text-base-content/40 shrink-0 ml-2 font-mono">
                                    {act.startTime}
                                  </span>
                                )}
                              </div>
                            ))}
                            {stop.stopActivities.length > 3 && (
                              <span className="text-[10px] text-base-content/40 italic">
                                +{stop.stopActivities.length - 3} more activities
                              </span>
                            )}
                          </div>
                        ) : (
                          <p className="text-[11px] text-base-content/40 italic">No scheduled activities</p>
                        )}
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Right Column: Budget Snapshot */}
              <div className="flex flex-col gap-4">
                <h3 className="font-extrabold text-base text-base-content flex items-center gap-2">
                  <CurrencyDollarIcon size={18} weight="duotone" className="text-emerald-600" />
                  Budget Snapshot
                </h3>

                <div className="bg-base-200/50 border border-base-200 rounded-2xl p-4 text-center flex flex-col items-center gap-1">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-base-content/50">
                    Estimated Trip Total
                  </span>
                  <div className="text-2xl font-black text-emerald-600">
                    {trip.currency === 'USD' ? '₹' : (trip.currency || '₹')}{(trip.totalBudget || 0).toLocaleString()}
                  </div>
                </div>

                {/* Expenses breakdown */}
                {trip.expenses && trip.expenses.length > 0 ? (
                  <div className="flex flex-col gap-2">
                    <span className="text-[11px] font-bold uppercase tracking-wider text-base-content/60">
                      Planned Expenses ({trip.expenses.length})
                    </span>
                    <div className="flex flex-col gap-1.5 max-h-48 overflow-y-auto">
                      {trip.expenses.map((exp, i) => (
                        <div
                          key={exp.id || i}
                          className="flex items-center justify-between p-2 rounded-xl bg-base-100 border border-base-200 text-xs"
                        >
                          <div className="flex items-center gap-2 truncate">
                            <span className="text-base-content/60 shrink-0">
                              {getExpenseIcon(exp.category)}
                            </span>
                            <span className="truncate text-base-content/80">{exp.description}</span>
                          </div>
                          <span className="font-bold text-base-content shrink-0 ml-2">
                            {exp.currency === 'USD' ? '₹' : (exp.currency || '₹')}{exp.amount.toLocaleString()}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-dashed border-base-200 text-center text-xs text-base-content/50">
                    Detailed expense items not recorded.
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer Actions */}
            <div className="p-5 border-t border-base-200 flex items-center justify-between shrink-0 bg-base-100">
              <button
                onClick={onLikeToggle}
                className={`flex items-center gap-2 transition-colors px-3 py-1.5 rounded-xl ${
                  isLiked
                    ? 'text-error bg-error/10 font-bold'
                    : 'text-base-content/60 hover:text-error hover:bg-error/5'
                }`}
              >
                <HeartIcon weight={isLiked ? 'fill' : 'duotone'} size={20} />
                <span className="text-sm font-bold">{likeCount}</span>
              </button>

              <div className="flex items-center gap-2">
                <Button variant="ghost" size="sm" onClick={onClose}>
                  Close
                </Button>
                <Button
                  variant="primary"
                  size="sm"
                  leftIcon={<ArrowSquareOutIcon size={16} />}
                  onClick={handleOpenFullItinerary}
                >
                  View Full Itinerary
                </Button>
              </div>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
};

export default TripDetailModal;
