import { create } from 'zustand';
import { User, Role } from '@/types/models';
import { authService, AuthData } from '@/services/authService';

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  isInitialized: boolean;

  initializeAuth: () => Promise<void>;
  login: (authData: AuthData) => void;
  logout: () => void;
  updateUser: (partial: Partial<User>) => void;
  setTokens: (access: string, refresh: string) => void;
}

const getStoredToken = (key: string): string | null => {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
};

const _storedAccessToken = getStoredToken('accessToken');
const _storedRefreshToken = getStoredToken('refreshToken');

export const useAuthStore = create<AuthState>((set, get) => ({
  user: null,
  accessToken: _storedAccessToken,
  refreshToken: _storedRefreshToken,
  isAuthenticated: !!_storedAccessToken,
  isLoading: false,
  isInitialized: false,

  initializeAuth: async () => {
    const token = get().accessToken;
    if (!token) {
      set({ isInitialized: true, isAuthenticated: false, user: null });
      return;
    }

    set({ isLoading: true });
    try {
      const currentUser = await authService.me();
      set({
        user: currentUser,
        isAuthenticated: true,
        isLoading: false,
        isInitialized: true,
      });
    } catch (err) {
      // If fetching user profile fails (e.g. invalid or expired token), clear session
      localStorage.removeItem('accessToken');
      localStorage.removeItem('refreshToken');
      set({
        user: null,
        accessToken: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
        isInitialized: true,
      });
    }
  },

  login: (authData: AuthData) => {
    localStorage.setItem('accessToken', authData.accessToken);
    localStorage.setItem('refreshToken', authData.refreshToken);
    set({
      user: authData.user,
      accessToken: authData.accessToken,
      refreshToken: authData.refreshToken,
      isAuthenticated: true,
      isLoading: false,
      isInitialized: true,
    });
  },

  logout: () => {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    set({
      user: null,
      accessToken: null,
      refreshToken: null,
      isAuthenticated: false,
      isLoading: false,
      isInitialized: true,
    });
  },

  updateUser: (partial: Partial<User>) =>
    set((state) => ({
      user: state.user ? { ...state.user, ...partial } : null,
    })),

  setTokens: (access: string, refresh: string) => {
    localStorage.setItem('accessToken', access);
    localStorage.setItem('refreshToken', refresh);
    set({ accessToken: access, refreshToken: refresh, isAuthenticated: true });
  },
}));

// Listen for global unauthorized events to trigger clean logout
if (typeof window !== 'undefined') {
  window.addEventListener('auth:unauthorized', () => {
    useAuthStore.getState().logout();
  });

  // Automatically initialize auth session on page load
  useAuthStore.getState().initializeAuth();
}
