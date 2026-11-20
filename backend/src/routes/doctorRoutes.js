const express = require('express');
const {
  getAllDoctors,
  getRecommendedDoctors,
  getDoctorById,
  getMyDoctorProfile,
  updateMyDoctorProfile,
  updateDoctorAvailability
} = require('../controllers/doctorController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

// Public / Authenticated discovery
router.get('/', getAllDoctors);
router.get('/recommended', getRecommendedDoctors);

// Doctor specific portal endpoints
router.get('/me/profile', protect, authorize('DOCTOR'), getMyDoctorProfile);
router.put('/me/profile', protect, authorize('DOCTOR'), updateMyDoctorProfile);
router.put('/me/availability', protect, authorize('DOCTOR'), updateDoctorAvailability);

// Individual doctor lookup (must be after /recommended and /me routes)
router.get('/:id', getDoctorById);

module.exports = router;
