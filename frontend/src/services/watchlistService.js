// src/services/watchlistService.js
import api from './api';

export const watchlistService = {
  getWatchlists: async () => {
    const { data } = await api.get('/watchlist');
    return data;
  },

  createWatchlist: async (watchlistData) => {
    const { data } = await api.post('/watchlist', watchlistData);
    return data;
  },

  updateWatchlist: async (id, updates) => {
    const { data } = await api.put(`/watchlist/${id}`, updates);
    return data;
  },

  deleteWatchlist: async (id) => {
    const { data } = await api.delete(`/watchlist/${id}`);
    return data;
  },

  getStocks: async (watchlistId) => {
    const { data } = await api.get(`/watchlist/${watchlistId}/stocks`);
    return data;
  },

  addStock: async (watchlistId, stockId) => {
    const { data } = await api.post(`/watchlist/${watchlistId}/stocks`, {
      stock_id: stockId,
    });
    return data;
  },

  removeStock: async (watchlistId, stockId) => {
    const { data } = await api.delete(`/watchlist/${watchlistId}/stocks/${stockId}`);
    return data;
  },
};
