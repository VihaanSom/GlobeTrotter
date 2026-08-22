import { TripListItem, TripDetail, TripStatus, ActivityCategory, ExpenseCategory } from '@/types/models';

export const mockTrips = [
  {
    id: 'trip-1',
    title: 'Grand Tour of Japan',
    startDate: '2024-04-12',
    endDate: '2024-04-26',
    status: TripStatus.ACTIVE,
    stopCount: 4,
    coverImageUrl: 'https://images.unsplash.com/photo-1493976040374-85c8e12f0c0e?q=80&w=600&auto=format&fit=crop',
    createdAt: '2024-01-10T00:00:00.000Z',
    updatedAt: '2024-04-12T00:00:00.000Z',
  },
  {
    id: 'trip-2',
    title: 'Amalfi Coast Getaway',
    startDate: '2024-06-10',
    endDate: '2024-06-18',
    status: TripStatus.PLANNED,
    stopCount: 3,
    coverImageUrl: 'https://images.unsplash.com/photo-1533676802871-efaedc35b8cb?q=80&w=600&auto=format&fit=crop',
    createdAt: '2024-02-15T00:00:00.000Z',
    updatedAt: '2024-02-15T00:00:00.000Z',
  },
  {
    id: 'trip-3',
    title: 'Spring in Paris',
    startDate: '2023-04-05',
    endDate: '2023-04-12',
    status: TripStatus.COMPLETED,
    stopCount: 1,
    coverImageUrl: 'https://images.unsplash.com/photo-1502602898657-3e91760cbb34?q=80&w=600&auto=format&fit=crop',
    createdAt: '2023-01-20T00:00:00.000Z',
    updatedAt: '2023-04-13T00:00:00.000Z',
  },
  {
    id: 'trip-4',
    title: 'Tokyo Neon Lights',
    startDate: '2022-10-15',
    endDate: '2022-10-22',
    status: TripStatus.COMPLETED,
    stopCount: 1,
    coverImageUrl: 'https://images.unsplash.com/photo-1542051842920-87a4a9c680fb?q=80&w=600&auto=format&fit=crop',
    createdAt: '2022-08-10T00:00:00.000Z',
    updatedAt: '2022-10-23T00:00:00.000Z',
  },
  {
    id: 'trip-5',
    title: 'Relaxing in Bali',
    startDate: '2021-12-01',
    endDate: '2021-12-10',
    status: TripStatus.COMPLETED,
    stopCount: 2,
    coverImageUrl: 'https://images.unsplash.com/photo-1537996194471-e657df975ab4?q=80&w=600&auto=format&fit=crop',
    createdAt: '2021-10-05T00:00:00.000Z',
    updatedAt: '2021-12-11T00:00:00.000Z',
  },
  {
    id: 'trip-6',
    title: 'Rajasthan Road Trip',
    startDate: '2024-11-05',
    endDate: '2024-11-20',
    status: TripStatus.DRAFT,
    stopCount: 5,
    coverImageUrl: null,
    createdAt: '2024-03-01T00:00:00.000Z',
    updatedAt: '2024-03-05T00:00:00.000Z',
  }
] as unknown as TripListItem[];

export const mockTokyoTripDetail = {
  id: 'trip-4',
  title: 'Tokyo Adventure',
  description: 'Spring Getaway',
  startDate: '2024-04-12',
  endDate: '2024-04-19',
  status: TripStatus.COMPLETED,
  coverImageUrl: 'https://images.unsplash.com/photo-1542051842920-87a4a9c680fb?q=80&w=1200&auto=format&fit=crop',
  userId: 'user-001',
  createdAt: '2024-01-10T00:00:00.000Z',
  updatedAt: '2024-04-20T00:00:00.000Z',
  totalBudget: 4250,
  currency: 'USD',
  stops: [
    {
      id: 'stop-1',
      tripId: 'trip-4',
      placeId: 'place-tokyo',
      place: { name: 'Tokyo', country: 'Japan', latitude: 35.6762, longitude: 139.6503 },
      arrivalDate: '2024-04-12',
      departureDate: '2024-04-19',
      order: 1,
      createdAt: '2024-01-10T00:00:00.000Z',
      updatedAt: '2024-01-10T00:00:00.000Z',
      stopActivities: [
        { id: 'act-1', stopId: 'stop-1', name: 'Arrival at Narita Airport', startTime: '14:30', category: ActivityCategory.CUSTOM, estimatedCost: 0 },
        { id: 'act-2', stopId: 'stop-1', name: 'Hotel Check-In', startTime: '17:00', category: ActivityCategory.CUSTOM, estimatedCost: 0 },
        { id: 'act-3', stopId: 'stop-1', name: 'Welcome Dinner & Omoide Yokocho', startTime: '19:30', category: ActivityCategory.FOOD, estimatedCost: 50 },
        { id: 'act-4', stopId: 'stop-1', name: 'Senso-ji Temple Exploration', startTime: '09:00', category: ActivityCategory.SIGHTSEEING, estimatedCost: 0, scheduledDate: '2024-04-13' },
        { id: 'act-5', stopId: 'stop-1', name: 'Ueno Park Picnic', startTime: '13:00', category: ActivityCategory.CUSTOM, estimatedCost: 15, scheduledDate: '2024-04-13' }
      ]
    }
  ],
  expenses: [
    { id: 'exp-1', tripId: 'trip-4', category: ExpenseCategory.STAY, description: 'Hotel Gracery Shinjuku', amount: 1650, date: '2024-04-12' },
    { id: 'exp-2', tripId: 'trip-4', category: ExpenseCategory.TRANSPORT, description: 'Flights + JR Pass', amount: 840, date: '2024-04-12' },
    { id: 'exp-3', tripId: 'trip-4', category: ExpenseCategory.FOOD, description: 'Dining budget', amount: 680, date: '2024-04-12' },
    { id: 'exp-4', tripId: 'trip-4', category: ExpenseCategory.ACTIVITY, description: 'Entrance fees', amount: 450, date: '2024-04-12' },
    { id: 'exp-5', tripId: 'trip-4', category: ExpenseCategory.OTHER, description: 'Shopping', amount: 180, date: '2024-04-12' }
  ]
} as unknown as TripDetail;
