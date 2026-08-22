import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { TrashIcon, DotsSixVertical, FloppyDisk } from '@phosphor-icons/react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import Modal from '@/components/ui/Modal';
import PlaceAutocomplete from '@/components/shared/PlaceAutocomplete';
import { ActivityCategory, PlacePrediction, TripDetail } from '@/types/models';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { tripService } from '@/services/tripService';
import { stopService } from '@/services/stopService';
import { activityService } from '@/services/activityService';
import { useToastStore } from '@/stores/toastStore';

// Helper for generating local IDs
const genId = () => Math.random().toString(36).substring(2, 9);

const getDatesInRange = (startDateStr: string, endDateStr: string) => {
  const dates = [];
  const start = new Date(startDateStr);
  const end = new Date(endDateStr);
  start.setHours(0, 0, 0, 0);
  end.setHours(0, 0, 0, 0);

  let current = new Date(start);
  while (current <= end) {
    dates.push(new Date(current));
    current.setDate(current.getDate() + 1);
  }
  return dates;
};

const ItineraryBuilderPage = () => {
  const { tripId } = useParams<{ tripId: string }>();
  const navigate = useNavigate();
  const addToast = useToastStore((s) => s.addToast);

  const [trip, setTrip] = useState<TripDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  const [deletedStops, setDeletedStops] = useState<string[]>([]);
  const [deletedActivities, setDeletedActivities] = useState<{stopId: string, actId: string}[]>([]);
  
  const [expandedStopId, setExpandedStopId] = useState<string | null>(null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [deleteStopId, setDeleteStopId] = useState<string | null>(null);

  useEffect(() => {
    if (!tripId) return;
    const fetchTrip = async () => {
      try {
        const data = await tripService.getTrip(tripId);
        setTrip(data);
        if (data.stops.length > 0) setExpandedStopId(data.stops[0].id);
      } catch (err) {
        console.error('Failed to fetch trip', err);
      } finally {
        setIsLoading(false);
      }
    };
    fetchTrip();
  }, [tripId]);

  const handleSave = async () => {
    if (!trip || !tripId) return;
    setIsSaving(true);
    try {
      // 1. Process Deletions
      for (const act of deletedActivities) {
        await activityService.delete(tripId, act.stopId, act.actId).catch(console.error);
      }
      for (const stopId of deletedStops) {
        await stopService.delete(tripId, stopId).catch(console.error);
      }

      const finalStopIds: string[] = [];

      // 2. Process Upserts
      for (const stop of trip.stops) {
        let realStopId = stop.id;
        if (stop.id.startsWith('stop-')) {
          const created = await stopService.create(tripId, {
            googlePlaceId: stop.placeId,
            arrivalDate: stop.arrivalDate,
            departureDate: stop.departureDate,
            budget: stop.budget,
          });
          realStopId = created.id;
        } else {
          await stopService.update(tripId, stop.id, {
            arrivalDate: stop.arrivalDate,
            departureDate: stop.departureDate,
            budget: stop.budget,
          });
        }
        finalStopIds.push(realStopId);

        for (const act of stop.stopActivities) {
          const actPayload = {
            name: act.name,
            category: act.category,
            startTime: act.startTime || undefined,
            estimatedCost: act.estimatedCost,
            scheduledDate: act.scheduledDate || stop.arrivalDate,
          };
          if (act.id.startsWith('act-')) {
            await activityService.create(tripId, realStopId, actPayload);
          } else {
            // If the activity was moved to a newly created stop, we can't patch it directly if it belongs to the old stop.
            // But drag and drop doesn't support moving activities between stops yet, so this is safe.
            await activityService.update(tripId, realStopId, act.id, actPayload);
          }
        }
      }

      // 3. Process Reordering
      if (finalStopIds.length > 0) {
        await stopService.reorder(tripId, finalStopIds);
      }

      // 4. Refetch fresh state
      const freshTrip = await tripService.getTrip(tripId);
      setTrip(freshTrip);
      setDeletedStops([]);
      setDeletedActivities([]);
      addToast('Itinerary saved successfully!', 'success');
    } catch (err: any) {
      console.error('Failed to save itinerary', err);
      const msg = err.response?.data?.message || 'Failed to save itinerary.';
      addToast(msg, 'error');
    } finally {
      setIsSaving(false);
    }
  };

  const handleAddStop = () => {
    if (!trip) return;
    const defaultStart = trip.startDate ? trip.startDate.split('T')[0] : new Date().toISOString().split('T')[0];
    const defaultEnd = trip.endDate ? trip.endDate.split('T')[0] : defaultStart;

    const newStop = {
      id: `stop-${genId()}`,
      tripId: trip.id,
      placeId: 'new-place',
      place: { name: 'New Destination', country: '', latitude: 0, longitude: 0 },
      arrivalDate: defaultStart,
      departureDate: defaultEnd,
      sortOrder: trip.stops.length + 1,
      budget: 0,
      notes: null,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      stopActivities: [],
    };
    
    setTrip({ ...trip, stops: [...trip.stops, newStop as any] });
    setExpandedStopId(newStop.id);
  };

  const handleUpdateStopBudget = (stopId: string, budgetStr: string) => {
    const budget = parseFloat(budgetStr) || 0;
    setTrip((prev: any) => ({
      ...prev,
      stops: prev.stops.map((s: any) => 
        s.id === stopId ? { ...s, budget: budget ? Number(budget) : undefined } : s
      )
    }));
  };

  const handleDeleteStop = (stopId: string) => {
    setDeleteStopId(stopId);
  };

  const confirmDeleteStop = () => {
    if (!deleteStopId) return;
    if (!deleteStopId.startsWith('stop-')) {
      setDeletedStops(prev => [...prev, deleteStopId]);
    }
    setTrip((prev: any) => prev ? {
      ...prev,
      stops: prev.stops.filter((s: any) => s.id !== deleteStopId).map((s: any, idx: number) => ({ ...s, sortOrder: idx + 1 }))
    } : null);
    if (expandedStopId === deleteStopId) setExpandedStopId(null);
    setDeleteStopId(null);
  };

  const handleUpdateStopDestinationSearch = (stopId: string, val: string) => {
    setTrip((prev: any) => prev ? ({
      ...prev,
      stops: prev.stops.map((s: any) => 
        s.id === stopId ? { ...s, place: { ...s.place, name: val } } : s
      )
    }) : null);
  };

  const handleUpdateStopPlace = (stopId: string, prediction: PlacePrediction) => {
    setTrip((prev: any) => prev ? ({
      ...prev,
      stops: prev.stops.map((s: any) => 
        s.id === stopId ? { 
          ...s, 
          placeId: prediction.googlePlaceId,
          place: { 
            ...s.place, 
            name: prediction.mainText, 
            country: prediction.secondaryText 
          } 
        } : s
      )
    }) : null);
  };

  const handleUpdateStopDate = (stopId: string, date: Date | null) => {
    setTrip((prev: any) => prev ? ({
      ...prev,
      stops: prev.stops.map((s: any) => {
        if (s.id !== stopId) return s;
        return {
          ...s,
          arrivalDate: date ? date.toISOString() : s.arrivalDate,
          departureDate: date ? date.toISOString() : s.departureDate,
        };
      })
    }) : null);
  };

  const handleAddActivity = (stopId: string) => {
    const newActivity = {
      id: `act-${genId()}`,
      stopId,
      placeId: null,
      name: 'New Activity',
      category: ActivityCategory.CUSTOM,
      description: null,
      scheduledDate: '',
      startTime: '09:00',
      endTime: '10:00',
      estimatedCost: 0,
      notes: null,
    };

    setTrip(prev => prev ? ({
      ...prev,
      stops: prev.stops.map(s => {
        if (s.id === stopId) {
          return { ...s, stopActivities: [...s.stopActivities, newActivity as any] };
        }
        return s;
      })
    }) : null);
  };

  const handleUpdateActivity = (stopId: string, activityId: string, field: string, value: string | number) => {
    setTrip(prev => prev ? ({
      ...prev,
      stops: prev.stops.map(s => {
        if (s.id === stopId) {
          return {
            ...s,
            stopActivities: s.stopActivities.map(a => 
              a.id === activityId ? { ...a, [field]: value } : a
            )
          };
        }
        return s;
      })
    }) : null);
  };

  const handleDeleteActivity = (stopId: string, activityId: string) => {
    if (!activityId.startsWith('act-')) {
      setDeletedActivities(prev => [...prev, { stopId, actId: activityId }]);
    }
    setTrip((prev: any) => prev ? ({
      ...prev,
      stops: prev.stops.map((s: any) => {
        if (s.id === stopId) {
          return { ...s, stopActivities: s.stopActivities.filter((a: any) => a.id !== activityId) };
        }
        return s;
      })
    }) : null);
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragEnter = (index: number) => {
    if (draggedIndex === null || draggedIndex === index) return;
    
    setTrip((prev: any) => {
      if (!prev) return null;
      const newStops = [...prev.stops];
      const draggedStop = newStops[draggedIndex];
      newStops.splice(draggedIndex, 1);
      newStops.splice(index, 0, draggedStop);
      // Update sortOrders
      newStops.forEach((stop, i) => stop.sortOrder = i + 1);
      return { ...prev, stops: newStops };
    });
    setDraggedIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-[50vh] w-full">
        <span className="loading loading-spinner loading-lg text-primary" />
      </div>
    );
  }

  if (!trip) {
    return (
      <div className="flex flex-col items-center justify-center h-[50vh] gap-4">
        <h2 className="text-xl font-bold">Trip not found</h2>
        <Button onClick={() => navigate('/trips')}>Back to My Trips</Button>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto px-4 md:px-8 py-8 relative pb-24">
      <div>
        <h1 className="text-3xl font-bold mb-2">Build Your Itinerary for {trip.title}</h1>
        <p className="text-base-content/60">Organize your multi-destination journey day by day.</p>
      </div>

      <div className="flex flex-col gap-4">
        {trip.stops.map((stop, index) => {
          const isExpanded = expandedStopId === stop.id;
          return (
            <div 
              key={stop.id} 
              className={`collapse collapse-arrow bg-base-100 border border-base-200 rounded-2xl ${draggedIndex === index ? 'opacity-50' : ''}`}
              draggable={!isExpanded}
              onDragStart={(e) => {
                if (isExpanded) {
                  e.preventDefault();
                  return;
                }
                handleDragStart(index);
              }}
              onDragEnter={() => handleDragEnter(index)}
              onDragEnd={handleDragEnd}
              onDragOver={(e) => e.preventDefault()} // Required to allow drop
            >
              <input
                type="checkbox"
                checked={isExpanded}
                onChange={() => setExpandedStopId(isExpanded ? null : stop.id)}
              />
              <div className="collapse-title flex items-center gap-4 p-6 cursor-grab active:cursor-grabbing">
                <DotsSixVertical size={24} weight="bold" className="text-base-content/40 hover:text-base-content/80 transition-colors" />
                <Badge variant="primary">Stop {index + 1}</Badge>
                <h3 className="font-bold text-lg">{stop.place.name}</h3>
              </div>
              <div className="collapse-content px-6 pb-6 pt-0 border-t border-base-200 mt-2 cursor-default">
                <div className="pt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
                  <div className="form-control w-full gap-2">
                    <label className="label py-0">
                      <span className="label-text font-semibold uppercase text-xs tracking-wider">Destination</span>
                    </label>
                    <PlaceAutocomplete
                      value={stop.place.name}
                      onChange={(val) => handleUpdateStopDestinationSearch(stop.id, val)}
                      onSelect={(pred) => handleUpdateStopPlace(stop.id, pred)}
                      placeholder="Search destination..."
                      types="(cities)"
                    />
                  </div>
                  <div className="form-control w-full gap-2">
                    <label className="label py-0">
                      <span className="label-text font-semibold uppercase text-xs tracking-wider">Date</span>
                    </label>
                    <DatePicker
                      selected={stop.arrivalDate ? new Date(stop.arrivalDate) : undefined}
                      onChange={(date: Date | null) => handleUpdateStopDate(stop.id, date)}
                      minDate={trip.startDate ? new Date(trip.startDate) : undefined}
                      maxDate={trip.endDate ? new Date(trip.endDate) : undefined}
                      highlightDates={trip.startDate && trip.endDate ? [{ "trip-range-date": getDatesInRange(trip.startDate, trip.endDate) }] : []}
                      dateFormat="MMM d, yyyy"
                      className="input input-bordered w-full rounded-xl text-sm"
                      placeholderText="Select date"
                    />
                  </div>
                  <Input 
                    type="number" 
                    label="BUDGET (INR)" 
                    placeholder="e.g. 500" 
                    value={stop.budget || ''} 
                    onChange={(e) => handleUpdateStopBudget(stop.id, e.target.value)} 
                  />
                </div>
                
                <div className="mt-6 flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <h4 className="font-semibold text-sm uppercase tracking-wider text-base-content/60">
                      Planned Activities
                    </h4>
                    <div className="flex items-center gap-2">
                      <Button variant="outline" size="sm" onClick={() => handleDeleteStop(stop.id)} className="text-error border-error/30 hover:bg-error hover:text-error-content hover:border-error">
                        <TrashIcon size={16} /> Delete Stop
                      </Button>
                      <Button variant="outline" size="sm" onClick={() => handleAddActivity(stop.id)}>
                        + Add Activity
                      </Button>
                    </div>
                  </div>
                  <div className="bg-base-200 rounded-xl p-4 flex flex-col gap-4">
                    {stop.stopActivities.length === 0 && (
                      <p className="text-sm text-base-content/50 italic">No activities planned yet.</p>
                    )}
                    {stop.stopActivities.length > 0 && (
                      <div className="hidden lg:flex gap-3 px-3 pb-1 text-xs font-semibold text-base-content/50 uppercase tracking-wider">
                        <div className="flex-1">Activity</div>
                        <div className="flex gap-2 w-auto">
                          <div className="w-32 pl-1">Time</div>
                          <div className="w-24 pl-1">Budget</div>
                          <div className="w-8"></div>
                        </div>
                      </div>
                    )}
                    {stop.stopActivities.map(act => (
                      <div key={act.id} className="flex flex-col lg:flex-row gap-3 bg-base-100 p-3 rounded-lg shadow-sm items-start lg:items-center">
                        <div className="flex-1 w-full">
                          <input 
                            type="text"
                            value={act.name}
                            onChange={(e) => handleUpdateActivity(stop.id, act.id, 'name', e.target.value)}
                            className="input input-sm input-ghost w-full font-medium focus:bg-base-200"
                            placeholder="Activity name"
                          />
                        </div>
                        <div className="flex gap-2 w-full lg:w-auto mt-2 lg:mt-0">
                          <DatePicker
                            selected={act.startTime ? new Date(`1970-01-01T${act.startTime}:00`) : null}
                            onChange={(date: Date | null) => {
                              const timeString = date ? `${date.getHours().toString().padStart(2, '0')}:${date.getMinutes().toString().padStart(2, '0')}` : '';
                              handleUpdateActivity(stop.id, act.id, 'startTime', timeString);
                            }}
                            showTimeSelect
                            showTimeSelectOnly
                            timeIntervals={15}
                            timeCaption="Time"
                            dateFormat="h:mm aa"
                            className="input input-sm input-bordered w-32"
                            placeholderText="--:--"
                          />
                          <div className="relative">
                            <span className="absolute left-3 top-1/2 -translate-y-1/2 text-base-content/50 text-sm">$</span>
                            <input 
                              type="number"
                              value={act.estimatedCost || 0}
                              onChange={(e) => handleUpdateActivity(stop.id, act.id, 'estimatedCost', parseFloat(e.target.value) || 0)}
                              className="input input-sm input-bordered w-24 pl-6"
                              placeholder="Cost"
                            />
                          </div>
                          <button 
                            type="button"
                            className="btn btn-sm btn-ghost btn-square text-error ml-auto lg:ml-0"
                            onClick={() => handleDeleteActivity(stop.id, act.id)}
                            title="Delete Activity"
                          >
                            <TrashIcon weight="bold" size={16} />
                          </button>
                        </div>
                      </div>
                    ))}
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="w-full mt-2 border-dashed bg-base-100"
                      onClick={() => handleAddActivity(stop.id)}
                    >
                      + Add Activity
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4">
        <Button variant="primary" size="lg" className="w-full sm:w-auto px-8" onClick={handleAddStop}>
          + ADD ANOTHER STOP
        </Button>
      </div>

      <Modal 
        isOpen={!!deleteStopId} 
        onClose={() => setDeleteStopId(null)} 
        title="Delete Stop"
        size="sm"
      >
        <p className="text-base-content/80 mb-6">
          Are you sure you want to delete this stop? All associated activities and expenses will also be removed.
        </p>
        <div className="flex justify-end gap-3">
          <Button variant="outline" onClick={() => setDeleteStopId(null)}>
            Cancel
          </Button>
          <Button variant="primary" onClick={confirmDeleteStop} className="bg-error hover:bg-error/80 text-error-content border-none">
            Delete
          </Button>
        </div>
      </Modal>
      <div className="fixed bottom-8 right-8 z-50">
        <Button 
          variant="primary" 
          className="shadow-2xl px-8 rounded-full flex items-center gap-2" 
          onClick={handleSave}
          disabled={isSaving}
        >
          {isSaving ? <span className="loading loading-spinner loading-sm" /> : <FloppyDisk size={20} weight="bold" />} 
          {isSaving ? 'Saving...' : 'Save Itinerary'}
        </Button>
      </div>
    </div>
  );
};

export default ItineraryBuilderPage;
