const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      unique: true
    },
    name: {
      type: String,
      required: [true, 'Please enter doctor name'],
      trim: true
    },
    specialization: {
      type: String,
      required: [true, 'Please select specialization'],
      enum: [
        'Hematologist',
        'Oncologist',
        'Pathologist',
        'General Physician',
        'Cardiologist',
        'Pulmonologist',
        'Neurologist',
        'Orthopedic',
        'Dermatologist',
        'Infectious Disease'
      ]
    },
    qualification: {
      type: String,
      required: [true, 'Please enter qualification (e.g. MBBS, MD)'],
      trim: true
    },
    experience: {
      type: Number,
      required: [true, 'Please enter years of experience'],
      min: [0, 'Experience cannot be negative']
    },
    hospital: {
      type: String,
      required: [true, 'Please enter affiliated hospital or clinic'],
      trim: true
    },
    location: {
      type: String,
      required: [true, 'Please enter hospital/clinic location or city'],
      trim: true
    },
    available: {
      type: Boolean,
      default: true
    },
    isVerified: {
      type: Boolean,
      default: false
    },
    verificationStatus: {
      type: String,
      enum: ['VERIFIED', 'PENDING', 'REJECTED'],
      default: 'PENDING'
    },
    latitude: {
      type: Number,
      default: null
    },
    longitude: {
      type: Number,
      default: null
    },
    address: {
      type: String,
      default: ''
    },
    availableSlots: {
      type: [String],
      default: [
        '09:00 AM',
        '10:00 AM',
        '11:30 AM',
        '02:00 PM',
        '03:30 PM',
        '05:00 PM'
      ]
    },
    consultationFee: {
      type: Number,
      default: 500
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Doctor', doctorSchema);
