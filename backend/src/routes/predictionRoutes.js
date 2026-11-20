const express = require('express');
const jwt = require('jsonwebtoken');
const {
  createPrediction,
  getPredictionHistory,
  getPredictionById,
  analyzeVoiceSymptoms
} = require('../controllers/predictionController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');
const { isMongoActive } = require('../config/db');
const embeddedStore = require('../config/embeddedStore');
const User = require('../models/User');

const router = express.Router();

// Optional Auth middleware for public voice screening with auto-save if logged in
const optionalAuth = async (req, res, next) => {
  let token;
  if (req.headers.authorization && req.headers.authorization.startsWith('Bearer')) {
    token = req.headers.authorization.split(' ')[1];
  }
  if (!token) return next();
  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'super_secret_jwt_key_ai_disease_prediction_2026'
    );
    if (isMongoActive()) {
      req.user = await User.findById(decoded.id).select('-password');
    } else {
      req.user = embeddedStore.findUserById(decoded.id);
    }
  } catch (e) {
    // Token optional, ignore error
  }
  next();
};

// Public/Authenticated Voice Symptom Analysis Endpoint (supports /voice-analyze and /voice)
router.post('/voice-analyze', optionalAuth, analyzeVoiceSymptoms);
router.post('/voice', optionalAuth, analyzeVoiceSymptoms);

// Submit symptoms for prediction (supports guest evaluation with optionalAuth; auto-links to patient record if logged in)
router.post('/', optionalAuth, createPrediction);

// Protected Patient Routes
router.use(protect);

router.get('/history', authorize('PATIENT'), getPredictionHistory);
router.get('/:id', getPredictionById);

module.exports = router;
