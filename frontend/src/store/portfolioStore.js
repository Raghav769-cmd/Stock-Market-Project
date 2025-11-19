// src/store/portfolioStore.js
import { create } from 'zustand';

export const usePortfolioStore = create((set) => ({
  portfolio: null,
  holdings: [],
  transactions: [],
  loading: false,
  error: null,

  // Set portfolio
  setPortfolio: (portfolio) => set({ portfolio }),

  // Set holdings
  setHoldings: (holdings) => set({ holdings }),

  // Add holding
  addHolding: (holding) => set((state) => ({
    holdings: [...state.holdings, holding],
  })),

  // Update holding
  updateHolding: (stockId, updates) => set((state) => ({
    holdings: state.holdings.map((h) =>
      h.stock_id === stockId ? { ...h, ...updates } : h
    ),
  })),

  // Remove holding
  removeHolding: (stockId) => set((state) => ({
    holdings: state.holdings.filter((h) => h.stock_id !== stockId),
  })),

  // Set transactions
  setTransactions: (transactions) => set({ transactions }),

  // Add transaction
  addTransaction: (transaction) => set((state) => ({
    transactions: [transaction, ...state.transactions],
  })),

  // Set loading
  setLoading: (loading) => set({ loading }),

  // Set error
  setError: (error) => set({ error }),
}));
