// src/store/stockStore.js
import { create } from 'zustand';

export const useStockStore = create((set) => ({
  stocks: [],
  selectedStock: null,
  priceUpdates: {},
  loading: false,
  error: null,

  // Set stocks
  setStocks: (stocks) => set({ stocks }),

  // Add stocks
  addStocks: (newStocks) => set((state) => ({
    stocks: [...state.stocks, ...newStocks],
  })),

  // Select stock
  selectStock: (stock) => set({ selectedStock: stock }),

  // Update price
  updatePrice: (symbol, priceData) => set((state) => ({
    priceUpdates: {
      ...state.priceUpdates,
      [symbol]: priceData,
    },
  })),

  // Set loading
  setLoading: (loading) => set({ loading }),

  // Set error
  setError: (error) => set({ error }),

  // Clear
  clear: () => set({
    stocks: [],
    selectedStock: null,
    priceUpdates: {},
    loading: false,
    error: null,
  }),
}));
