const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
      index: true
    },
    doctorId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
      index: true
    },
    predictionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Prediction',
      default: null
    },
    appointmentDate: {
      type: String,
      required: [true, 'Please specify appointment date (YYYY-MM-DD)']
    },
    appointmentTime: {
      type: String,
      required: [true, 'Please select an appointment time slot']
    },
    reason: {
      type: String,
      required: [true, 'Please provide reason for appointment'],
      trim: true
    },
    status: {
      type: String,
      enum: ['BOOKED', 'CONFIRMED', 'APPOINTMENT_REQUEST', 'PENDING_CONFIRMATION', 'COMPLETED', 'CANCELLED'],
      default: 'APPOINTMENT_REQUEST',
      index: true
    }
  },
  {
    timestamps: true
  }
);

// Prevent double booking of the same doctor at the same date and time slot
appointmentSchema.index(
  { doctorId: 1, appointmentDate: 1, appointmentTime: 1, status: 1 }
);

module.exports = mongoose.model('Appointment', appointmentSchema);
