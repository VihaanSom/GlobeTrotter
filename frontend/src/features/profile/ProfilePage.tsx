import React, { useMemo } from 'react';
import ProfileHeader from './components/ProfileHeader';
import PreplannedTripCard from './components/PreplannedTripCard';
import PreviousTripCard from '@/features/explore/components/PreviousTripCard';
import { mockCurrentUser } from '@/mock/users';
import { mockTrips } from '@/mock/trips';
import { TripStatus } from '@/types/models';

// Hoisted to module scope — no reason to recreate this array every render
const PREPLANNED_TRIPS = [
  { title: 'Kyoto 5-Day Explorer',  duration: '5 Days Suggested Plan',  image: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=600&auto=format&fit=crop' },
  { title: 'Amalfi Coast Drive',    duration: '7 Days Suggested Plan',  image: 'https://images.unsplash.com/photo-1533676802871-efa83f0ef3b4?q=80&w=600&auto=format&fit=crop' },
  { title: 'Swiss Alps Hiking',     duration: '10 Days Suggested Plan', image: 'https://images.unsplash.com/photo-1544253303-34e813a8e9e1?q=80&w=600&auto=format&fit=crop' },
];

const ProfilePage = () => {
  const previousTrips = useMemo(
    () => mockTrips.filter(t => t.status === TripStatus.COMPLETED),
    []
  );

  return (
    <div className="flex flex-col gap-10 max-w-screen-xl mx-auto px-4 md:px-8 py-8">
      <ProfileHeader user={mockCurrentUser} onEditProfile={() => {}} />

      <section>
        <h2 className="text-2xl font-bold mb-6">Preplanned Trips</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
          {PREPLANNED_TRIPS.map((trip) => (
            <PreplannedTripCard 
              key={trip.title}
              title={trip.title}
              duration={trip.duration}
              imageUrl={trip.image}
              onView={() => {}}
            />
          ))}
        </div>
      </section>

      <section>
        <h2 className="text-2xl font-bold mb-6">Previous Trips</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {previousTrips.map(trip => (
            <PreviousTripCard key={trip.id} trip={trip} onClick={() => {}} />
          ))}
        </div>
      </section>
    </div>
  );
};

export default ProfilePage;
