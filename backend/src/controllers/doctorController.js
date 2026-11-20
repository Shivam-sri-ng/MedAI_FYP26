const Doctor = require('../models/Doctor');
const User = require('../models/User');
const { isMongoActive } = require('../config/db');
const embeddedStore = require('../config/embeddedStore');
const { getRecommendedDoctorsList } = require('../services/doctorService');

// @desc    Get all active doctors with optional search, location, and filters
// @route   GET /api/doctors
// @access  Public / Authenticated
const getAllDoctors = async (req, res) => {
  try {
    const { specialization, location, search, available, userLat, userLng } = req.query;

    const lat = userLat !== undefined ? userLat : req.query.lat;
    const lng = userLng !== undefined ? userLng : req.query.lng;

    const doctors = await getRecommendedDoctorsList({
      specialization: specialization || (search ? search : null),
      userLat: lat,
      userLng: lng,
      manualLocation: location,
      limit: 50
    });

    return res.status(200).json({
      success: true,
      count: doctors.length,
      data: doctors,
      message: doctors.length === 0 ? 'No verified doctors found matching criteria within 50 km.' : undefined
    });
  } catch (error) {
    console.error('Error fetching doctors:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching doctors list',
      error: error.message
    });
  }
};

// @desc    Get recommended verified doctors based on specialization and user GPS location
// @route   GET /api/doctors/recommended
// @access  Authenticated / Public
const getRecommendedDoctors = async (req, res) => {
  try {
    const { specialization, riskLevel, userLat, userLng, location, limit = 6 } = req.query;

    const lat = userLat !== undefined ? userLat : req.query.lat;
    const lng = userLng !== undefined ? userLng : req.query.lng;

    let targetSpecialization = specialization;
    if (!targetSpecialization && riskLevel) {
      if (riskLevel.toUpperCase() === 'HIGH') {
        targetSpecialization = 'Hematologist';
      } else if (riskLevel.toUpperCase() === 'MEDIUM') {
        targetSpecialization = 'Pathologist';
      } else {
        targetSpecialization = 'General Physician';
      }
    }

    const doctors = await getRecommendedDoctorsList({
      specialization: targetSpecialization,
      userLat: lat,
      userLng: lng,
      manualLocation: location,
      limit: Number(limit) || 6
    });

    return res.status(200).json({
      success: true,
      count: doctors.length,
      recommendedFor: targetSpecialization || 'General Consultation',
      data: doctors,
      radiusEnforcedKm: 50,
      message:
        doctors.length === 0
          ? 'No verified specialist doctors found within 50 km of your location. Please expand your location or check local healthcare centers.'
          : undefined
    });
  } catch (error) {
    console.error('Error fetching recommended doctors:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching recommendations',
      error: error.message
    });
  }
};

// @desc    Get single doctor by ID
// @route   GET /api/doctors/:id
// @access  Public / Authenticated
const getDoctorById = async (req, res) => {
  try {
    if (!isMongoActive()) {
      const doc = embeddedStore.findDoctorById(req.params.id);
      if (!doc) {
        return res.status(404).json({ success: false, message: 'Doctor not found' });
      }
      return res.status(200).json({ success: true, data: doc });
    }

    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }
    return res.status(200).json({ success: true, data: doctor });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error fetching doctor',
      error: error.message
    });
  }
};

// @desc    Get logged-in doctor profile
// @route   GET /api/doctors/me/profile
// @access  Private (DOCTOR only)
const getMyDoctorProfile = async (req, res) => {
  try {
    if (!isMongoActive()) {
      const doc = embeddedStore.findDoctorByUserId(req.user._id);
      if (!doc) {
        return res.status(404).json({ success: false, message: 'Doctor profile not found' });
      }
      return res.status(200).json({ success: true, data: doc });
    }

    const doctor = await Doctor.findOne({ userId: req.user._id }).populate(
      'userId',
      'name email role'
    );
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }
    return res.status(200).json({ success: true, data: doctor });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error fetching doctor profile',
      error: error.message
    });
  }
};

// @desc    Update logged-in doctor profile
// @route   PUT /api/doctors/me/profile
// @access  Private (DOCTOR only)
const updateMyDoctorProfile = async (req, res) => {
  try {
    const {
      name,
      specialization,
      qualification,
      experience,
      hospital,
      location,
      consultationFee,
      available,
      availableSlots
    } = req.body;

    if (!isMongoActive()) {
      if (name) {
        const u = embeddedStore.findUserById(req.user._id);
        if (u) u.name = name;
      }
      const updated = embeddedStore.updateDoctor(req.user._id, {
        ...(name ? { name } : {}),
        ...(specialization ? { specialization } : {}),
        ...(qualification ? { qualification } : {}),
        ...(experience !== undefined ? { experience: Number(experience) } : {}),
        ...(hospital ? { hospital } : {}),
        ...(location ? { location } : {}),
        ...(consultationFee !== undefined ? { consultationFee: Number(consultationFee) } : {}),
        ...(available !== undefined ? { available } : {}),
        ...(availableSlots ? { availableSlots } : {})
      });
      return res.status(200).json({
        success: true,
        message: 'Doctor profile updated successfully',
        data: updated
      });
    }

    let doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }

    if (name) {
      doctor.name = name;
      await User.findByIdAndUpdate(req.user._id, { name });
    }
    if (specialization) doctor.specialization = specialization;
    if (qualification) doctor.qualification = qualification;
    if (experience !== undefined) doctor.experience = experience;
    if (hospital) doctor.hospital = hospital;
    if (location) doctor.location = location;
    if (consultationFee !== undefined) doctor.consultationFee = consultationFee;
    if (available !== undefined) doctor.available = available;
    if (availableSlots && Array.isArray(availableSlots)) doctor.availableSlots = availableSlots;

    await doctor.save();
    return res.status(200).json({
      success: true,
      message: 'Doctor profile updated successfully',
      data: doctor
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error updating doctor profile',
      error: error.message
    });
  }
};

// @desc    Update doctor availability and time slots
// @route   PUT /api/doctors/me/availability
// @access  Private (DOCTOR only)
const updateDoctorAvailability = async (req, res) => {
  try {
    const { available, availableSlots } = req.body;

    if (!isMongoActive()) {
      const updated = embeddedStore.updateDoctor(req.user._id, {
        ...(available !== undefined ? { available } : {}),
        ...(availableSlots ? { availableSlots } : {})
      });
      return res.status(200).json({
        success: true,
        message: 'Availability updated successfully',
        data: updated
      });
    }

    const doctor = await Doctor.findOne({ userId: req.user._id });
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor profile not found' });
    }

    if (available !== undefined) doctor.available = available;
    if (availableSlots && Array.isArray(availableSlots)) {
      doctor.availableSlots = availableSlots;
    }

    await doctor.save();
    return res.status(200).json({
      success: true,
      message: 'Availability updated successfully',
      data: doctor
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error updating availability',
      error: error.message
    });
  }
};

module.exports = {
  getAllDoctors,
  getRecommendedDoctors,
  getDoctorById,
  getMyDoctorProfile,
  updateMyDoctorProfile,
  updateDoctorAvailability
};
