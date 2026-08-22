import React, { useState, useEffect, useDeferredValue, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { CaretLeftIcon, CaretRightIcon, CalendarDotsIcon, CompassIcon } from '@phosphor-icons/react';
import SearchWithFilters from '@/components/shared/SearchWithFilters';
import { generateCalendarGrid } from '@/lib/calendarUtils';
import { tripService } from '@/services/tripService';
import { TripListItem } from '@/types/models';
import { mockTrips } from '@/mock/trips';
import Button from '@/components/ui/Button';

const months = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
];

export const CalendarViewPage: React.FC = () => {
  const navigate = useNavigate();
  const today = new Date();

  const [currentYear, setCurrentYear] = useState<number>(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState<number>(today.getMonth()); // 0-indexed
  const [searchValue, setSearchValue] = useState<string>('');
  const [trips, setTrips] = useState<TripListItem[]>([]);
  const [loading, setLoading] = useState<boolean>(true);

  // Defer search input so grid doesn't re-render heavily on every keystroke
  const deferredSearch = useDeferredValue(searchValue);

  useEffect(() => {
    fetchTrips();
  }, []);

  const fetchTrips = async () => {
    try {
      setLoading(true);
      const res = await tripService.getAll();
      const tripList = Array.isArray(res) ? res : ((res as any)?.data || []);
      if (tripList.length > 0) {
        setTrips(tripList);
      } else {
        setTrips(mockTrips);
      }
    } catch (err) {
      console.warn('Failed to load trips for calendar, using fallback:', err);
      setTrips(mockTrips);
    } finally {
      setLoading(false);
    }
  };

  const filteredTrips = useMemo(() => {
    if (!deferredSearch.trim()) return trips;
    const q = deferredSearch.toLowerCase();
    return trips.filter((t) => t.title.toLowerCase().includes(q));
  }, [trips, deferredSearch]);

  const weeks = useMemo(() => {
    return generateCalendarGrid(currentYear, currentMonth, filteredTrips);
  }, [currentYear, currentMonth, filteredTrips]);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear((y) => y - 1);
    } else {
      setCurrentMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear((y) => y + 1);
    } else {
      setCurrentMonth((m) => m + 1);
    }
  };

  const handleToday = () => {
    setCurrentYear(today.getFullYear());
    setCurrentMonth(today.getMonth());
  };

  return (
    <div className="flex flex-col gap-6 max-w-screen-xl mx-auto px-4 md:px-8 py-8 h-[calc(100vh-4rem)]">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-extrabold text-base-content tracking-tight">Calendar View</h1>
          <p className="text-xs text-base-content/60 mt-1">
            Keep track of your scheduled trips, multi-day itineraries, and destination timelines.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Button variant="ghost" size="sm" onClick={handleToday} className="text-xs font-bold">
            Today
          </Button>

          <div className="flex items-center gap-2 bg-base-100 border border-base-200 rounded-full px-2 py-1 shadow-xs">
            <button onClick={handlePrevMonth} className="btn btn-circle btn-sm btn-ghost" title="Previous Month">
              <CaretLeftIcon weight="bold" size={16} />
            </button>
            <span className="text-base font-bold min-w-[150px] text-center text-base-content">
              {months[currentMonth]} {currentYear}
            </span>
            <button onClick={handleNextMonth} className="btn btn-circle btn-sm btn-ghost" title="Next Month">
              <CaretRightIcon weight="bold" size={16} />
            </button>
          </div>
        </div>
      </div>

      <SearchWithFilters
        searchPlaceholder="Search trips by destination or date..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
      />

      {/* Calendar Grid Container */}
      <div className="flex-1 bg-base-100 border border-base-200 rounded-3xl overflow-hidden flex flex-col shadow-xs">
        {/* Days Header */}
        <div className="grid grid-cols-7 border-b border-base-200 bg-base-200/40">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map((day) => (
            <div
              key={day}
              className="text-center font-bold text-xs py-3 text-base-content/60 uppercase tracking-wider"
            >
              {day}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="flex-1 grid grid-rows-5 lg:grid-rows-auto overflow-y-auto">
          {weeks.map((week, wIdx) => (
            <div
              key={wIdx}
              className="grid grid-cols-7 border-b border-base-200 last:border-0 relative min-h-[110px]"
            >
              {week.map((day, dIdx) => {
                const isCurrentDay =
                  day.date.getDate() === today.getDate() &&
                  day.date.getMonth() === today.getMonth() &&
                  day.date.getFullYear() === today.getFullYear();

                return (
                  <div
                    key={dIdx}
                    className={`border-r border-base-200 last:border-0 p-2.5 relative ${
                      !day.isCurrentMonth ? 'bg-base-200/20' : ''
                    }`}
                  >
                    <span
                      className={`text-xs font-bold inline-flex items-center justify-center w-6 h-6 rounded-full ${
                        isCurrentDay
                          ? 'bg-primary text-white shadow-xs'
                          : day.isWeekend
                          ? 'text-primary'
                          : 'text-base-content'
                      } ${!day.isCurrentMonth ? 'opacity-30' : ''}`}
                    >
                      {day.date.getDate()}
                    </span>
                  </div>
                );
              })}

              {/* Trip Bars Overlay */}
              {week.map((day, dIdx) =>
                day.tripBars.map((bar, bIdx) => (
                  <div
                    key={`${bar.tripId}-${dIdx}-${bIdx}`}
                    onClick={() => navigate(`/trips/${bar.tripId}`)}
                    className={`absolute h-7 mt-8 ${bar.color} text-white flex items-center px-3 z-10 shadow-xs cursor-pointer hover:opacity-90 transition-opacity
                      ${bar.isStart ? 'rounded-l-full ml-1.5' : ''} 
                      ${bar.isEnd ? 'rounded-r-full mr-1.5' : ''}
                    `}
                    style={{
                      left: `calc(${(bar.startOffset / 7) * 100}%)`,
                      width: `calc(${(bar.spanDays / 7) * 100}%)`,
                      top: `${bIdx * 34}px`,
                    }}
                    title={`${bar.title} (${bar.duration} Days)`}
                  >
                    <span className="text-xs font-bold truncate flex items-center gap-1.5">
                      <CompassIcon size={14} weight="bold" />
                      {bar.title} · {bar.duration}d
                    </span>
                  </div>
                ))
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default CalendarViewPage;
