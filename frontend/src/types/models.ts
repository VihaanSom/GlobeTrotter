import {
  Role, TripVisibility, TripStatus,
  ActivityCategory, ExpenseCategory, SharePermission,
} from './enums';
export * from './enums';

export interface User {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  avatarUrl: string | null;
  role: Role;
  createdAt: string;
  updatedAt: string;
}

export interface Place {
  id: string;
  googlePlaceId: string;
  name: string;
  formattedAddress?: string;
  city?: string;
  country?: string;
  latitude: number;
  longitude: number;
  photoRef: string | null;
  types: string[];
  rating: number | null;
  priceLevel: number | null;
  cachedAt: string;
}

export interface Trip {
  id: string;
  userId: string;
  title: string;
  description: string | null;
  coverImageUrl: string | null;
  startDate: string;
  endDate: string;
  totalBudget: number | null;
  currency: string;
  visibility: TripVisibility;
  shareSlug: string;
  status: TripStatus;
  createdAt: string;
  updatedAt: string;
}

export interface TripDetail extends Trip {
  stops: StopWithActivities[];
  expenses: Expense[];
  user?: Pick<User, 'id' | 'firstName' | 'lastName' | 'email' | 'avatarUrl'> | null;
}

export interface TripListItem extends Omit<Trip, 'userId' | 'shareSlug'> {
  stopCount: number;
}

export interface Stop {
  id: string;
  tripId: string;
  placeId: string;
  place: Place;
  arrivalDate: string;
  departureDate: string;
  sortOrder: number;
  budget?: number;
  notes: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface StopWithActivities extends Stop {
  stopActivities: StopActivity[];
}

export interface StopActivity {
  id: string;
  stopId: string;
  placeId: string | null;
  place?: Pick<Place, 'name' | 'googlePlaceId' | 'rating' | 'photoRef'>;
  name: string;
  category: ActivityCategory;
  description: string | null;
  scheduledDate: string;
  startTime: string | null;
  endTime: string | null;
  estimatedCost: number;
  notes: string | null;
}

export interface Expense {
  id: string;
  tripId: string;
  stopId: string | null;
  category: ExpenseCategory;
  description: string;
  amount: number;
  currency: string;
  date: string;
  createdAt: string;
  updatedAt: string;
  stop?: {
    id?: string;
    place?: Pick<Place, 'name' | 'country'>;
  } | null;
}

export interface TripShare {
  id: string;
  tripId: string;
  sharedWithUserId: string;
  sharedWithUser: Pick<User, 'id' | 'firstName' | 'lastName' | 'email'>;
  permission: SharePermission;
  createdAt: string;
}

export interface SharedTripListItem {
  id: string;
  permission: SharePermission;
  trip: TripListItem & {
    owner: Pick<User, 'id' | 'firstName' | 'lastName'>;
  };
}

export interface SavedPlace {
  id: string;
  placeId: string;
  place: Pick<Place, 'name' | 'country' | 'photoRef' | 'rating'>;
  createdAt: string;
}

export interface PlacePrediction {
  googlePlaceId: string;
  description: string;
  mainText: string;
  secondaryText: string;
}

export interface BudgetSummary {
  totalBudget: number;
  totalEstimatedCost: number;
  isOverBudget: boolean;
  overBudgetAmount: number;
  currency: string;
  breakdown: Record<ExpenseCategory, number>;
  perDay: Array<{
    date: string;
    activities: number;
    expenses: number;
    total: number;
  }>;
}

export interface AdminAnalytics {
  totalUsers: number;
  totalTrips: number;
  tripsLast30Days: number;
  avgTripsPerUser: number;
  topCities: Array<{ placeId: string; name: string; country: string; usageCount: number }>;
  topActivities: Array<{ name: string; city: string; usageCount: number }>;
  userEngagement: {
    activeUsersLast30Days: number;
    newUsersLast30Days: number;
  };
}

export interface AdminUser {
  id: string;
  email: string;
  firstName: string;
  lastName: string;
  role: Role;
  tripCount: number;
  createdAt: string;
}
