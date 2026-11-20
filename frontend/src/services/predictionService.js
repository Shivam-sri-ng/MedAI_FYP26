import api from './api';

export const predictionService = {
  createPrediction: async (symptoms) => {
    const response = await api.post('/predictions', symptoms);
    return response.data;
  },

  getPredictionHistory: async () => {
    const response = await api.get('/predictions/history');
    return response.data;
  },

  getPredictionById: async (id) => {
    const response = await api.get(`/predictions/${id}`);
    return response.data;
  }
};
