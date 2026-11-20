const express = require('express');
const { getPatientProfile, updatePatientProfile } = require('../controllers/patientController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

const router = express.Router();

router.use(protect);
router.use(authorize('PATIENT'));

router.route('/profile')
  .get(getPatientProfile)
  .put(updatePatientProfile);

module.exports = router;
