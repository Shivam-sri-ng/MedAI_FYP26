const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');

/**
 * Check if a doctor is already booked for the given date and time slot
 * @param {string} doctorId
 * @param {string} appointmentDate - "YYYY-MM-DD"
 * @param {string} appointmentTime - "10:00 AM"
 * @returns {Promise<boolean>} - true if slot is taken, false if available
 */
const isSlotBooked = async (doctorId, appointmentDate, appointmentTime) => {
  const existing = await Appointment.findOne({
    doctorId,
    appointmentDate,
    appointmentTime,
    status: { $in: ['BOOKED', 'CONFIRMED', 'PENDING_CONFIRMATION', 'APPOINTMENT_REQUEST'] }
  });

  return !!existing;
};

/**
 * Get available remaining slots for a doctor on a given date
 * @param {string} doctorId
 * @param {string} date
 * @returns {Promise<Array<string>>}
 */
const getAvailableSlotsForDate = async (doctorId, date) => {
  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.availableSlots) return [];

  const bookedAppointments = await Appointment.find({
    doctorId,
    appointmentDate: date,
    status: { $in: ['BOOKED', 'CONFIRMED', 'PENDING_CONFIRMATION', 'APPOINTMENT_REQUEST'] }
  }).select('appointmentTime');

  const bookedTimes = new Set(bookedAppointments.map((a) => a.appointmentTime));
  return doctor.availableSlots.filter((slot) => !bookedTimes.has(slot));
};

module.exports = {
  isSlotBooked,
  getAvailableSlotsForDate
};
