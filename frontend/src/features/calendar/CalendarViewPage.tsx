import React, { useState, useDeferredValue, useMemo } from 'react';
import { CaretLeftIcon, CaretRightIcon } from '@phosphor-icons/react';
import SearchWithFilters from '@/components/shared/SearchWithFilters';
import { generateCalendarGrid } from '@/lib/calendarUtils';
import { mockTrips } from '@/mock/trips';

const months = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December'];

const CalendarViewPage = () => {
  const [currentYear, setCurrentYear] = useState(2024);
  const [currentMonth, setCurrentMonth] = useState(3); // April (0-indexed)
  const [searchValue, setSearchValue] = useState('');
  // Defer search input so grid doesn't re-render on every keystroke
  const deferredSearch = useDeferredValue(searchValue);

  const weeks = useMemo(() => {
    // Filter by deferredSearch when real data arrives; mock trips are static for now
    const filtered = deferredSearch
      ? mockTrips.filter(t => t.title.toLowerCase().includes(deferredSearch.toLowerCase()))
      : mockTrips;
    return generateCalendarGrid(currentYear, currentMonth, filtered);
  }, [currentYear, currentMonth, deferredSearch]);

  const handlePrevMonth = () => {
    if (currentMonth === 0) {
      setCurrentMonth(11);
      setCurrentYear(y => y - 1);
    } else {
      setCurrentMonth(m => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (currentMonth === 11) {
      setCurrentMonth(0);
      setCurrentYear(y => y + 1);
    } else {
      setCurrentMonth(m => m + 1);
    }
  };

  return (
    <div className="flex flex-col gap-6 max-w-screen-xl mx-auto px-4 md:px-8 py-8 h-[calc(100vh-4rem)]">
      {/* Header Row */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold">Calendar View</h1>
          <p className="text-base-content/60">Keep track of your scheduled flights and itineraries.</p>
        </div>
        <div className="flex items-center gap-4 bg-base-100 border border-base-200 rounded-full px-2 py-1 shadow-sm">
          <button onClick={handlePrevMonth} className="btn btn-circle btn-sm btn-ghost">
            <CaretLeftIcon weight="bold" />
          </button>
          <span className="text-xl font-bold min-w-[140px] text-center">
            {months[currentMonth]} {currentYear}
          </span>
          <button onClick={handleNextMonth} className="btn btn-circle btn-sm btn-ghost">
            <CaretRightIcon weight="bold" />
          </button>
        </div>
      </div>

      <SearchWithFilters 
        searchPlaceholder="Search trips by destination or date..."
        searchValue={searchValue}
        onSearchChange={setSearchValue}
      />

      {/* Calendar Grid */}
      <div className="flex-1 bg-base-100 border border-base-200 rounded-2xl overflow-hidden flex flex-col shadow-sm">
        {/* Days Header */}
        <div className="grid grid-cols-7 border-b border-base-200 bg-base-200/50">
          {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(day => (
            <div key={day} className="text-center font-semibold text-sm py-3 text-base-content/70 uppercase tracking-wider">
              {day}
            </div>
          ))}
        </div>

        {/* Days Grid */}
        <div className="flex-1 grid grid-rows-5 lg:grid-rows-auto">
          {weeks.map((week, wIdx) => (
            <div key={wIdx} className="grid grid-cols-7 border-b border-base-200 last:border-0 relative min-h-[120px]">
              {week.map((day, dIdx) => (
                <div key={dIdx} className={`border-r border-base-200 last:border-0 p-2 relative ${!day.isCurrentMonth ? 'bg-base-200/30' : ''}`}>
                  <span className={`text-sm font-semibold ${day.isWeekend ? 'text-primary' : 'text-base-content'} ${!day.isCurrentMonth ? 'opacity-30' : ''}`}>
                    {day.date.getDate()}
                  </span>
                </div>
              ))}
              
              {/* Trip Bars Overlay (Absolute positioned relative to row) */}
              {week.map((day, dIdx) => 
                day.tripBars.map((bar, bIdx) => (
                  <div
                    key={`${bar.tripId}-${dIdx}-${bIdx}`}
                    className={`absolute h-6 mt-8 ${bar.color} flex items-center px-3 z-10 shadow-sm
                      ${bar.isStart ? 'rounded-l-full ml-2' : ''} 
                      ${bar.isEnd ? 'rounded-r-full mr-2' : ''}
                    `}
                    style={{
                      left: `calc(${(bar.startOffset / 7) * 100}%)`,
                      width: `calc(${(bar.spanDays / 7) * 100}%)`,
                      top: `${bIdx * 32}px` // stack multiple bars vertically
                    }}
                  >
                    <span className="text-xs text-white font-bold truncate">
                      {bar.title} · {bar.duration} Days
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
