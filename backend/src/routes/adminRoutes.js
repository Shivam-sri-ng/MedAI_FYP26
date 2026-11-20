const express = require('express');
const {
  getAdminDashboard,
  getAllPatients,
  getAllDoctorsAdmin,
  createDoctorByAdmin,
  deleteDoctor,
  getAllAppointmentsAdmin,
  getAdminAnalytics
} = require('../controllers/adminController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

// Require Admin authorization for all admin routes
router.use(protect);
router.use(authorize('ADMIN'));

router.get('/dashboard', getAdminDashboard);
router.get('/patients', getAllPatients);
router.route('/doctors')
  .get(getAllDoctorsAdmin)
  .post(createDoctorByAdmin);
router.delete('/doctors/:id', deleteDoctor);
router.get('/appointments', getAllAppointmentsAdmin);
router.get('/analytics', getAdminAnalytics);

module.exports = router;
