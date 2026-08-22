import React, { useState } from 'react';
import { TrashIcon, DotsSixVertical } from '@phosphor-icons/react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import { mockTokyoTripDetail } from '@/mock/trips';
import { ActivityCategory } from '@/types/models';

// Helper for generating local IDs
const genId = () => Math.random().toString(36).substring(2, 9);

const ItineraryBuilderPage = () => {
  const [trip, setTrip] = useState(() => {
    // Initialize mock Tokyo trip with default budget for stop 1 since it doesn't have one in mock
    const t = { ...mockTokyoTripDetail };
    if (t.stops.length > 0 && typeof t.stops[0].budget === 'undefined') {
      t.stops[0].budget = 1200;
    }
    return t;
  });
  
  const [expandedStopId, setExpandedStopId] = useState<string | null>(trip.stops[0]?.id || null);
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);

  const handleAddStop = () => {
    const newStop = {
      id: `stop-${genId()}`,
      tripId: trip.id,
      placeId: 'new-place',
      place: { name: 'New Destination', country: '', latitude: 0, longitude: 0 },
      arrivalDate: '2024-04-20',
      departureDate: '2024-04-22',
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
    setTrip(prev => ({
      ...prev,
      stops: prev.stops.map(s => s.id === stopId ? { ...s, budget } : s)
    }));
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

    setTrip(prev => ({
      ...prev,
      stops: prev.stops.map(s => {
        if (s.id === stopId) {
          return { ...s, stopActivities: [...s.stopActivities, newActivity] };
        }
        return s;
      })
    }));
  };

  const handleUpdateActivity = (stopId: string, activityId: string, field: string, value: string | number) => {
    setTrip(prev => ({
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
    }));
  };

  const handleDeleteActivity = (stopId: string, activityId: string) => {
    setTrip(prev => ({
      ...prev,
      stops: prev.stops.map(s => {
        if (s.id === stopId) {
          return { ...s, stopActivities: s.stopActivities.filter(a => a.id !== activityId) };
        }
        return s;
      })
    }));
  };

  const handleDragStart = (index: number) => {
    setDraggedIndex(index);
  };

  const handleDragEnter = (index: number) => {
    if (draggedIndex === null || draggedIndex === index) return;
    
    setTrip(prev => {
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

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto px-4 md:px-8 py-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Build Your Itinerary</h1>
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
                type="radio"
                name="stop-accordion"
                checked={isExpanded}
                onChange={() => setExpandedStopId(isExpanded ? null : stop.id)}
              />
              <div className="collapse-title flex items-center gap-4 p-6 cursor-grab active:cursor-grabbing">
                <DotsSixVertical size={24} weight="bold" className="text-base-content/40 hover:text-base-content/80 transition-colors" />
                <Badge variant="primary">Stop {index + 1}</Badge>
                <h3 className="font-bold text-lg">{stop.place.name}</h3>
              </div>
              <div className="collapse-content px-6 pb-6 pt-0 border-t border-base-200 mt-2 cursor-default">
                <div className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="DATE RANGE" value={`${stop.arrivalDate} - ${stop.departureDate}`} readOnly />
                  <Input 
                    label="BUDGET ALLOCATION (USD)" 
                    type="number"
                    value={stop.budget ?? ''} 
                    onChange={(e) => handleUpdateStopBudget(stop.id, e.target.value)} 
                  />
                </div>
                
                <div className="mt-6 flex flex-col gap-3">
                  <div className="flex justify-between items-center">
                    <h4 className="font-semibold text-sm uppercase tracking-wider text-base-content/60">
                      Activities ({stop.stopActivities.length})
                    </h4>
                  </div>
                  <div className="bg-base-200 rounded-xl p-4 flex flex-col gap-4">
                    {stop.stopActivities.length === 0 && (
                      <p className="text-sm text-base-content/50 italic">No activities planned yet.</p>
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
                          <input 
                            type="time"
                            value={act.startTime || ''}
                            onChange={(e) => handleUpdateActivity(stop.id, act.id, 'startTime', e.target.value)}
                            className="input input-sm input-bordered w-32"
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
    </div>
  );
};

export default ItineraryBuilderPage;
