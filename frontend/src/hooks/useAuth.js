// src/hooks/useAuth.js
import { useEffect } from 'react';
import { useAuthStore } from '../store/authStore';
import { authService } from '../services/authService';

export const useAuth = () => {
  const {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    setAuth,
    logout,
    setLoading,
    setError,
  } = useAuthStore();

  // Check if user is logged in on mount
  useEffect(() => {
    if (!isAuthenticated) return;

    const checkAuth = async () => {
      try {
        const currentUser = await authService.getCurrentUser();
        useAuthStore.setState({ user: currentUser });
      } catch (err) {
        logout();
      }
    };

    checkAuth();
  }, [isAuthenticated]);

  return {
    user,
    token,
    isAuthenticated,
    isLoading,
    error,
    setAuth,
    logout,
    setLoading,
    setError,
  };
};
