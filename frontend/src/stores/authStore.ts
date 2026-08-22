import { create } from 'zustand';
import { User, Role } from '@/types/models';

interface AuthResponse {
  user: User;
  accessToken: string;
  refreshToken: string;
}

interface AuthState {
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  isAuthenticated: boolean;

  login: (response: AuthResponse) => void;
  logout: () => void;
  updateUser: (partial: Partial<User>) => void;
  setTokens: (access: string, refresh: string) => void;
}

const getStoredToken = (key: string) => {
  try {
    return localStorage.getItem(key);
  } catch (e) {
    return null;
  }
};

// Cache tokens once at module init — avoids 3 separate synchronous localStorage reads
const _storedAccessToken  = getStoredToken('accessToken');
const _storedRefreshToken = getStoredToken('refreshToken');

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  accessToken: _storedAccessToken,
  refreshToken: _storedRefreshToken,
  isAuthenticated: !!_storedAccessToken,

  login: (response) => {
    localStorage.setItem('accessToken', response.accessToken);
    localStorage.setItem('refreshToken', response.refreshToken);
    set({
      user: response.user,
      accessToken: response.accessToken,
      refreshToken: response.refreshToken,
      isAuthenticated: true,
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
    });
  },

  updateUser: (partial) => set((state) => ({
    user: state.user ? { ...state.user, ...partial } : null
  })),

  setTokens: (access, refresh) => {
    localStorage.setItem('accessToken', access);
    localStorage.setItem('refreshToken', refresh);
    set({ accessToken: access, refreshToken: refresh });
  }
}));
