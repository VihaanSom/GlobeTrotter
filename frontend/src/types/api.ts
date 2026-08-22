export interface ApiResponse<T> {
  success: true;
  data: T;
  meta?: PaginationMeta;
}

export interface ApiError {
  success: false;
  message: string;
  errors?: string[];
}

export interface PaginationMeta {
  page: number;
  limit: number;
  total: number;
}

export interface LoginRequest {
  email: string;
  password: string;
}

export interface SignupRequest {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}

export interface AuthResponse {
  accessToken: string;
  refreshToken: string;
  user: import('./models').User;
}

export interface TokenRefreshResponse {
  accessToken: string;
  refreshToken: string;
}

export interface CreateTripRequest {
  title: string;
  description?: string;
  startDate: string;
  endDate: string;
  totalBudget?: number;
  currency?: string;
  coverImageUrl?: string;
}

export interface UpdateTripRequest extends Partial<CreateTripRequest> {}

export interface CreateStopRequest {
  googlePlaceId: string;
  arrivalDate: string;
  departureDate: string;
  notes?: string;
}

export interface UpdateStopRequest {
  arrivalDate?: string;
  departureDate?: string;
  notes?: string;
}

export interface CreateActivityRequest {
  googlePlaceId?: string;
  name: string;
  category: import('./enums').ActivityCategory;
  scheduledDate: string;
  startTime?: string;
  endTime?: string;
  estimatedCost?: number;
  notes?: string;
}

export interface UpdateActivityRequest extends Partial<Omit<CreateActivityRequest, 'googlePlaceId'>> {}

export interface CreateExpenseRequest {
  stopId?: string;
  category: import('./enums').ExpenseCategory;
  description: string;
  amount: number;
  currency?: string;
  date: string;
}

export interface UpdateExpenseRequest extends Partial<CreateExpenseRequest> {}

export interface CreateShareRequest {
  email: string;
  permission: import('./enums').SharePermission;
}

export interface TripQueryParams {
  page?: number;
  limit?: number;
  status?: import('./enums').TripStatus;
  search?: string;
  sortBy?: 'createdAt' | 'startDate' | 'title';
  sortOrder?: 'asc' | 'desc';
}
