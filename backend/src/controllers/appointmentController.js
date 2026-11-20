const Appointment = require('../models/Appointment');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const MedicalRecord = require('../models/MedicalRecord');
const { isMongoActive } = require('../config/db');
const embeddedStore = require('../config/embeddedStore');
const { isSlotBooked } = require('../services/appointmentService');
const logger = require('../utils/logger');

// @desc    Book a new doctor appointment
// @route   POST /api/appointments
// @access  Private (PATIENT only)
const bookAppointment = async (req, res) => {
  try {
    const { doctorId, predictionId, appointmentDate, appointmentTime, reason } = req.body;

    if (!doctorId || !appointmentDate || !appointmentTime || !reason) {
      return res.status(400).json({
        success: false,
        message: 'Please provide doctorId, appointmentDate, appointmentTime, and reason'
      });
    }

    logger.info('BOOKING', `Processing appointment booking request`, {
      doctorId,
      appointmentDate,
      appointmentTime
    });

    // Sanitize predictionId: Ignore temporary guest IDs to prevent database casting failures
    const cleanPredictionId =
      predictionId && !String(predictionId).startsWith('guest_') ? predictionId : null;

    if (!isMongoActive()) {
      let patient = embeddedStore.findPatientByUserId(req.user._id);
      if (!patient) {
        patient = embeddedStore.createPatient({ userId: req.user._id });
      }

      const doctor = embeddedStore.findDoctorById(doctorId);
      if (!doctor) {
        return res.status(404).json({ success: false, message: 'Doctor not found in active registry' });
      }

      // Slot validation
      if (Array.isArray(doctor.availableSlots) && !doctor.availableSlots.includes(appointmentTime)) {
        return res.status(400).json({
          success: false,
          message: `The time slot ${appointmentTime} is not in Doctor's listed consulting hours.`
        });
      }

      try {
        const appointment = embeddedStore.createAppointment({
          patientId: patient._id,
          doctorId,
          predictionId: cleanPredictionId,
          appointmentDate,
          appointmentTime,
          reason,
          status: 'BOOKED'
        });

        logger.info('BOOKING', `Appointment booked successfully`, {
          appointmentId: appointment._id,
          status: appointment.status
        });

        return res.status(201).json({
          success: true,
          message: `Appointment booked successfully with ${doctor.name} for ${appointmentDate} at ${appointmentTime}.`,
          data: appointment
        });
      } catch (storeErr) {
        if (storeErr.code === 'SLOT_CONFLICT') {
          return res.status(409).json({
            success: false,
            message: storeErr.message
          });
        }
        throw storeErr;
      }
    }

    // Mongoose Flow
    let patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) {
      patient = await Patient.create({
        userId: req.user._id,
        age: 25,
        gender: 'Other',
        phone: 'N/A',
        address: 'N/A'
      });
    }

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found in active registry' });
    }

    if (Array.isArray(doctor.availableSlots) && !doctor.availableSlots.includes(appointmentTime)) {
      return res.status(400).json({
        success: false,
        message: `The time slot ${appointmentTime} is not in Doctor's listed consulting hours.`
      });
    }

    const slotTaken = await isSlotBooked(doctorId, appointmentDate, appointmentTime);
    if (slotTaken) {
      logger.warn('BOOKING', `Slot collision prevented for doctor ${doctorId} at ${appointmentDate} ${appointmentTime}`);
      return res.status(409).json({
        success: false,
        message: `The selected time slot (${appointmentTime}) on ${appointmentDate} is already reserved. Please choose another time.`
      });
    }

    const appointment = await Appointment.create({
      patientId: patient._id,
      doctorId,
      predictionId: cleanPredictionId,
      appointmentDate,
      appointmentTime,
      reason,
      status: 'BOOKED'
    });

    const populatedAppointment = await Appointment.findById(appointment._id)
      .populate('doctorId', 'name specialization hospital location consultationFee isVerified')
      .populate('patientId');

    logger.info('BOOKING', `Appointment booked successfully in database`, {
      appointmentId: appointment._id
    });

    return res.status(201).json({
      success: true,
      message: `Appointment booked successfully with ${doctor.name} for ${appointmentDate} at ${appointmentTime}.`,
      data: populatedAppointment
    });
  } catch (error) {
    logger.error('BOOKING', `Booking failure: ${error.message}`);
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || 'Failed to book appointment',
      error: error.message
    });
  }
};

// @desc    Get user's appointments
// @route   GET /api/appointments/my
// @access  Private (PATIENT, DOCTOR)
const getMyAppointments = async (req, res) => {
  try {
    if (!isMongoActive()) {
      let filter = {};
      if (req.user.role === 'PATIENT') {
        const patient = embeddedStore.findPatientByUserId(req.user._id);
        if (!patient) return res.status(200).json({ success: true, count: 0, data: [] });
        filter.patientId = patient._id;
      } else if (req.user.role === 'DOCTOR') {
        const doctor = embeddedStore.findDoctorByUserId(req.user._id);
        if (!doctor) return res.status(200).json({ success: true, count: 0, data: [] });
        filter.doctorId = doctor._id;
      }

      const appointments = embeddedStore.getAppointments(filter);
      return res.status(200).json({
        success: true,
        count: appointments.length,
        data: appointments
      });
    }

    let filter = {};
    if (req.user.role === 'PATIENT') {
      const patient = await Patient.findOne({ userId: req.user._id });
      if (!patient) return res.status(200).json({ success: true, count: 0, data: [] });
      filter.patientId = patient._id;
    } else if (req.user.role === 'DOCTOR') {
      const doctor = await Doctor.findOne({ userId: req.user._id });
      if (!doctor) return res.status(200).json({ success: true, count: 0, data: [] });
      filter.doctorId = doctor._id;
    }

    const appointments = await Appointment.find(filter)
      .populate({
        path: 'patientId',
        populate: { path: 'userId', select: 'name email phone' }
      })
      .populate('doctorId', 'name specialization hospital location consultationFee')
      .populate('predictionId')
      .sort({ appointmentDate: -1, appointmentTime: -1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Error fetching appointments',
      error: error.message
    });
  }
};

// @desc    Cancel an appointment
// @route   PUT /api/appointments/:id/cancel
// @access  Private (PATIENT, DOCTOR, ADMIN)
const cancelAppointment = async (req, res) => {
  try {
    if (!isMongoActive()) {
      const appt = embeddedStore.updateAppointmentStatus(req.params.id, 'CANCELLED');
      if (!appt) {
        return res.status(404).json({ success: false, message: 'Appointment not found' });
      }
      return res.status(200).json({
        success: true,
        message: 'Appointment cancelled successfully',
        data: appt
      });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    appointment.status = 'CANCELLED';
    await appointment.save();

    return res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully',
      data: appointment
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to cancel appointment',
      error: error.message
    });
  }
};

// @desc    Update appointment status
// @route   PUT /api/appointments/:id/status
// @access  Private (DOCTOR, ADMIN)
const updateAppointmentStatus = async (req, res) => {
  try {
    const { status, notes, prescriptions } = req.body;

    if (!isMongoActive()) {
      const appt = embeddedStore.updateAppointmentStatus(req.params.id, status);
      if (!appt) {
        return res.status(404).json({ success: false, message: 'Appointment not found' });
      }

      if (status === 'COMPLETED' && notes) {
        embeddedStore.createMedicalRecord({
          patientId: appt.patientId?._id || appt.patientId,
          doctorId: appt.doctorId?._id || appt.doctorId,
          appointmentId: appt._id,
          predictionId: appt.predictionId,
          notes,
          prescriptions: Array.isArray(prescriptions) ? prescriptions : []
        });
      }

      return res.status(200).json({
        success: true,
        message: `Appointment marked as ${status}`,
        data: appt
      });
    }

    const appointment = await Appointment.findById(req.params.id);
    if (!appointment) {
      return res.status(404).json({ success: false, message: 'Appointment not found' });
    }

    appointment.status = status;
    await appointment.save();

    if (status === 'COMPLETED' && notes) {
      await MedicalRecord.create({
        patientId: appointment.patientId,
        doctorId: appointment.doctorId,
        appointmentId: appointment._id,
        predictionId: appointment.predictionId || null,
        notes,
        prescriptions: Array.isArray(prescriptions) ? prescriptions : []
      });
    }

    return res.status(200).json({
      success: true,
      message: `Appointment marked as ${status}`,
      data: appointment
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to update appointment status',
      error: error.message
    });
  }
};

// @desc    Get medical records
// @route   GET /api/appointments/medical-records
// @access  Private (PATIENT, DOCTOR, ADMIN)
const getMedicalRecords = async (req, res) => {
  try {
    if (!isMongoActive()) {
      let patientId = null;
      if (req.user.role === 'PATIENT') {
        const patient = embeddedStore.findPatientByUserId(req.user._id);
        if (!patient) return res.status(200).json({ success: true, count: 0, data: [] });
        patientId = patient._id;
      } else if (req.query.patientId) {
        patientId = req.query.patientId;
      }

      const records = embeddedStore.getMedicalRecords(patientId);
      return res.status(200).json({
        success: true,
        count: records.length,
        data: records
      });
    }

    let filter = {};
    if (req.user.role === 'PATIENT') {
      const patient = await Patient.findOne({ userId: req.user._id });
      if (!patient) return res.status(200).json({ success: true, count: 0, data: [] });
      filter.patientId = patient._id;
    } else if (req.query.patientId) {
      filter.patientId = req.query.patientId;
    }

    const records = await MedicalRecord.find(filter)
      .populate('doctorId', 'name specialization hospital')
      .populate('appointmentId')
      .populate('predictionId')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: records.length,
      data: records
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Failed to fetch medical records',
      error: error.message
    });
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
  getMedicalRecords
};
