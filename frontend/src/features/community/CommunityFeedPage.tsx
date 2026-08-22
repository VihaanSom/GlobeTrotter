import React, { useState, useEffect, useDeferredValue } from 'react';
import {
  GlobeHemisphereWestIcon,
  HeartIcon,
  ChatCircleIcon,
  ShareNetworkIcon,
  MapPinIcon,
  CalendarBlankIcon,
  SparkleIcon,
  CheckIcon,
  CopyIcon,
  CurrencyDollarIcon,
  ArrowRightIcon,
} from '@phosphor-icons/react';
import SearchWithFilters from '@/components/shared/SearchWithFilters';
import TripDetailModal from '@/components/shared/TripDetailModal';
import Avatar from '@/components/ui/Avatar';
import ImageWithFallback from '@/components/ui/ImageWithFallback';
import Badge from '@/components/ui/Badge';
import Button from '@/components/ui/Button';
import sharingService from '@/services/sharingService';
import { TripDetail } from '@/types/models';
import { mockCommunityPosts } from '@/mock/community';
import { mockTokyoTripDetail } from '@/mock/trips';
import { Link } from 'react-router-dom';

export const CommunityFeedPage: React.FC = () => {
  const [searchValue, setSearchValue] = useState('');
  const deferredSearch = useDeferredValue(searchValue);

  const [publicTrips, setPublicTrips] = useState<TripDetail[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTrip, setSelectedTrip] = useState<TripDetail | null>(null);

  // Local likes tracking
  const [likesMap, setLikesMap] = useState<Record<string, number>>({});
  const [userLikedMap, setUserLikedMap] = useState<Record<string, boolean>>({});
  const [copiedSlug, setCopiedSlug] = useState<string | null>(null);

  useEffect(() => {
    fetchCommunityTrips();
  }, [deferredSearch]);

  const fetchCommunityTrips = async () => {
    try {
      setLoading(true);
      const res = await sharingService.getCommunityTrips({
        search: deferredSearch.trim() || undefined,
        limit: 30,
      });
      setPublicTrips(res.data);
    } catch (err) {
      console.warn('Failed to load community public trips:', err);
      setPublicTrips([]);
    } finally {
      setLoading(false);
    }
  };

  const handleLikeToggle = (tripId: string) => {
    const isCurrentlyLiked = !!userLikedMap[tripId];
    const currentCount = likesMap[tripId] ?? 12;

    setUserLikedMap((prev) => ({ ...prev, [tripId]: !isCurrentlyLiked }));
    setLikesMap((prev) => ({
      ...prev,
      [tripId]: isCurrentlyLiked ? currentCount - 1 : currentCount + 1,
    }));
  };

  const handleShareClick = (e: React.MouseEvent, shareSlug: string) => {
    e.stopPropagation();
    const url = `${window.location.origin}/shared/${shareSlug}`;
    navigator.clipboard.writeText(url);
    setCopiedSlug(shareSlug);
    setTimeout(() => setCopiedSlug(null), 2000);
  };

  return (
    <div className="flex flex-col items-center gap-8 max-w-4xl mx-auto px-4 py-8 relative">
      {/* Header Banner */}
      <div className="text-center max-w-xl">
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-bold mb-3">
          <GlobeHemisphereWestIcon size={16} weight="duotone" />
          <span>Global Traveler Community</span>
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-base-content tracking-tight">
          Community Itineraries
        </h1>
        <p className="text-sm text-base-content/60 mt-1.5">
          Explore curated itineraries shared by travelers worldwide. Make your trips public to showcase your travels!
        </p>
      </div>

      {/* Search Bar */}
      <div className="w-full">
        <SearchWithFilters
          searchPlaceholder="Search community trips by title, city, or destination..."
          searchValue={searchValue}
          onSearchChange={setSearchValue}
        />
      </div>

      {/* Share Your Trip Callout Banner */}
      <div className="w-full p-5 rounded-3xl bg-gradient-to-r from-primary/10 via-base-200 to-secondary/10 border border-base-200 flex flex-col sm:flex-row items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3.5 text-left">
          <div className="w-10 h-10 rounded-2xl bg-primary text-white flex items-center justify-center font-bold shrink-0 shadow-xs">
            <SparkleIcon size={22} weight="duotone" />
          </div>
          <div>
            <h4 className="font-extrabold text-sm text-base-content">Want to publish your itinerary here?</h4>
            <p className="text-xs text-base-content/60">
              Open any of your trips in My Trips, click <strong>Share</strong>, and switch on <strong>Public Link Access</strong>.
            </p>
          </div>
        </div>
        <Link to="/trips">
          <Button variant="primary" size="sm" className="rounded-xl shrink-0" rightIcon={<ArrowRightIcon size={14} />}>
            My Trips
          </Button>
        </Link>
      </div>

      {/* Feed List */}
      <div className="flex flex-col gap-6 w-full">
        {loading ? (
          <div className="py-20 text-center flex flex-col items-center gap-3">
            <span className="loading loading-spinner loading-lg text-primary"></span>
            <p className="text-sm text-base-content/60 font-semibold">Loading community itineraries...</p>
          </div>
        ) : publicTrips.length > 0 ? (
          publicTrips.map((trip) => {
            const authorName = trip.user
              ? `${trip.user.firstName || ''} ${trip.user.lastName || ''}`.trim() || 'Traveler'
              : 'Traveler';
            const locationSummary =
              trip.stops && trip.stops.length > 0
                ? trip.stops.map((s) => s.place?.name).filter(Boolean).slice(0, 3).join(' · ')
                : 'Multiple Destinations';
            const dateRange = `${trip.startDate?.split('T')[0]} – ${trip.endDate?.split('T')[0]}`;
            const totalActivities =
              trip.stops?.reduce((sum, s) => sum + (s.stopActivities?.length || 0), 0) || 0;

            const likeCount = likesMap[trip.id] ?? 18;
            const isLiked = !!userLikedMap[trip.id];
            const isCopied = copiedSlug === trip.shareSlug;

            return (
              <div
                key={trip.id}
                className="flex flex-col gap-4 p-6 bg-base-100 border border-base-200 rounded-3xl shadow-xs hover:border-primary/40 transition-all"
              >
                {/* Author Row */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <Avatar src={trip.user?.avatarUrl} alt={authorName} size="sm" />
                    <div>
                      <span className="font-bold text-sm text-base-content">{authorName}</span>
                      <p className="text-xs text-base-content/50">Shared a public itinerary</p>
                    </div>
                  </div>

                  <span className="badge badge-success badge-sm text-white font-bold gap-1">
                    <GlobeHemisphereWestIcon size={12} weight="bold" />
                    Public
                  </span>
                </div>

                {/* Trip Card Body (Clickable) */}
                <div
                  className="cursor-pointer group flex flex-col gap-3"
                  onClick={() => setSelectedTrip(trip)}
                >
                  <div className="w-full aspect-21/9 sm:aspect-16/7 rounded-2xl overflow-hidden bg-base-300 relative shadow-inner">
                    <ImageWithFallback
                      src={trip.coverImageUrl || ''}
                      alt={trip.title}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-4 right-4 flex items-center justify-between text-white text-xs font-semibold">
                      <span className="flex items-center gap-1 bg-black/40 backdrop-blur-md px-2.5 py-1 rounded-lg">
                        <MapPinIcon size={14} weight="bold" />
                        {locationSummary}
                      </span>
                      {trip.totalBudget && trip.totalBudget > 0 ? (
                        <span className="bg-emerald-600/90 backdrop-blur-md px-2.5 py-1 rounded-lg font-bold">
                          {trip.currency || '$'}{trip.totalBudget.toLocaleString()}
                        </span>
                      ) : null}
                    </div>
                  </div>

                  <div>
                    <h3 className="font-extrabold text-xl text-base-content group-hover:text-primary transition-colors">
                      {trip.title}
                    </h3>
                    {trip.description && (
                      <p className="text-xs sm:text-sm text-base-content/70 mt-1 line-clamp-2 leading-relaxed">
                        {trip.description}
                      </p>
                    )}

                    <div className="flex items-center gap-3 mt-2 text-xs text-base-content/50 font-medium flex-wrap">
                      <span className="flex items-center gap-1">
                        <CalendarBlankIcon size={14} />
                        {dateRange}
                      </span>
                      <span>•</span>
                      <span>{trip.stops?.length || 0} Stops</span>
                      <span>•</span>
                      <span>{totalActivities} Activities</span>
                    </div>
                  </div>
                </div>

                {/* Interaction Footer */}
                <div className="flex items-center justify-between pt-4 border-t border-base-200/60 mt-1">
                  <div className="flex items-center gap-4">
                    <button
                      onClick={() => handleLikeToggle(trip.id)}
                      className={`flex items-center gap-1.5 transition-colors px-2 py-1 rounded-lg ${
                        isLiked
                          ? 'text-error font-bold bg-error/10'
                          : 'text-base-content/60 hover:text-error'
                      }`}
                    >
                      <HeartIcon weight={isLiked ? 'fill' : 'duotone'} size={20} />
                      <span className="text-xs font-semibold">{likeCount}</span>
                    </button>

                    <button
                      onClick={() => setSelectedTrip(trip)}
                      className="flex items-center gap-1.5 text-base-content/60 hover:text-primary transition-colors px-2 py-1 rounded-lg text-xs font-semibold"
                    >
                      <ChatCircleIcon weight="duotone" size={20} />
                      <span>Preview Itinerary</span>
                    </button>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-xs"
                      leftIcon={isCopied ? <CheckIcon size={14} weight="bold" /> : <CopyIcon size={14} />}
                      onClick={(e) => handleShareClick(e, trip.shareSlug)}
                    >
                      {isCopied ? 'Link Copied!' : 'Share'}
                    </Button>

                    <Link to={`/shared/${trip.shareSlug}`}>
                      <Button size="sm" variant="primary" className="text-xs">
                        Open Itinerary
                      </Button>
                    </Link>
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="text-center py-16 border-2 border-dashed border-base-300 rounded-3xl p-8 flex flex-col items-center">
            <GlobeHemisphereWestIcon size={48} className="text-base-content/30 mb-3" weight="duotone" />
            <h3 className="text-lg font-bold text-base-content">No public itineraries found</h3>
            <p className="text-xs text-base-content/60 mt-1 max-w-sm">
              Be the first to share! Make any of your planned trips public to see it featured here in the community feed.
            </p>
            <Link to="/trips" className="mt-4">
              <Button variant="primary" size="sm">
                Go to My Trips
              </Button>
            </Link>
          </div>
        )}
      </div>

      {/* Trip Detail Snapshot Modal */}
      {selectedTrip && (
        <TripDetailModal
          isOpen={!!selectedTrip}
          onClose={() => setSelectedTrip(null)}
          trip={selectedTrip}
          likeCount={likesMap[selectedTrip.id] ?? 18}
          isLiked={!!userLikedMap[selectedTrip.id]}
          onLikeToggle={() => handleLikeToggle(selectedTrip.id)}
        />
      )}
    </div>
  );
};

export default CommunityFeedPage;
