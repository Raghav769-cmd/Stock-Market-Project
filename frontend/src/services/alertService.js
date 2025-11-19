// src/services/alertService.js
import api from './api';

export const alertService = {
  getAlerts: async () => {
    const { data } = await api.get('/alerts');
    return data;
  },

  createAlert: async (alertData) => {
    const { data } = await api.post('/alerts', alertData);
    return data;
  },

  updateAlert: async (id, updates) => {
    const { data } = await api.put(`/alerts/${id}`, updates);
    return data;
  },

  deleteAlert: async (id) => {
    const { data } = await api.delete(`/alerts/${id}`);
    return data;
  },
};
