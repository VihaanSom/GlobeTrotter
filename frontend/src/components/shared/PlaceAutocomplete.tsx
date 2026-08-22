import React, { useState, useEffect, useRef } from 'react';
import { MagnifyingGlassIcon, MapPinIcon } from '@phosphor-icons/react';
import { PlacePrediction } from '@/types/models';

interface PlaceAutocompleteProps {
  value: string;
  onChange: (value: string) => void;
  onSelect: (prediction: PlacePrediction) => void;
  placeholder?: string;
  types?: string;
  className?: string;
}

const PlaceAutocomplete: React.FC<PlaceAutocompleteProps> = ({
  value,
  onChange,
  onSelect,
  placeholder = "Search for a place...",
  types,
  className = '',
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [predictions, setPredictions] = useState<PlacePrediction[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Mock API call for autocomplete
  useEffect(() => {
    if (!value || value.length < 2) {
      setPredictions([]);
      setIsLoading(false);
      return;
    }

    // Stale-response guard: if value changes before the async work completes,
    // the cleanup sets `cancelled = true` so we never update with stale data.
    let cancelled = false;

    const fetchPredictions = async () => {
      setIsLoading(true);
      // Mock delay — replace with AbortController-aware fetch in production
      await new Promise(r => setTimeout(r, 400));

      if (cancelled) return; // discard out-of-order responses

      // Mock data
      setPredictions([
        {
          googlePlaceId: '1',
          description: `${value} City Center`,
          mainText: `${value}`,
          secondaryText: 'City Center, Country'
        },
        {
          googlePlaceId: '2',
          description: `${value} International Airport`,
          mainText: `${value} Airport`,
          secondaryText: 'Terminal 1'
        }
      ]);
      setIsOpen(true);
      setIsLoading(false);
    };

    const timeoutId = setTimeout(fetchPredictions, 300);
    return () => {
      clearTimeout(timeoutId);
      cancelled = true;
    };
  }, [value]);

  const handleSelect = (prediction: PlacePrediction) => {
    onChange(prediction.description);
    onSelect(prediction);
    setIsOpen(false);
  };

  return (
    <div className={`relative w-full ${className}`} ref={dropdownRef}>
      <div className="relative flex items-center">
        <div className="absolute left-4 text-base-content/50">
          <MagnifyingGlassIcon weight="duotone" size={20} />
        </div>
        <input
          type="text"
          value={value}
          onChange={(e) => onChange(e.target.value)}
          onFocus={() => predictions.length > 0 && setIsOpen(true)}
          placeholder={placeholder}
          className="input input-bordered rounded-xl w-full pl-11 h-12 text-sm"
        />
        {isLoading && (
          <div className="absolute right-4">
            <span className="loading loading-spinner loading-sm text-base-content/30"></span>
          </div>
        )}
      </div>

      {isOpen && predictions.length > 0 && (
        <ul className="absolute z-50 w-full mt-2 bg-base-100 border border-base-200 shadow-lg rounded-xl max-h-60 overflow-y-auto">
          {predictions.map((p) => (
            <li 
              key={p.googlePlaceId}
              onClick={() => handleSelect(p)}
              className="px-4 py-3 hover:bg-base-200 cursor-pointer flex gap-3 items-center border-b border-base-100/50 last:border-0"
            >
              <div className="bg-base-200 p-2 rounded-full text-base-content/60">
                <MapPinIcon weight="duotone" size={16} />
              </div>
              <div className="flex flex-col">
                <span className="text-sm font-semibold">{p.mainText}</span>
                <span className="text-xs text-base-content/60">{p.secondaryText}</span>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

export default PlaceAutocomplete;
