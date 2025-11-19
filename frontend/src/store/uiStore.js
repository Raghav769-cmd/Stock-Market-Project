// src/store/uiStore.js
import { create } from 'zustand';

export const useUiStore = create((set) => ({
  theme: localStorage.getItem('theme') || 'dark',
  sidebarOpen: true,
  notifications: [],
  alerts: [],

  // Set theme
  setTheme: (theme) => {
    localStorage.setItem('theme', theme);
    set({ theme });
  },

  // Toggle sidebar
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),

  // Add notification
  addNotification: (notification) => set((state) => ({
    notifications: [...state.notifications, { id: Date.now(), ...notification }],
  })),

  // Remove notification
  removeNotification: (id) => set((state) => ({
    notifications: state.notifications.filter((n) => n.id !== id),
  })),

  // Add alert
  addAlert: (alert) => set((state) => ({
    alerts: [...state.alerts, { id: Date.now(), ...alert }],
  })),

  // Remove alert
  removeAlert: (id) => set((state) => ({
    alerts: state.alerts.filter((a) => a.id !== id),
  })),

  // Clear notifications
  clearNotifications: () => set({ notifications: [] }),

  // Clear alerts
  clearAlerts: () => set({ alerts: [] }),
}));
