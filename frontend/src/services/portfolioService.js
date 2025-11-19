// src/services/portfolioService.js
import api from './api';

export const portfolioService = {
  getPortfolio: async () => {
    const { data } = await api.get('/portfolio');
    return data;
  },

  getHoldings: async () => {
    const { data } = await api.get('/portfolio/holdings');
    return data;
  },

  getTransactions: async (limit = 50) => {
    const { data } = await api.get('/portfolio/transactions', {
      params: { limit },
    });
    return data;
  },

  buyStock: async (buyData) => {
    const { data } = await api.post('/portfolio/buy', buyData);
    return data;
  },

  sellStock: async (sellData) => {
    const { data } = await api.post('/portfolio/sell', sellData);
    return data;
  },
};
