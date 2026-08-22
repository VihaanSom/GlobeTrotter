import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  ShareNetworkIcon,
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
  PencilSimpleIcon,
  ChartPieSliceIcon,
  ClockIcon,
  MapPinIcon,
  CalendarBlankIcon,
  ArrowLeftIcon,
  WarningCircleIcon,
  CurrencyDollarIcon,
  CheckCircleIcon,
} from '@phosphor-icons/react';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';
import ProgressBar from '@/components/ui/ProgressBar';
import { tripService } from '@/services/tripService';
import expensesService from '@/services/expensesService';
import {
  TripDetail,
  BudgetSummary,
  ActivityCategory,
  ExpenseCategory,
  StopWithActivities,
  StopActivity,
} from '@/types/models';
import TripBudgetModal from './components/TripBudgetModal';
import ShareTripModal from '@/components/shared/ShareTripModal';

type ViewMode = 'timeline' | 'day' | 'city';

const getActivityIcon = (category: ActivityCategory) => {
  switch (category) {
    case ActivityCategory.SIGHTSEEING:
      return <CompassIcon weight="duotone" size={18} />;
    case ActivityCategory.FOOD:
      return <ForkKnifeIcon weight="duotone" size={18} />;
    case ActivityCategory.ADVENTURE:
      return <MountainsIcon weight="duotone" size={18} />;
    case ActivityCategory.CULTURE:
      return <BankIcon weight="duotone" size={18} />;
    case ActivityCategory.NIGHTLIFE:
      return <MartiniIcon weight="duotone" size={18} />;
    case ActivityCategory.SHOPPING:
      return <ShoppingCartIcon weight="duotone" size={18} />;
    case ActivityCategory.CUSTOM:
    default:
      return <StarIcon weight="duotone" size={18} />;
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
    case ExpenseCategory.OTHER:
    default:
      return <ShoppingBagIcon weight="duotone" size={16} />;
  }
};

const CATEGORY_COLORS: Record<ExpenseCategory, string> = {
  [ExpenseCategory.TRANSPORT]: '#3B82F6',
  [ExpenseCategory.STAY]: '#8B5CF6',
  [ExpenseCategory.FOOD]: '#F59E0B',
  [ExpenseCategory.ACTIVITY]: '#10B981',
  [ExpenseCategory.OTHER]: '#6B7280',
};

export const ItineraryViewPage: React.FC = () => {
  const { tripId, id } = useParams<{ tripId?: string; id?: string }>();
  const currentTripId = tripId || id;
  const navigate = useNavigate();

  const [trip, setTrip] = useState<TripDetail | null>(null);
  const [budget, setBudget] = useState<BudgetSummary | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [viewMode, setViewMode] = useState<ViewMode>('timeline');
  const [isShareModalOpen, setIsShareModalOpen] = useState<boolean>(false);
  const [isBudgetModalOpen, setIsBudgetModalOpen] = useState<boolean>(false);

  useEffect(() => {
    if (currentTripId) {
      fetchTripData(currentTripId);
    }
  }, [currentTripId]);

  const fetchTripData = async (tId: string) => {
    try {
      setLoading(true);
      setError(null);
      const [tripData, budgetData] = await Promise.all([
        tripService.getById(tId),
        expensesService.getBudget(tId).catch(() => null),
      ]);
      setTrip(tripData);
      setBudget(budgetData);
    } catch (err: any) {
      console.error('Failed to fetch itinerary:', err);
      setError(err.response?.data?.message || 'Failed to load trip itinerary');
    } finally {
      setLoading(false);
    }
  };

  const handleDataUpdated = () => {
    if (currentTripId) {
      fetchTripData(currentTripId);
    }
  };

  if (loading) {
    return (
      <div className="w-full min-h-[calc(100vh-4rem)] flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <span className="loading loading-spinner loading-lg text-primary"></span>
          <p className="text-sm font-semibold text-base-content/60">Loading trip itinerary...</p>
        </div>
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="w-full min-h-[calc(100vh-4rem)] flex items-center justify-center p-8">
        <div className="max-w-md text-center flex flex-col items-center gap-4">
          <div className="w-14 h-14 rounded-full bg-error/10 text-error flex items-center justify-center">
            <WarningCircleIcon size={32} weight="duotone" />
          </div>
          <h2 className="text-2xl font-bold">Trip Not Found</h2>
          <p className="text-sm text-base-content/60">{error || 'Could not find the requested itinerary.'}</p>
          <Button variant="primary" onClick={() => navigate('/trips')}>
            Back to My Trips
          </Button>
        </div>
      </div>
    );
  }

  // Aggregate all activities chronologically
  const allActivities: Array<StopActivity & { stopName: string; stopIndex: number }> = [];
  trip.stops?.forEach((stop, sIdx) => {
    stop.stopActivities?.forEach((act) => {
      allActivities.push({
        ...act,
        stopName: stop.place?.name || `Stop ${sIdx + 1}`,
        stopIndex: sIdx + 1,
      });
    });
  });

  allActivities.sort((a, b) => {
    const dateComp = a.scheduledDate.localeCompare(b.scheduledDate);
    if (dateComp !== 0) return dateComp;
    return (a.startTime || '00:00').localeCompare(b.startTime || '00:00');
  });

  // Group activities by date for Day-by-Day view
  const activitiesByDate = allActivities.reduce((acc, act) => {
    const dateStr = act.scheduledDate.split('T')[0];
    if (!acc[dateStr]) acc[dateStr] = [];
    acc[dateStr].push(act);
    return acc;
  }, {} as Record<string, typeof allActivities>);

  const sortedDates = Object.keys(activitiesByDate).sort();

  const formatCurrency = (currency?: string, amount: number = 0) => {
    const c = (currency || 'INR').toUpperCase();
    if (c === 'INR') return `₹${amount.toLocaleString()}`;
    if (c === 'USD') return `$${amount.toLocaleString()}`;
    if (c === 'EUR') return `€${amount.toLocaleString()}`;
    if (c === 'GBP') return `£${amount.toLocaleString()}`;
    if (c === 'JPY') return `¥${amount.toLocaleString()}`;
    return `${c} ${amount.toLocaleString()}`;
  };

  // Financial calculations
  const stopsBudgetSum = trip.stops?.reduce((sum, s) => sum + ((s as any).budget || 0), 0) || 0;
  const totalBudget =
    budget?.totalBudget && budget.totalBudget > 0
      ? budget.totalBudget
      : trip.totalBudget && trip.totalBudget > 0
        ? trip.totalBudget
        : stopsBudgetSum;
  const totalEstimatedCost =
    budget?.totalEstimatedCost ?? trip.expenses?.reduce((sum, e) => sum + e.amount, 0) ?? 0;
  const remaining = totalBudget - totalEstimatedCost;
  const isOverBudget = budget?.isOverBudget ?? (totalBudget > 0 && remaining < 0);

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] flex flex-col bg-base-100">
      {/* Trip Header Bar */}
      <div className="w-full px-6 lg:px-10 py-5 border-b border-base-200 shrink-0 bg-base-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 z-10 sticky top-0 backdrop-blur-md bg-base-100/95">
        <div className="flex items-center gap-3">
          <Link to="/trips" className="btn btn-ghost btn-sm btn-circle text-base-content/60 hover:text-base-content">
            <ArrowLeftIcon size={18} />
          </Link>
          <div>
            <div className="flex items-center gap-2.5 flex-wrap">
              <h1 className="text-2xl font-extrabold text-base-content tracking-tight">{trip.title}</h1>
              <Badge variant="primary" className="text-xs uppercase font-bold py-0.5">
                {trip.status}
              </Badge>
              {trip.visibility === 'PUBLIC' && (
                <Badge variant="success" className="text-xs uppercase font-bold py-0.5 text-white">
                  Public
                </Badge>
              )}
            </div>
            <p className="text-xs text-base-content/60 mt-0.5 flex items-center gap-2">
              <CalendarBlankIcon size={14} className="inline" />
              {trip.startDate?.split('T')[0]} – {trip.endDate?.split('T')[0]}
              {trip.stops && ` · ${trip.stops.length} Destination${trip.stops.length === 1 ? '' : 's'}`}
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto justify-end">
          <Button
            variant="outline"
            size="sm"
            leftIcon={<PencilSimpleIcon size={16} />}
            onClick={() => navigate(`/trips/${trip.id}/itinerary`)}
          >
            Edit in Builder
          </Button>

          <Button
            variant="outline"
            size="sm"
            leftIcon={<ChartPieSliceIcon size={16} />}
            onClick={() => setIsBudgetModalOpen(true)}
          >
            Budget & Costs
          </Button>

          <Button
            variant="primary"
            size="sm"
            leftIcon={<ShareNetworkIcon weight="duotone" size={18} />}
            onClick={() => setIsShareModalOpen(true)}
          >
            Share
          </Button>
        </div>
      </div>

      {/* Main Split Layout */}
      <div className="flex-1 grid grid-cols-1 lg:grid-cols-[7fr_3fr] overflow-hidden">
        {/* LEFT: Itinerary Views */}
        <div className="p-6 lg:p-10 border-r border-base-200 overflow-y-auto">
          {/* View Mode Switcher */}
          <div className="flex flex-wrap items-center justify-between gap-4 mb-8">
            <h2 className="text-xl font-bold text-base-content">Itinerary Schedule</h2>

            <div className="join bg-base-200/60 p-1 rounded-2xl border border-base-300">
              <button
                onClick={() => setViewMode('timeline')}
                className={`join-item btn btn-xs rounded-xl font-bold transition-all ${viewMode === 'timeline' ? 'btn-primary text-white shadow-xs' : 'btn-ghost text-base-content/70'
                  }`}
              >
                Timeline View
              </button>
              <button
                onClick={() => setViewMode('day')}
                className={`join-item btn btn-xs rounded-xl font-bold transition-all ${viewMode === 'day' ? 'btn-primary text-white shadow-xs' : 'btn-ghost text-base-content/70'
                  }`}
              >
                Day-by-Day
              </button>
              <button
                onClick={() => setViewMode('city')}
                className={`join-item btn btn-xs rounded-xl font-bold transition-all ${viewMode === 'city' ? 'btn-primary text-white shadow-xs' : 'btn-ghost text-base-content/70'
                  }`}
              >
                By Destination
              </button>
            </div>
          </div>

          {/* Empty State if No Stops */}
          {(!trip.stops || trip.stops.length === 0) && (
            <div className="py-16 text-center border-2 border-dashed border-base-300 rounded-3xl flex flex-col items-center">
              <MapPinIcon size={48} className="text-base-content/30 mb-3" weight="duotone" />
              <h3 className="text-lg font-bold text-base-content">No Destinations Planned Yet</h3>
              <p className="text-sm text-base-content/60 mt-1 max-w-sm">
                Add cities, hotels, and activities in the visual itinerary builder.
              </p>
              <Button
                variant="primary"
                size="sm"
                className="mt-4"
                onClick={() => navigate(`/trips/${trip.id}/itinerary`)}
              >
                Open Itinerary Builder
              </Button>
            </div>
          )}

          {/* 1. TIMELINE VIEW */}
          {viewMode === 'timeline' && trip.stops && trip.stops.length > 0 && (
            <div className="relative border-l-2 border-primary/20 ml-6 pl-8 pb-8 flex flex-col gap-10">
              {allActivities.length === 0 ? (
                <div className="py-8 text-sm text-base-content/60 italic">
                  No scheduled activities yet. Open the Builder to add activities to your destinations.
                </div>
              ) : (
                allActivities.map((act) => (
                  <div key={act.id} className="relative group">
                    {/* Circle icon on line */}
                    <div className="absolute -left-[45px] top-1.5 w-8 h-8 rounded-full bg-base-100 border-2 border-primary flex items-center justify-center text-primary shadow-xs z-10 group-hover:scale-110 transition-transform">
                      {getActivityIcon(act.category)}
                    </div>

                    <div className="p-5 rounded-2xl bg-base-100 border border-base-200 shadow-xs hover:border-primary/40 transition-colors flex flex-col gap-2">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          {act.startTime && (
                            <span className="text-xs font-bold text-primary bg-primary/10 px-2 py-0.5 rounded-md flex items-center gap-1">
                              <ClockIcon size={12} />
                              {act.startTime} {act.endTime && `– ${act.endTime}`}
                            </span>
                          )}
                          <span className="text-[11px] font-bold uppercase tracking-wider text-base-content/50">
                            {act.category}
                          </span>
                          <span className="text-xs text-base-content/40">· {act.stopName}</span>
                        </div>

                        <span className="text-xs font-semibold text-base-content/60">
                          {act.scheduledDate.split('T')[0]}
                        </span>
                      </div>

                      <h4 className="font-extrabold text-base text-base-content">{act.name}</h4>

                      {act.description && (
                        <p className="text-xs text-base-content/70 line-clamp-2">{act.description}</p>
                      )}

                      {act.notes && (
                        <p className="text-xs text-base-content/50 italic bg-base-200/30 p-2 rounded-lg">
                          💡 {act.notes}
                        </p>
                      )}

                      {act.estimatedCost > 0 && (
                        <div className="pt-1 flex items-center gap-1 text-xs font-bold text-emerald-600">
                          <CurrencyDollarIcon size={14} />
                          Est. Cost: {trip.currency === 'USD' ? '₹' : (trip.currency || '₹')}{act.estimatedCost.toLocaleString()}
                        </div>
                      )}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 2. DAY-BY-DAY VIEW */}
          {viewMode === 'day' && (
            <div className="flex flex-col gap-8">
              {sortedDates.length === 0 ? (
                <div className="py-8 text-sm text-base-content/60 italic">No scheduled days found.</div>
              ) : (
                sortedDates.map((dateStr, dIdx) => (
                  <div key={dateStr} className="bg-base-100 border border-base-200 rounded-2xl p-6 shadow-xs">
                    <div className="flex items-center justify-between border-b border-base-200 pb-3 mb-4">
                      <div className="flex items-center gap-3">
                        <span className="badge badge-primary font-bold text-white text-xs px-3 py-2">
                          Day {dIdx + 1}
                        </span>
                        <h3 className="font-extrabold text-base text-base-content">{dateStr}</h3>
                      </div>
                      <span className="text-xs text-base-content/50">
                        {activitiesByDate[dateStr].length} Activit{activitiesByDate[dateStr].length === 1 ? 'y' : 'ies'}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      {activitiesByDate[dateStr].map((act) => (
                        <div
                          key={act.id}
                          className="p-4 rounded-xl bg-base-200/40 border border-base-200 flex flex-col gap-1.5"
                        >
                          <div className="flex items-center justify-between text-xs">
                            <span className="font-bold text-primary flex items-center gap-1">
                              {getActivityIcon(act.category)}
                              {act.startTime || 'Flexible Time'}
                            </span>
                            <span className="text-[10px] font-bold uppercase text-base-content/40">
                              {act.category}
                            </span>
                          </div>
                          <h4 className="font-bold text-sm text-base-content">{act.name}</h4>
                          {act.description && <p className="text-xs text-base-content/60 line-clamp-1">{act.description}</p>}
                          {act.estimatedCost > 0 && (
                            <span className="text-xs font-bold text-emerald-600 mt-1">
                              {trip.currency === 'USD' ? '₹' : (trip.currency || '₹')}{act.estimatedCost.toLocaleString()}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                ))
              )}
            </div>
          )}

          {/* 3. CITY-GROUPED VIEW */}
          {viewMode === 'city' && (
            <div className="flex flex-col gap-6">
              {trip.stops?.map((stop, index) => (
                <div key={stop.id} className="bg-base-100 border border-base-200 rounded-3xl p-6 shadow-xs">
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-base-200 pb-4 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-bold text-base">
                        {index + 1}
                      </div>
                      <div>
                        <h3 className="font-extrabold text-lg text-base-content">
                          {stop.place?.name || `Stop ${index + 1}`}
                        </h3>
                        <p className="text-xs text-base-content/60">
                          {stop.arrivalDate.split('T')[0]} → {stop.departureDate.split('T')[0]}
                          {stop.place?.country && ` · ${stop.place.country}`}
                        </p>
                      </div>
                    </div>
                    {stop.notes && <span className="text-xs bg-base-200/60 px-3 py-1 rounded-full text-base-content/70">{stop.notes}</span>}
                  </div>

                  {/* Stop activities */}
                  {(!stop.stopActivities || stop.stopActivities.length === 0) ? (
                    <p className="text-xs text-base-content/50 italic py-2">No activities added for this destination.</p>
                  ) : (
                    <div className="flex flex-col gap-2.5">
                      {stop.stopActivities.map((act) => (
                        <div
                          key={act.id}
                          className="p-3 rounded-xl bg-base-200/30 border border-base-200 flex items-center justify-between"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-8 h-8 rounded-lg bg-base-100 border border-base-200 flex items-center justify-center text-primary">
                              {getActivityIcon(act.category)}
                            </div>
                            <div>
                              <h4 className="font-bold text-sm text-base-content">{act.name}</h4>
                              <p className="text-xs text-base-content/50">
                                {act.scheduledDate.split('T')[0]} {act.startTime && `· ${act.startTime}`}
                              </p>
                            </div>
                          </div>
                          {act.estimatedCost > 0 && (
                            <span className="font-bold text-xs text-emerald-600">
                              {trip.currency === 'USD' ? '₹' : (trip.currency || '₹')}{act.estimatedCost.toLocaleString()}
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        {/* RIGHT: Live Budget & Financial Panel */}
        <div className="p-6 lg:p-8 bg-base-200/30 overflow-y-auto flex flex-col gap-6">
          {/* Main Budget Card */}
          <div className="bg-primary text-primary-content rounded-3xl p-6 shadow-md flex flex-col gap-2">
            <span className="text-xs font-bold uppercase tracking-wider text-primary-content/80">
              Trip Budget Overview
            </span>
            <div className="text-3xl font-black">
              {formatCurrency(trip.currency, totalBudget)}
            </div>
            <p className="text-xs text-primary-content/70">
              Allocated spend & live expenses breakdown
            </p>
          </div>

          {/* Breakdown Bars by Category */}
          <div className="bg-base-100 border border-base-200 rounded-3xl p-6 shadow-xs flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm uppercase tracking-wider text-base-content">
                Category Spending
              </h3>
              <button
                onClick={() => setIsBudgetModalOpen(true)}
                className="btn btn-ghost btn-xs text-primary font-bold hover:underline"
              >
                Manage
              </button>
            </div>

            <div className="flex flex-col gap-4">
              {Object.values(ExpenseCategory).map((cat) => {
                const amount = budget?.breakdown?.[cat] || 0;
                const maxVal = totalBudget > 0 ? totalBudget : (totalEstimatedCost || 1000);
                return (
                  <div key={cat} className="flex flex-col gap-1">
                    <div className="flex items-center justify-between text-xs">
                      <span className="font-bold flex items-center gap-1.5 text-base-content/80">
                        {getExpenseIcon(cat)}
                        {cat}
                      </span>
                      <span className="font-extrabold text-base-content">
                        {formatCurrency(trip.currency, amount)}
                      </span>
                    </div>
                    <ProgressBar
                      value={amount}
                      max={maxVal}
                      color="primary"
                    />
                  </div>
                );
              })}
            </div>
          </div>

          {/* Balance & Overbudget Card */}
          <div className="bg-base-100 border border-base-200 rounded-3xl p-6 shadow-xs flex flex-col gap-3">
            <div className="flex justify-between text-xs">
              <span className="text-base-content/60">Total Estimated & Spent</span>
              <span className="font-bold text-base-content">
                {formatCurrency(trip.currency, totalEstimatedCost)}
              </span>
            </div>

            <div className="flex justify-between text-xs">
              <span className="text-base-content/60">Budget Limit</span>
              <span className="font-bold text-base-content">
                {formatCurrency(trip.currency, totalBudget)}
              </span>
            </div>

            <div className="border-t border-base-200 pt-3 flex justify-between items-center">
              <span className="text-xs font-bold text-base-content">Remaining Balance</span>
              <span
                className={`font-black text-base ${isOverBudget ? 'text-error' : 'text-success'
                  }`}
              >
                {isOverBudget ? '-' : '+'}{formatCurrency(trip.currency, Math.abs(remaining))}
              </span>
            </div>

            {isOverBudget && (
              <div className="p-3 bg-error/10 border border-error/20 rounded-xl text-error text-xs font-semibold flex items-center gap-2 mt-1">
                <WarningCircleIcon size={18} weight="fill" className="shrink-0" />
                <span>Estimated costs exceed set budget by {formatCurrency(trip.currency, Math.abs(remaining))}.</span>
              </div>
            )}
          </div>

          {/* Quick Actions */}
          <Button
            variant="outline"
            className="w-full rounded-2xl"
            leftIcon={<ChartPieSliceIcon size={18} />}
            onClick={() => setIsBudgetModalOpen(true)}
          >
            Open Expense Manager
          </Button>
        </div>
      </div>

      {/* Modals */}
      {trip && (
        <>
          <ShareTripModal
            isOpen={isShareModalOpen}
            onClose={() => setIsShareModalOpen(false)}
            trip={trip}
            onUpdated={(updated) => {
              if (updated) setTrip({ ...trip, ...updated });
            }}
          />

          <TripBudgetModal
            isOpen={isBudgetModalOpen}
            onClose={() => setIsBudgetModalOpen(false)}
            trip={trip}
            budgetSummary={budget}
            onUpdated={handleDataUpdated}
          />
        </>
      )}
    </div>
  );
};

export default ItineraryViewPage;
