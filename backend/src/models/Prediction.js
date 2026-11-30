const mongoose = require('mongoose');

const predictionSchema = new mongoose.Schema(
  {
    patientId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Patient',
      required: true,
      index: true
    },
    symptoms: {
      fever: { type: Number, default: 0 },
      fatigue: { type: Number, default: 0 },
      weight_loss: { type: Number, default: 0 },
      bone_pain: { type: Number, default: 0 },
      night_sweats: { type: Number, default: 0 },
      swollen_nodes: { type: Number, default: 0 },
      frequent_infections: { type: Number, default: 0 },
      easy_bruising: { type: Number, default: 0 },
      rawTranscript: { type: String, default: '' }
    },
    prediction: {
      type: String,
      required: true
    },
    riskLevel: {
      type: String,
      enum: ['LOW', 'MEDIUM', 'HIGH', 'EMERGENCY', 'URGENT', 'ROUTINE', 'SELF_CARE'],
      required: true,
      index: true
    },
    probability: {
      type: Number,
      default: null
    },
    modelUsed: {
      type: String,
      required: true
    },
    recommendedSpecialization: {
      type: String,
      required: true,
      enum: [
        'General Physician',
        'Hematologist',
        'Oncologist',
        'Pathologist',
        'Cardiologist',
        'Pulmonologist',
        'Neurologist',
        'Orthopedic',
        'Dermatologist'
      ]
    },
    doctorTier: {
      type: String,
      default: 'Primary Care Physician'
    },
    levelReasoning: {
      type: String,
      default: ''
    },
    disclaimer: {
      type: String,
      default:
        'This AI-based prediction is a preliminary risk indication and is NOT a medical diagnosis. Please consult a qualified doctor for clinical evaluation.'
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Prediction', predictionSchema);
