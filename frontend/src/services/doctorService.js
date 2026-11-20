import api from './api';

export const doctorService = {
  getAllDoctors: async (params = {}) => {
    const response = await api.get('/doctors', { params });
    return response.data;
  },

  getRecommendedDoctors: async (params = {}) => {
    const response = await api.get('/doctors/recommended', { params });
    return response.data;
  },

  getDoctorById: async (id) => {
    const response = await api.get(`/doctors/${id}`);
    return response.data;
  },

  getMyDoctorProfile: async () => {
    const response = await api.get('/doctors/me/profile');
    return response.data;
  },

  updateMyDoctorProfile: async (data) => {
    const response = await api.put('/doctors/me/profile', data);
    return response.data;
  },

  updateAvailability: async (data) => {
    const response = await api.put('/doctors/me/availability', data);
    return response.data;
  }
};
