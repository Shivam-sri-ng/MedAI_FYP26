const express = require('express');
const {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus,
  getMedicalRecords
} = require('../controllers/appointmentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect);

router.post('/', bookAppointment);
router.get('/my', getMyAppointments);
router.get('/medical-records', getMedicalRecords);
router.put('/:id/cancel', cancelAppointment);
router.put('/:id/status', authorize('DOCTOR', 'ADMIN'), updateAppointmentStatus);

module.exports = router;
