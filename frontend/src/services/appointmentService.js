import api from './api';

export const appointmentService = {
  bookAppointment: async (appointmentData) => {
    const response = await api.post('/appointments', appointmentData);
    return response.data;
  },

  getMyAppointments: async () => {
    const response = await api.get('/appointments/my');
    return response.data;
  },

  cancelAppointment: async (id) => {
    const response = await api.put(`/appointments/${id}/cancel`);
    return response.data;
  },

  updateStatus: async (id, statusData) => {
    const response = await api.put(`/appointments/${id}/status`, statusData);
    return response.data;
  },

  getMedicalRecords: async (patientId) => {
    const params = patientId ? { patientId } : {};
    const response = await api.get('/appointments/medical-records', { params });
    return response.data;
  }
};
