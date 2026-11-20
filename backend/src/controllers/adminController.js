const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const Appointment = require('../models/Appointment');
const Prediction = require('../models/Prediction');
const { isMongoActive } = require('../config/db');
const embeddedStore = require('../config/embeddedStore');

// @desc    Get aggregated dashboard stats for Admin
// @route   GET /api/admin/dashboard
// @access  Private (ADMIN only)
const getAdminDashboard = async (req, res) => {
  try {
    if (!isMongoActive()) {
      const data = embeddedStore.data;
      const lowRiskCount = data.predictions.filter((p) => p.riskLevel === 'LOW').length;
      const mediumRiskCount = data.predictions.filter((p) => p.riskLevel === 'MEDIUM').length;
      const highRiskCount = data.predictions.filter((p) => p.riskLevel === 'HIGH').length;

      const recentPredictions = data.predictions.slice(0, 5).map((p) => {
        const patient = embeddedStore.findPatientById(p.patientId);
        const user = patient ? embeddedStore.findUserById(patient.userId) : null;
        return {
          ...p,
          patientId: {
            ...patient,
            userId: user ? { name: user.name, email: user.email } : null
          }
        };
      });

      const recentAppointments = data.appointments.slice(0, 5).map((a) => {
        return embeddedStore.populateAppointment(a);
      });

      return res.status(200).json({
        success: true,
        stats: {
          totalPatients: data.patients.length,
          totalDoctors: data.doctors.length,
          totalAppointments: data.appointments.length,
          totalPredictions: data.predictions.length,
          lowRiskCount,
          mediumRiskCount,
          highRiskCount
        },
        recentPredictions,
        recentAppointments
      });
    }

    const [
      totalPatients,
      totalDoctors,
      totalAppointments,
      totalPredictions,
      lowRiskCount,
      mediumRiskCount,
      highRiskCount,
      recentPredictions,
      recentAppointments
    ] = await Promise.all([
      Patient.countDocuments(),
      Doctor.countDocuments(),
      Appointment.countDocuments(),
      Prediction.countDocuments(),
      Prediction.countDocuments({ riskLevel: 'LOW' }),
      Prediction.countDocuments({ riskLevel: 'MEDIUM' }),
      Prediction.countDocuments({ riskLevel: 'HIGH' }),
      Prediction.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate({
          path: 'patientId',
          populate: { path: 'userId', select: 'name email' }
        }),
      Appointment.find()
        .sort({ createdAt: -1 })
        .limit(5)
        .populate({
          path: 'patientId',
          populate: { path: 'userId', select: 'name email' }
        })
        .populate('doctorId', 'name specialization hospital')
    ]);

    return res.status(200).json({
      success: true,
      stats: {
        totalPatients,
        totalDoctors,
        totalAppointments,
        totalPredictions,
        lowRiskCount,
        mediumRiskCount,
        highRiskCount
      },
      recentPredictions,
      recentAppointments
    });
  } catch (error) {
    console.error('Admin Dashboard Error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching admin dashboard stats',
      error: error.message
    });
  }
};

// @desc    Get all patients
// @route   GET /api/admin/patients
// @access  Private (ADMIN only)
const getAllPatients = async (req, res) => {
  try {
    if (!isMongoActive()) {
      const patients = embeddedStore.getAllPatients();
      return res.status(200).json({
        success: true,
        count: patients.length,
        data: patients
      });
    }

    const patients = await Patient.find()
      .populate('userId', 'name email role createdAt')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: patients.length,
      data: patients
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error fetching patients',
      error: error.message
    });
  }
};

// @desc    Get all doctors
// @route   GET /api/admin/doctors
// @access  Private (ADMIN only)
const getAllDoctorsAdmin = async (req, res) => {
  try {
    if (!isMongoActive()) {
      const doctors = embeddedStore.getAllDoctors();
      return res.status(200).json({
        success: true,
        count: doctors.length,
        data: doctors
      });
    }

    const doctors = await Doctor.find()
      .populate('userId', 'name email role createdAt')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: doctors.length,
      data: doctors
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error fetching doctors',
      error: error.message
    });
  }
};

// @desc    Create doctor account from admin
// @route   POST /api/admin/doctors
// @access  Private (ADMIN only)
const createDoctorByAdmin = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      specialization,
      qualification,
      experience,
      hospital,
      location,
      consultationFee,
      availableSlots
    } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    if (!isMongoActive()) {
      const existing = embeddedStore.findUserByEmail(normalizedEmail);
      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'A user with this email already exists'
        });
      }

      const user = embeddedStore.createUser({
        name,
        email: normalizedEmail,
        password: password || 'doctor123',
        role: 'DOCTOR'
      });

      const doctor = embeddedStore.createDoctor({
        userId: user._id,
        name: name.startsWith('Dr.') ? name : `Dr. ${name}`,
        specialization,
        qualification,
        experience,
        hospital,
        location,
        consultationFee,
        availableSlots
      });

      return res.status(201).json({
        success: true,
        message: 'Doctor created successfully',
        data: doctor
      });
    }

    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email already exists'
      });
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      password: password || 'doctor123',
      role: 'DOCTOR'
    });

    const doctor = await Doctor.create({
      userId: user._id,
      name: name.startsWith('Dr.') ? name : `Dr. ${name}`,
      specialization,
      qualification,
      experience: Number(experience),
      hospital,
      location,
      consultationFee: consultationFee ? Number(consultationFee) : 500,
      availableSlots: availableSlots || [
        '09:00 AM',
        '10:30 AM',
        '02:00 PM',
        '04:00 PM'
      ]
    });

    return res.status(201).json({
      success: true,
      message: 'Doctor created successfully',
      data: doctor
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error creating doctor',
      error: error.message
    });
  }
};

// @desc    Delete doctor
// @route   DELETE /api/admin/doctors/:id
// @access  Private (ADMIN only)
const deleteDoctor = async (req, res) => {
  try {
    if (!isMongoActive()) {
      const deleted = embeddedStore.deleteDoctor(req.params.id);
      if (!deleted) {
        return res.status(404).json({ success: false, message: 'Doctor not found' });
      }
      return res.status(200).json({
        success: true,
        message: 'Doctor deleted successfully'
      });
    }

    const doctor = await Doctor.findById(req.params.id);
    if (!doctor) {
      return res.status(404).json({ success: false, message: 'Doctor not found' });
    }

    await User.findByIdAndDelete(doctor.userId);
    await Doctor.findByIdAndDelete(req.params.id);

    return res.status(200).json({
      success: true,
      message: 'Doctor deleted successfully'
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error deleting doctor',
      error: error.message
    });
  }
};

// @desc    Get all appointments
// @route   GET /api/admin/appointments
// @access  Private (ADMIN only)
const getAllAppointmentsAdmin = async (req, res) => {
  try {
    if (!isMongoActive()) {
      const appointments = embeddedStore.getAppointments();
      return res.status(200).json({
        success: true,
        count: appointments.length,
        data: appointments
      });
    }

    const appointments = await Appointment.find()
      .populate({
        path: 'patientId',
        populate: { path: 'userId', select: 'name email phone' }
      })
      .populate('doctorId', 'name specialization hospital location')
      .populate('predictionId')
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: appointments.length,
      data: appointments
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: 'Server error fetching appointments',
      error: error.message
    });
  }
};

// @desc    System analytics and prediction breakdown
// @route   GET /api/admin/analytics
// @access  Private (ADMIN only)
const getAdminAnalytics = async (req, res) => {
  try {
    if (!isMongoActive()) {
      const analytics = embeddedStore.getAnalytics();
      return res.status(200).json({
        success: true,
        analytics
      });
    }

    const [riskStats, modelStats, appointmentStats, specializationStats] = await Promise.all([
      Prediction.aggregate([
        {
          $group: {
            _id: '$riskLevel',
            count: { $sum: 1 },
            avgProbability: { $avg: '$probability' }
          }
        }
      ]),
      Prediction.aggregate([
        {
          $group: {
            _id: '$modelUsed',
            count: { $sum: 1 }
          }
        }
      ]),
      Appointment.aggregate([
        {
          $group: {
            _id: '$status',
            count: { $sum: 1 }
          }
        }
      ]),
      Prediction.aggregate([
        {
          $group: {
            _id: '$recommendedSpecialization',
            count: { $sum: 1 }
          }
        }
      ])
    ]);

    return res.status(200).json({
      success: true,
      analytics: {
        riskStats,
        modelStats,
        appointmentStats,
        specializationStats
      }
    });
  } catch (error) {
    console.error('Analytics error:', error);
    return res.status(500).json({
      success: false,
      message: 'Server error fetching analytics',
      error: error.message
    });
  }
};

module.exports = {
  getAdminDashboard,
  getAllPatients,
  getAllDoctorsAdmin,
  createDoctorByAdmin,
  deleteDoctor,
  getAllAppointmentsAdmin,
  getAdminAnalytics
};
