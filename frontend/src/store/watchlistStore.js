// src/store/watchlistStore.js
import { create } from 'zustand';

export const useWatchlistStore = create((set) => ({
  watchlists: [],
  currentWatchlist: null,
  watchlistStocks: [],
  loading: false,
  error: null,

  // Set watchlists
  setWatchlists: (watchlists) => set({ watchlists }),

  // Add watchlist
  addWatchlist: (watchlist) => set((state) => ({
    watchlists: [...state.watchlists, watchlist],
  })),

  // Update watchlist
  updateWatchlist: (id, updates) => set((state) => ({
    watchlists: state.watchlists.map((w) =>
      w.id === id ? { ...w, ...updates } : w
    ),
  })),

  // Delete watchlist
  deleteWatchlist: (id) => set((state) => ({
    watchlists: state.watchlists.filter((w) => w.id !== id),
  })),

  // Set current watchlist
  setCurrentWatchlist: (watchlist) => set({ currentWatchlist: watchlist }),

  // Set watchlist stocks
  setWatchlistStocks: (stocks) => set({ watchlistStocks: stocks }),

  // Add stock to watchlist
  addStockToWatchlist: (stock) => set((state) => ({
    watchlistStocks: [...state.watchlistStocks, stock],
  })),

  // Remove stock from watchlist
  removeStockFromWatchlist: (stockId) => set((state) => ({
    watchlistStocks: state.watchlistStocks.filter((s) => s.id !== stockId),
  })),

  // Set loading
  setLoading: (loading) => set({ loading }),

  // Set error
  setError: (error) => set({ error }),
}));
