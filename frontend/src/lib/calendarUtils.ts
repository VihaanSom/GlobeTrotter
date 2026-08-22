
import { startOfMonth, endOfMonth, eachDayOfInterval, getDay, isSameDay, addDays, subDays, differenceInCalendarDays } from 'date-fns';
import { TripListItem } from '@/types/models';

export interface TripBarData {
  tripId: string;
  title: string;
  duration: number;
  color: string;
  startOffset: number;
  spanDays: number;
  isStart: boolean;
  isEnd: boolean;
}

const colors = ['bg-primary', 'bg-error', 'bg-warning', 'bg-info', 'bg-success'];

export const generateCalendarGrid = (year: number, month: number, trips: TripListItem[]) => {
  const startDate = new Date(year, month, 1);
  const endDate = endOfMonth(startDate);
  
  // Calculate padding days for first week (Sunday = 0)
  const firstDayOfWeek = getDay(startDate);
  const paddingStart = subDays(startDate, firstDayOfWeek);
  
  // Calculate padding days for last week
  const lastDayOfWeek = getDay(endDate);
  const paddingEnd = addDays(endDate, 6 - lastDayOfWeek);
  
  const allDays = eachDayOfInterval({ start: paddingStart, end: paddingEnd });
  
  // Create a 2D array of weeks
  const weeks: Array<Array<{ date: Date; isCurrentMonth: boolean; isWeekend: boolean; tripBars: TripBarData[] }>> = [];
  
  // Typed to match `weeks` element type — avoids `any[]`
  let currentWeek: Array<{ date: Date; isCurrentMonth: boolean; isWeekend: boolean; tripBars: TripBarData[] }> = [];
  allDays.forEach((date) => {
    const isCurrentMonth = date.getMonth() === month;
    // Cache the day-of-week once per iteration (avoids calling getDay twice)
    const dayOfWeek = getDay(date);
    const isWeekend = dayOfWeek === 0 || dayOfWeek === 6;
    
    currentWeek.push({
      date,
      isCurrentMonth,
      isWeekend,
      tripBars: []
    });
    
    if (currentWeek.length === 7) {
      weeks.push(currentWeek);
      currentWeek = [];
    }
  });

  // Calculate trip bars for each week
  trips.forEach((trip, index) => {
    const tripStart = new Date(trip.startDate);
    const tripEnd = new Date(trip.endDate);
    const color = colors[index % colors.length];
    
    weeks.forEach((week) => {
      // Check if trip intersects this week
      const weekStart = week[0].date;
      const weekEnd = week[6].date;
      
      if (tripStart <= weekEnd && tripEnd >= weekStart) {
        // Find start index in this week (0-6)
        let startIdx = 0;
        let isStart = false;
        
        for (let i = 0; i < 7; i++) {
          if (isSameDay(week[i].date, tripStart)) {
            startIdx = i;
            isStart = true;
            break;
          } else if (week[i].date > tripStart) {
            startIdx = 0;
            break;
          }
        }
        
        // Find end index in this week (0-6)
        let endIdx = 6;
        let isEnd = false;
        
        for (let i = 6; i >= 0; i--) {
          if (isSameDay(week[i].date, tripEnd)) {
            endIdx = i;
            isEnd = true;
            break;
          } else if (week[i].date < tripEnd) {
            endIdx = 6;
            break;
          }
        }
        
        const spanDays = endIdx - startIdx + 1;
        // differenceInCalendarDays is DST-safe (avoids raw millisecond math breaking on DST boundaries)
        const duration = differenceInCalendarDays(tripEnd, tripStart) + 1;
        
        // Add bar to the start day of the span
        week[startIdx].tripBars.push({
          tripId: trip.id,
          title: trip.title,
          duration,
          color,
          startOffset: startIdx,
          spanDays,
          isStart,
          isEnd
        });
      }
    });
  });

  return weeks;
};
