import React, { useState, useEffect } from 'react';
import ProfileHeader from './components/ProfileHeader';
import EditProfileModal from './components/EditProfileModal';
import DeleteAccountModal from './components/DeleteAccountModal';
import SavedPlacesSection from './components/SavedPlacesSection';
import PreferencesSection from './components/PreferencesSection';
import PreplannedTripCard from './components/PreplannedTripCard';
import { useAuthStore } from '@/stores/authStore';
import { userService } from '@/services/userService';
import { SavedPlace } from '@/types/models';
import { useToastStore } from '@/stores/toastStore';
import { getErrorMessage } from '@/services/apiClient';
import { useNavigate } from 'react-router-dom';
import { CompassIcon } from '@phosphor-icons/react';

const PREPLANNED_TRIPS = [
  {
    title: 'Kyoto 5-Day Cultural Journey',
    duration: '5 Days Suggested Plan',
    image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=600&auto=format&fit=crop',
    description: 'Explore serene Shinto shrines, bamboo groves in Arashiyama, and traditional tea ceremonies.',
  },
  {
    title: 'Amalfi Coast Scenic Road Trip',
    duration: '7 Days Suggested Plan',
    image: 'https://images.unsplash.com/photo-1533676802871-efa83f0ef3b4?q=80&w=600&auto=format&fit=crop',
    description: 'Cliffside coastal villages, azure Mediterranean waters, and authentic Italian gastronomy.',
  },
  {
    title: 'Swiss Alps Mountain Trek',
    duration: '10 Days Suggested Plan',
    image: 'https://images.unsplash.com/photo-1544253303-34e813a8e9e1?q=80&w=600&auto=format&fit=crop',
    description: 'Glacier vistas, high-altitude alpine passes, and mountain railways through Zermatt.',
  },
];

const ProfilePage: React.FC = () => {
  const navigate = useNavigate();
  const user = useAuthStore((s) => s.user);
  const { success, error: toastError } = useToastStore();

  const [savedPlaces, setSavedPlaces] = useState<SavedPlace[]>([]);
  const [isLoadingPlaces, setIsLoadingPlaces] = useState(true);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);

  useEffect(() => {
    const fetchSavedPlaces = async () => {
      try {
        const places = await userService.getSavedPlaces();
        setSavedPlaces(places);
      } catch (err) {
        // Fallback silently if none saved or error
      } finally {
        setIsLoadingPlaces(false);
      }
    };

    fetchSavedPlaces();
  }, []);

  const handleRemovePlace = async (placeId: string) => {
    try {
      await userService.deleteSavedPlace(placeId);
      setSavedPlaces((prev) => prev.filter((p) => p.placeId !== placeId));
      success('Place removed from saved destinations');
    } catch (err) {
      toastError(getErrorMessage(err));
    }
  };

  if (!user) {
    return (
      <div className="flex justify-center items-center min-h-[50vh]">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-10 max-w-screen-xl mx-auto px-4 md:px-8 py-8">
      {/* Profile Header */}
      <ProfileHeader
        user={user}
        savedPlacesCount={savedPlaces.length}
        onEditProfile={() => setIsEditModalOpen(true)}
      />

      {/* Saved Places */}
      <SavedPlacesSection
        savedPlaces={savedPlaces}
        isLoading={isLoadingPlaces}
        onRemovePlace={handleRemovePlace}
      />

      {/* Preplanned Inspiration */}
      <section className="flex flex-col gap-4">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <CompassIcon size={24} className="text-primary" weight="duotone" />
            Curated Preplanned Itineraries
          </h2>
          <p className="text-xs text-base-content/60">
            Jumpstart your next holiday with expert-crafted travel itineraries.
          </p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {PREPLANNED_TRIPS.map((trip) => (
            <PreplannedTripCard
              key={trip.title}
              title={trip.title}
              duration={trip.duration}
              imageUrl={trip.image}
              onView={() => navigate('/trips/new')}
            />
          ))}
        </div>
      </section>

      {/* Settings & Preferences */}
      <PreferencesSection onOpenDeleteAccount={() => setIsDeleteModalOpen(true)} />

      {/* Modals */}
      {isEditModalOpen && (
        <EditProfileModal
          isOpen={isEditModalOpen}
          onClose={() => setIsEditModalOpen(false)}
          user={user}
        />
      )}

      {isDeleteModalOpen && (
        <DeleteAccountModal
          isOpen={isDeleteModalOpen}
          onClose={() => setIsDeleteModalOpen(false)}
        />
      )}
    </div>
  );
};

export default ProfilePage;
