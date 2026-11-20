const Patient = require('../models/Patient');
const User = require('../models/User');
const { isMongoActive } = require('../config/db');
const embeddedStore = require('../config/embeddedStore');

// @desc    Get current patient profile
// @route   GET /api/patients/profile
// @access  Private (PATIENT only)
const getPatientProfile = async (req, res) => {
  try {
    if (!isMongoActive()) {
      let patient = embeddedStore.findPatientByUserId(req.user._id);
      if (!patient) {
        patient = embeddedStore.createPatient({ userId: req.user._id });
      }
      const user = embeddedStore.findUserById(req.user._id);
      return res.status(200).json({
        success: true,
        data: {
          ...patient,
          userId: user ? { _id: user._id, name: user.name, email: user.email, role: user.role } : null
        }
      });
    }

    let patient = await Patient.findOne({ userId: req.user._id }).populate(
      'userId',
      'name email role'
    );

    if (!patient) {
      patient = await Patient.create({
        userId: req.user._id,
        age: 30,
        gender: 'Other',
        phone: 'Not specified',
        address: 'Not specified'
      });
      patient = await patient.populate('userId', 'name email role');
    }

    return res.status(200).json({
      success: true,
      data: patient
    });
  } catch (error) {
    console.error('Error fetching patient profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching patient profile',
      error: error.message
    });
  }
};

// @desc    Update current patient profile
// @route   PUT /api/patients/profile
// @access  Private (PATIENT only)
const updatePatientProfile = async (req, res) => {
  try {
    const { name, age, gender, phone, address, bloodGroup } = req.body;

    if (!isMongoActive()) {
      if (name) {
        const u = embeddedStore.findUserById(req.user._id);
        if (u) u.name = name;
      }
      const updatedPatient = embeddedStore.updatePatient(req.user._id, {
        ...(age !== undefined ? { age: Number(age) } : {}),
        ...(gender ? { gender } : {}),
        ...(phone ? { phone } : {}),
        ...(address ? { address } : {}),
        ...(bloodGroup ? { bloodGroup } : {})
      });
      const user = embeddedStore.findUserById(req.user._id);
      return res.status(200).json({
        success: true,
        message: 'Patient profile updated successfully',
        data: {
          ...updatedPatient,
          userId: user ? { _id: user._id, name: user.name, email: user.email, role: user.role } : null
        }
      });
    }

    if (name) {
      await User.findByIdAndUpdate(req.user._id, { name });
    }

    let patient = await Patient.findOne({ userId: req.user._id });
    if (!patient) {
      patient = new Patient({ userId: req.user._id });
    }

    if (age !== undefined) patient.age = age;
    if (gender) patient.gender = gender;
    if (phone) patient.phone = phone;
    if (address) patient.address = address;
    if (bloodGroup) patient.bloodGroup = bloodGroup;

    await patient.save();
    const updatedPatient = await Patient.findOne({ userId: req.user._id }).populate(
      'userId',
      'name email role'
    );

    return res.status(200).json({
      success: true,
      message: 'Patient profile updated successfully',
      data: updatedPatient
    });
  } catch (error) {
    console.error('Error updating patient profile:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error updating patient profile',
      error: error.message
    });
  }
};

module.exports = {
  getPatientProfile,
  updatePatientProfile
};
