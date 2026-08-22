import React, { useState, useEffect } from 'react';
import Modal from '@/components/ui/Modal';
import Button from '@/components/ui/Button';
import { Place, TripListItem, TripDetail, ActivityCategory } from '@/types/models';
import { tripService } from '@/services/tripService';
import { activityService } from '@/services/activityService';
import { stopService } from '@/services/stopService';
import { toast } from 'react-hot-toast';

interface AddToTripModalProps {
  isOpen: boolean;
  onClose: () => void;
  place: Place | null;
}

const AddToTripModal: React.FC<AddToTripModalProps> = ({ isOpen, onClose, place }) => {
  const [trips, setTrips] = useState<TripListItem[]>([]);
  const [loadingTrips, setLoadingTrips] = useState(false);
  
  const [selectedTripId, setSelectedTripId] = useState<string>('');
  const [selectedTripDetails, setSelectedTripDetails] = useState<TripDetail | null>(null);
  const [loadingDetails, setLoadingDetails] = useState(false);
  
  const [submitting, setSubmitting] = useState(false);

  // Fetch trips on open
  useEffect(() => {
    if (isOpen) {
      fetchTrips();
    } else {
      // Reset state
      setSelectedTripId('');
      setSelectedTripDetails(null);
    }
  }, [isOpen]);

  // Fetch full details when a trip is selected
  useEffect(() => {
    if (selectedTripId) {
      fetchTripDetails(selectedTripId);
    } else {
      setSelectedTripDetails(null);
    }
  }, [selectedTripId]);

  const fetchTrips = async () => {
    try {
      setLoadingTrips(true);
      const data = await tripService.getAll();
      // Filter out completed trips
      const activeTrips = data.filter(t => t.status !== 'COMPLETED');
      setTrips(activeTrips);
    } catch (error) {
      toast.error('Failed to load trips');
    } finally {
      setLoadingTrips(false);
    }
  };

  const fetchTripDetails = async (id: string) => {
    try {
      setLoadingDetails(true);
      const details = await tripService.getTrip(id);
      setSelectedTripDetails(details);
    } catch (error) {
      toast.error('Failed to load trip details');
    } finally {
      setLoadingDetails(false);
    }
  };

  const handleAdd = async () => {
    if (!place || !selectedTripId || !selectedTripDetails) return;

    try {
      setSubmitting(true);
      
      // Try to find a matching stop by exact city match, or exact place match
      let targetStop = selectedTripDetails.stops?.find(s => {
        if (s.place?.city && place.city && s.place.city.toLowerCase() === place.city.toLowerCase()) return true;
        if (s.place?.googlePlaceId === place.googlePlaceId) return true;
        return false;
      });

      if (!targetStop) {
        // Create a new stop with the trip's dates
        const newStop = await stopService.create(selectedTripId, {
          googlePlaceId: place.googlePlaceId,
          arrivalDate: selectedTripDetails.startDate.split('T')[0],
          departureDate: selectedTripDetails.endDate.split('T')[0],
        });
        targetStop = { ...newStop, stopActivities: [] };
      }

      if (!targetStop) {
        throw new Error('Could not create or find a stop for this place');
      }

      await activityService.create(selectedTripId, targetStop.id, {
        name: place.name,
        googlePlaceId: place.googlePlaceId,
        category: ActivityCategory.CUSTOM,
        scheduledDate: targetStop.arrivalDate ? targetStop.arrivalDate.split('T')[0] : selectedTripDetails.startDate.split('T')[0],
        estimatedCost: 0,
      });
      toast.success(`${place.name} added to your itinerary!`);
      onClose();
    } catch (error: any) {
      toast.error(error.response?.data?.message || 'Failed to add activity');
    } finally {
      setSubmitting(false);
    }
  };

  if (!place) return null;

  return (
    <Modal isOpen={isOpen} onClose={onClose} title="Add to Trip">
      <div className="py-4 flex flex-col gap-4">
        <div className="flex items-center gap-4 bg-base-200 p-4 rounded-xl">
          {place.photoRef ? (
            <img 
              src={`/api/places/photo?photoRef=${place.photoRef}&maxWidth=100`} 
              alt={place.name} 
              className="w-16 h-16 object-cover rounded-lg"
            />
          ) : (
            <div className="w-16 h-16 bg-base-300 rounded-lg flex items-center justify-center">
              No Image
            </div>
          )}
          <div>
            <h4 className="font-bold">{place.name}</h4>
            <p className="text-xs text-base-content/60">{place.formattedAddress}</p>
          </div>
        </div>

        {loadingTrips ? (
          <div className="py-4 text-center">Loading your trips...</div>
        ) : trips.length === 0 ? (
          <div className="py-4 text-center">You have no active trips. Create one first!</div>
        ) : (
          <>
            <div>
              <label className="label font-bold text-xs uppercase text-base-content/70">Select Trip</label>
              <select 
                className="select select-bordered w-full rounded-xl"
                value={selectedTripId}
                onChange={e => setSelectedTripId(e.target.value)}
              >
                <option value="" disabled>Select a trip</option>
                {trips.map(t => (
                  <option key={t.id} value={t.id}>{t.title}</option>
                ))}
              </select>
            </div>
            {selectedTripId && loadingDetails && (
              <div className="text-sm mt-2">Checking itinerary destinations...</div>
            )}
          </>
        )}
      </div>

      <div className="flex justify-end gap-3 mt-4">
        <Button variant="ghost" onClick={onClose}>Cancel</Button>
        <Button 
          variant="primary" 
          onClick={handleAdd}
          disabled={!selectedTripId || submitting || loadingDetails}
          isLoading={submitting}
        >
          Add to Itinerary
        </Button>
      </div>
    </Modal>
  );
};

export default AddToTripModal;
