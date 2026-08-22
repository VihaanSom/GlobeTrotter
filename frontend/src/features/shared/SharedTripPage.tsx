import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import {
  CopyIcon,
  GlobeHemisphereWestIcon,
  CalendarBlankIcon,
  MapPinIcon,
  CompassIcon,
  ForkKnifeIcon,
  MountainsIcon,
  BankIcon,
  MartiniIcon,
  ShoppingCartIcon,
  StarIcon,
  ClockIcon,
  CurrencyDollarIcon,
  CheckIcon,
  WarningCircleIcon,
  SparkleIcon,
  ArrowLeftIcon,
} from '@phosphor-icons/react';
import { TripDetail, ActivityCategory } from '@/types/models';
import sharingService from '@/services/sharingService';
import { useAuthStore } from '@/stores/authStore';
import Button from '@/components/ui/Button';
import Badge from '@/components/ui/Badge';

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

export const SharedTripPage: React.FC = () => {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const { isAuthenticated } = useAuthStore();

  const [trip, setTrip] = useState<TripDetail | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [copying, setCopying] = useState<boolean>(false);
  const [copiedSuccess, setCopiedSuccess] = useState<boolean>(false);

  useEffect(() => {
    if (slug) {
      fetchPublicTrip(slug);
    }
  }, [slug]);

  const fetchPublicTrip = async (tripSlug: string) => {
    try {
      setLoading(true);
      setError(null);
      const data = await sharingService.getPublicTrip(tripSlug);
      setTrip(data);
    } catch (err: any) {
      console.error('Failed to load shared trip:', err);
      setError(err.response?.data?.message || 'This trip is private or does not exist.');
    } finally {
      setLoading(false);
    }
  };

  const handleCopyTrip = async () => {
    if (!slug) return;

    if (!isAuthenticated) {
      navigate('/login', { state: { redirect: window.location.pathname } });
      return;
    }

    try {
      setCopying(true);
      const cloned = await sharingService.copyPublicTrip(slug);
      setCopiedSuccess(true);
      setTimeout(() => {
        navigate(`/trips/${cloned.id}`);
      }, 1200);
    } catch (err: any) {
      alert(err.response?.data?.message || 'Failed to copy trip to your account');
      setCopying(false);
    }
  };

  if (loading) {
    return (
      <div className="w-full min-h-[calc(100vh-4rem)] flex items-center justify-center p-8">
        <div className="flex flex-col items-center gap-3">
          <span className="loading loading-spinner loading-lg text-primary"></span>
          <p className="text-sm font-semibold text-base-content/60">Loading shared itinerary...</p>
        </div>
      </div>
    );
  }

  if (error || !trip) {
    return (
      <div className="w-full min-h-[calc(100vh-4rem)] flex items-center justify-center p-8">
        <div className="max-w-md text-center flex flex-col items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-error/10 text-error flex items-center justify-center">
            <WarningCircleIcon size={36} weight="duotone" />
          </div>
          <h2 className="text-2xl font-bold text-base-content">Trip Not Found or Private</h2>
          <p className="text-sm text-base-content/60">
            {error || 'This public itinerary is either unavailable or has been made private by its author.'}
          </p>
          <div className="flex gap-3 mt-2">
            <Button variant="outline" onClick={() => navigate('/community')}>
              Explore Community Trips
            </Button>
            <Button variant="primary" onClick={() => navigate('/')}>
              Go to Home
            </Button>
          </div>
        </div>
      </div>
    );
  }

  const totalActivities = trip.stops?.reduce((sum, s) => sum + (s.stopActivities?.length || 0), 0) || 0;

  return (
    <div className="w-full min-h-[calc(100vh-4rem)] bg-base-100 pb-16">
      {/* Top Navbar Back Indicator */}
      <div className="max-w-5xl mx-auto px-6 pt-6 flex justify-between items-center">
        <Link
          to="/community"
          className="inline-flex items-center gap-2 text-xs font-bold text-base-content/60 hover:text-primary transition-colors"
        >
          <ArrowLeftIcon size={16} />
          Explore More Community Itineraries
        </Link>
        <span className="badge badge-success badge-sm text-white font-bold gap-1">
          <GlobeHemisphereWestIcon size={12} weight="bold" />
          Public Itinerary
        </span>
      </div>

      {/* Hero Banner */}
      <div className="max-w-5xl mx-auto px-6 pt-4">
        <div className="relative rounded-3xl overflow-hidden border border-base-200 shadow-xl bg-gradient-to-br from-primary/10 via-base-100 to-base-200">
          {trip.coverImageUrl && (
            <div className="absolute inset-0 z-0">
              <img
                src={trip.coverImageUrl}
                alt={trip.title}
                className="w-full h-full object-cover opacity-20 filter blur-xs"
              />
            </div>
          )}

          <div className="relative z-10 p-8 sm:p-12 flex flex-col gap-6">
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-primary text-white flex items-center justify-center font-bold shadow-md">
                  <CompassIcon size={28} weight="duotone" />
                </div>
                <div>
                  <h1 className="text-3xl sm:text-4xl font-black text-base-content tracking-tight">
                    {trip.title}
                  </h1>
                  <p className="text-xs text-base-content/60 mt-1 flex items-center gap-3 flex-wrap">
                    <span className="flex items-center gap-1 font-semibold">
                      <CalendarBlankIcon size={14} />
                      {trip.startDate?.split('T')[0]} – {trip.endDate?.split('T')[0]}
                    </span>
                    <span>·</span>
                    <span className="font-semibold">{trip.stops?.length || 0} Destinations</span>
                    <span>·</span>
                    <span className="font-semibold">{totalActivities} Activities</span>
                  </p>
                </div>
              </div>

              {/* Copy Button */}
              <Button
                variant={copiedSuccess ? 'secondary' : 'primary'}
                size="lg"
                className="shadow-lg hover:shadow-primary/30 rounded-2xl shrink-0"
                leftIcon={copiedSuccess ? <CheckIcon size={20} weight="bold" /> : <CopyIcon size={20} weight="duotone" />}
                isLoading={copying}
                onClick={handleCopyTrip}
              >
                {copiedSuccess
                  ? 'Cloned! Redirecting...'
                  : isAuthenticated
                  ? 'Copy Trip to My Account'
                  : 'Login to Copy Trip'}
              </Button>
            </div>

            {trip.description && (
              <p className="text-sm sm:text-base text-base-content/80 max-w-3xl leading-relaxed bg-base-100/60 backdrop-blur-md p-4 rounded-2xl border border-base-200/50">
                {trip.description}
              </p>
            )}

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
              <div className="bg-base-100/80 backdrop-blur-md border border-base-200/60 rounded-2xl p-3 flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-wider text-base-content/50">Stops</span>
                <span className="text-lg font-black text-base-content">{trip.stops?.length || 0}</span>
              </div>
              <div className="bg-base-100/80 backdrop-blur-md border border-base-200/60 rounded-2xl p-3 flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-wider text-base-content/50">Activities</span>
                <span className="text-lg font-black text-base-content">{totalActivities}</span>
              </div>
              <div className="bg-base-100/80 backdrop-blur-md border border-base-200/60 rounded-2xl p-3 flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-wider text-base-content/50">Est. Budget</span>
                <span className="text-lg font-black text-emerald-600">
                  {trip.currency === 'USD' ? '₹' : (trip.currency || '₹')}{(trip.totalBudget || 0).toLocaleString()}
                </span>
              </div>
              <div className="bg-base-100/80 backdrop-blur-md border border-base-200/60 rounded-2xl p-3 flex flex-col">
                <span className="text-[10px] font-bold uppercase tracking-wider text-base-content/50">Status</span>
                <span className="text-lg font-black text-primary">{trip.status}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Itinerary Destinations & Activities */}
      <div className="max-w-5xl mx-auto px-6 pt-10 flex flex-col gap-8">
        <div>
          <h2 className="text-2xl font-black text-base-content mb-2 flex items-center gap-2">
            <SparkleIcon size={24} weight="duotone" className="text-primary" />
            Complete Travel Itinerary
          </h2>
          <p className="text-xs text-base-content/60">
            Explore all scheduled destinations, visits, and curated activities in this trip.
          </p>
        </div>

        {(!trip.stops || trip.stops.length === 0) ? (
          <div className="py-12 text-center border-2 border-dashed border-base-300 rounded-3xl p-8">
            <p className="text-sm text-base-content/60">No stops scheduled in this itinerary yet.</p>
          </div>
        ) : (
          <div className="flex flex-col gap-8">
            {trip.stops.map((stop, sIdx) => (
              <div
                key={stop.id}
                className="bg-base-100 border border-base-200 rounded-3xl p-6 sm:p-8 shadow-xs flex flex-col gap-6"
              >
                {/* Stop Header */}
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-base-200 pb-5">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 rounded-2xl bg-primary/10 text-primary flex items-center justify-center font-black text-lg shadow-xs">
                      {sIdx + 1}
                    </div>
                    <div>
                      <h3 className="text-xl font-extrabold text-base-content">
                        {stop.place?.name || `Destination ${sIdx + 1}`}
                      </h3>
                      <p className="text-xs text-base-content/60 mt-0.5 flex items-center gap-2">
                        <MapPinIcon size={14} className="text-primary" />
                        {stop.place?.country || 'Destination'} · {stop.arrivalDate?.split('T')[0]} → {stop.departureDate?.split('T')[0]}
                      </p>
                    </div>
                  </div>

                  {stop.notes && (
                    <span className="text-xs bg-base-200 px-3.5 py-1.5 rounded-full font-medium text-base-content/70">
                      {stop.notes}
                    </span>
                  )}
                </div>

                {/* Stop Activities */}
                {(!stop.stopActivities || stop.stopActivities.length === 0) ? (
                  <p className="text-xs text-base-content/50 italic py-2">No activities listed for this destination.</p>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                    {stop.stopActivities.map((act) => (
                      <div
                        key={act.id}
                        className="p-4 rounded-2xl bg-base-200/40 border border-base-200/80 flex flex-col gap-2 hover:border-primary/40 transition-colors"
                      >
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold text-primary flex items-center gap-1.5">
                            {getActivityIcon(act.category)}
                            {act.startTime || 'All Day'} {act.endTime && `– ${act.endTime}`}
                          </span>
                          <span className="text-[10px] font-bold uppercase tracking-wider text-base-content/40">
                            {act.category}
                          </span>
                        </div>

                        <h4 className="font-extrabold text-sm text-base-content">{act.name}</h4>

                        {act.description && (
                          <p className="text-xs text-base-content/60 line-clamp-2">{act.description}</p>
                        )}

                        <div className="flex items-center justify-between pt-1 text-xs">
                          <span className="text-[11px] text-base-content/50">
                            {act.scheduledDate?.split('T')[0]}
                          </span>
                          {act.estimatedCost > 0 && (
                            <span className="font-bold text-emerald-600">
                              {trip.currency === 'USD' ? '₹' : (trip.currency || '₹')}{act.estimatedCost.toLocaleString()}
                            </span>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Bottom Floating Copy CTA Banner */}
        <div className="mt-8 bg-base-200/60 border border-base-300 rounded-3xl p-8 text-center flex flex-col items-center gap-4">
          <h3 className="text-xl font-bold text-base-content">Inspired by this trip?</h3>
          <p className="text-xs text-base-content/60 max-w-md">
            Clone this itinerary to customize dates, destinations, activities, and budget for your own journey.
          </p>
          <Button
            variant="primary"
            size="lg"
            className="rounded-2xl shadow-md"
            leftIcon={<CopyIcon size={20} />}
            isLoading={copying}
            onClick={handleCopyTrip}
          >
            {isAuthenticated ? 'Copy Trip to My Account' : 'Login to Copy Trip'}
          </Button>
        </div>
      </div>
    </div>
  );
};

export default SharedTripPage;
