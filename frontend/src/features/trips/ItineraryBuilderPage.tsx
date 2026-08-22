import React, { useState } from 'react';
import { CaretUpIcon, CaretDownIcon } from '@phosphor-icons/react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Badge from '@/components/ui/Badge';
import { mockTokyoTripDetail } from '@/mock/trips';

const ItineraryBuilderPage = () => {
  const [expandedStopId, setExpandedStopId] = useState<string | null>('stop-1');
  const stops = mockTokyoTripDetail.stops;

  return (
    <div className="flex flex-col gap-8 max-w-4xl mx-auto px-4 md:px-8 py-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Build Your Itinerary</h1>
        <p className="text-base-content/60">Organize your multi-destination journey day by day.</p>
      </div>

      <div className="flex flex-col gap-4">
        {stops.map((stop, index) => {
          const isExpanded = expandedStopId === stop.id;
          return (
            <div key={stop.id} className="collapse collapse-arrow bg-base-100 border border-base-200 rounded-2xl">
              <input
                type="radio"
                name="stop-accordion"
                checked={isExpanded}
                onChange={() => setExpandedStopId(isExpanded ? null : stop.id)}
              />
              <div className="collapse-title flex items-center gap-4 p-6">
                <Badge variant="primary">Stop {index + 1}</Badge>
                <h3 className="font-bold text-lg">{stop.place.name}</h3>
              </div>
              <div className="collapse-content px-6 pb-6 pt-0 border-t border-base-200 mt-2">
                <div className="pt-6 grid grid-cols-1 md:grid-cols-2 gap-4">
                  <Input label="DATE RANGE" value={`${stop.arrivalDate} - ${stop.departureDate}`} readOnly />
                  <Input label="BUDGET ALLOCATION" value="$1,200 USD" readOnly />
                </div>
                
                <div className="mt-6 flex flex-col gap-3">
                  <h4 className="font-semibold text-sm uppercase tracking-wider text-base-content/60">Activities ({stop.stopActivities.length})</h4>
                  <div className="bg-base-200 rounded-xl p-4 flex flex-col gap-2">
                    {stop.stopActivities.map(act => (
                      <div key={act.id} className="flex justify-between items-center text-sm">
                        <span className="font-medium">{act.name}</span>
                        <span className="text-base-content/60">{act.startTime}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      <div className="mt-4">
        <Button variant="primary" size="lg" className="w-full sm:w-auto px-8">+ ADD ANOTHER STOP</Button>
      </div>
    </div>
  );
};

export default ItineraryBuilderPage;
