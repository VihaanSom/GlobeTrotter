import React, { useState } from 'react';
import PlaceAutocomplete from '@/components/shared/PlaceAutocomplete';
import Button from '@/components/ui/Button';
import { PlacePrediction } from '@/types/models';
import { CreateTripRequest } from '@/types/api';
import DatePicker from 'react-datepicker';
import 'react-datepicker/dist/react-datepicker.css';
import { format } from 'date-fns';

interface CreateTripFormProps {
  onSubmit: (data: CreateTripRequest) => void;
  isLoading?: boolean;
}

const CreateTripForm: React.FC<CreateTripFormProps> = ({ onSubmit, isLoading }) => {
  const [destination, setDestination] = useState<PlacePrediction | null>(null);
  const [searchValue, setSearchValue] = useState('');
  const [startDate, setStartDate] = useState<Date | null>(null);
  const [endDate, setEndDate] = useState<Date | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (destination && startDate && endDate) {
      onSubmit({
        title: `Trip to ${destination.mainText}`,
        startDate: format(startDate, 'yyyy-MM-dd'),
        endDate: format(endDate, 'yyyy-MM-dd'),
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
            onSelect={setDestination}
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

      <div className="mt-8">
        <Button 
          type="submit" 
          variant="primary" 
          size="lg" 
          className="w-full text-sm tracking-wider uppercase font-bold"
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
