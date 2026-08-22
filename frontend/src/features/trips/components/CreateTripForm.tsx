import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import PlaceAutocomplete from '@/components/shared/PlaceAutocomplete';
import Button from '@/components/ui/Button';
import { PlacePrediction } from '@/types/models';
import { CreateTripRequest } from '@/types/api';
import { placesService } from '@/services/placesService';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format } from 'date-fns';

interface CreateTripFormProps {
  onSubmit: (data: CreateTripRequest & { destination?: PlacePrediction; totalBudget?: number; currency?: string }) => void;
  onDestinationChange?: (dest: PlacePrediction | null) => void;
  isLoading?: boolean;
}

export const CreateTripForm: React.FC<CreateTripFormProps> = ({ onSubmit, onDestinationChange, isLoading }) => {
  const [searchParams] = useSearchParams();
  const [destination, setDestination] = useState<PlacePrediction | null>(null);
  const [searchValue, setSearchValue] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);
  const [totalBudget, setTotalBudget] = useState<string>('50000');
  const [currency, setCurrency] = useState<string>('INR');

  // Pre-fill destination from URL query parameters (e.g. from Explore Page regional cards)
  useEffect(() => {
    const destParam = searchParams.get('destination');
    const countryParam = searchParams.get('country');

    if (destParam) {
      const displayLabel = countryParam ? `${destParam}, ${countryParam}` : destParam;
      setSearchValue(displayLabel);

      placesService
        .autocomplete(destParam, '(cities)')
        .then((predictions) => {
          if (predictions && predictions.length > 0) {
            setDestination(predictions[0]);
            setSearchValue(predictions[0].description);
            onDestinationChange?.(predictions[0]);
          } else {
            const fallbackPrediction: PlacePrediction = {
              googlePlaceId: `place_${destParam.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
              mainText: destParam,
              secondaryText: countryParam || 'Popular Destination',
              description: displayLabel,
            };
            setDestination(fallbackPrediction);
            onDestinationChange?.(fallbackPrediction);
          }
        })
        .catch(() => {
          const fallbackPrediction: PlacePrediction = {
            googlePlaceId: `place_${destParam.toLowerCase().replace(/[^a-z0-9]/g, '_')}`,
            mainText: destParam,
            secondaryText: countryParam || 'Popular Destination',
            description: displayLabel,
          };
          setDestination(fallbackPrediction);
          onDestinationChange?.(fallbackPrediction);
        });
    }
  }, [searchParams]);

  const handleSelectDestination = (pred: PlacePrediction) => {
    setDestination(pred);
    onDestinationChange?.(pred);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (destination && startDate && endDate) {
      const budgetNum = parseFloat(totalBudget);
      onSubmit({
        title: `Trip to ${destination.mainText}`,
        startDate: format(startDate, 'yyyy-MM-dd'),
        endDate: format(endDate, 'yyyy-MM-dd'),
        totalBudget: !isNaN(budgetNum) && budgetNum >= 0 ? budgetNum : undefined,
        currency,
        destination,
      } as any);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="flex flex-col gap-6 p-8">
      <div>
        <h2 className="text-2xl font-bold mb-6">Plan a New Trip</h2>
        <div className="form-control w-full gap-2">
          <label className="label">
            <span className="label-text font-semibold uppercase text-xs tracking-wider">Destination</span>
          </label>
          <PlaceAutocomplete
            value={searchValue}
            onChange={setSearchValue}
            onSelect={handleSelectDestination}
            placeholder="Where do you want to go?"
            types="(cities)"
          />
        </div>
      </div>

      <div className="grid grid-cols-2 gap-4">
        <div className="form-control w-full gap-2">
          <label className="label">
            <span className="label-text font-semibold uppercase text-xs tracking-wider">Start Date</span>
          </label>
          <DatePicker
            selected={startDate}
            onChange={(date: Date | null) => setStartDate(date)}
            selectsStart
            startDate={startDate ?? undefined}
            endDate={endDate ?? undefined}
            placeholderText="Select start date"
            className="input input-bordered w-full rounded-xl"
            dateFormat="MMM d, yyyy"
            required
          />
        </div>
        <div className="form-control w-full gap-2">
          <label className="label">
            <span className="label-text font-semibold uppercase text-xs tracking-wider">End Date</span>
          </label>
          <DatePicker
            selected={endDate}
            onChange={(date: Date | null) => setEndDate(date)}
            selectsEnd
            startDate={startDate ?? undefined}
            endDate={endDate ?? undefined}
            minDate={startDate ?? undefined}
            placeholderText="Select end date"
            className="input input-bordered w-full rounded-xl"
            dateFormat="MMM d, yyyy"
            required
          />
        </div>
      </div>

      {/* Budget & Currency Inputs */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="form-control sm:col-span-2 gap-2">
          <label className="label">
            <span className="label-text font-semibold uppercase text-xs tracking-wider">
              Total Trip Budget
            </span>
          </label>
          <input
            type="number"
            min="0"
            step="100"
            placeholder="e.g. 50000"
            className="input input-bordered w-full rounded-xl font-bold"
            value={totalBudget}
            onChange={(e) => setTotalBudget(e.target.value)}
          />
        </div>

        <div className="form-control gap-2">
          <label className="label">
            <span className="label-text font-semibold uppercase text-xs tracking-wider">Currency</span>
          </label>
          <select
            className="select select-bordered w-full rounded-xl font-bold"
            value={currency}
            onChange={(e) => setCurrency(e.target.value)}
          >
            <option value="INR">INR (₹)</option>
            <option value="USD">USD ($)</option>
            <option value="EUR">EUR (€)</option>
            <option value="GBP">GBP (£)</option>
            <option value="JPY">JPY (¥)</option>
          </select>
        </div>
      </div>

      <div className="mt-4">
        <Button
          type="submit"
          variant="primary"
          size="lg"
          className="w-full text-sm tracking-wider uppercase font-bold rounded-2xl shadow-md"
          disabled={!destination || !startDate || !endDate}
          isLoading={isLoading}
        >
          Generate Complete Plan →
        </Button>
      </div>
    </form>
  );
};

export default CreateTripForm;
