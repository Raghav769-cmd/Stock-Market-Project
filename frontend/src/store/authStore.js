// src/store/authStore.js
import { create } from 'zustand';
import { getToken, getUser, setToken, setRefreshToken, setUser, clearAuth } from '../utils/storage';

export const useAuthStore = create((set) => ({
  user: getUser(),
  token: getToken(),
  isAuthenticated: !!getToken(),
  isLoading: false,
  error: null,

  // Set user and tokens
  setAuth: (user, token, refreshToken) => {
    setUser(user);
    setToken(token);
    setRefreshToken(refreshToken);
    set({
      user,
      token,
      isAuthenticated: true,
      error: null,
    });
  },

  // Clear auth
  logout: () => {
    clearAuth();
    set({
      user: null,
      token: null,
      isAuthenticated: false,
      error: null,
    });
  },

  // Set loading
  setLoading: (isLoading) => set({ isLoading }),

  // Set error
  setError: (error) => set({ error }),

  // Update user
  updateUser: (updates) => {
    set((state) => ({
      user: { ...state.user, ...updates },
    }));
    if (getUser()) {
      setUser({ ...getUser(), ...updates });
    }
  },
}));
