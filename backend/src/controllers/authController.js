const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const User = require('../models/User');
const Patient = require('../models/Patient');
const Doctor = require('../models/Doctor');
const { isMongoActive } = require('../config/db');
const embeddedStore = require('../config/embeddedStore');

// Helper to generate signed JWT
const generateToken = (id, role) => {
  return jwt.sign(
    { id, role },
    process.env.JWT_SECRET || 'super_secret_jwt_key_ai_disease_prediction_2026',
    {
      expiresIn: process.env.JWT_EXPIRES_IN || '7d'
    }
  );
};

// @desc    Register a new user (Patient, Doctor, or Admin)
// @route   POST /api/auth/register
// @access  Public
const registerUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      role = 'PATIENT',
      age,
      gender,
      phone,
      address,
      bloodGroup,
      specialization,
      qualification,
      experience,
      hospital,
      location,
      consultationFee
    } = req.body;

    const normalizedEmail = email.toLowerCase().trim();

    if (!isMongoActive()) {
      // Embedded Store Flow
      const existing = embeddedStore.findUserByEmail(normalizedEmail);
      if (existing) {
        return res.status(400).json({
          success: false,
          message: 'A user with this email address already exists.'
        });
      }

      const newUser = embeddedStore.createUser({
        name,
        email: normalizedEmail,
        password,
        role
      });

      let extraProfile = null;
      if (role === 'PATIENT') {
        extraProfile = embeddedStore.createPatient({
          userId: newUser._id,
          age: age || 25,
          gender: gender || 'Other',
          phone: phone || 'N/A',
          address: address || 'N/A',
          bloodGroup: bloodGroup || 'Unknown'
        });
      } else if (role === 'DOCTOR') {
        extraProfile = embeddedStore.createDoctor({
          userId: newUser._id,
          name: name.startsWith('Dr.') ? name : `Dr. ${name}`,
          specialization: specialization || 'General Physician',
          qualification: qualification || 'MBBS',
          experience: experience || 2,
          hospital: hospital || 'City General Hospital',
          location: location || 'Main City',
          consultationFee: consultationFee || 500
        });
      }

      const token = generateToken(newUser._id, newUser.role);
      return res.status(201).json({
        success: true,
        message: 'Registration successful',
        token,
        user: {
          id: newUser._id,
          name: newUser.name,
          email: newUser.email,
          role: newUser.role
        },
        profile: extraProfile
      });
    }

    // Mongoose MongoDB Flow
    const userExists = await User.findOne({ email: normalizedEmail });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'A user with this email address already exists.'
      });
    }

    const user = await User.create({
      name,
      email: normalizedEmail,
      password,
      role
    });

    let extraProfile = null;
    if (role === 'PATIENT') {
      extraProfile = await Patient.create({
        userId: user._id,
        age: age || 25,
        gender: gender || 'Other',
        phone: phone || 'N/A',
        address: address || 'N/A',
        bloodGroup: bloodGroup || 'Unknown'
      });
    } else if (role === 'DOCTOR') {
      extraProfile = await Doctor.create({
        userId: user._id,
        name: name.startsWith('Dr.') ? name : `Dr. ${name}`,
        specialization: specialization || 'General Physician',
        qualification: qualification || 'MBBS',
        experience: experience || 2,
        hospital: hospital || 'City General Hospital',
        location: location || 'Main City',
        consultationFee: consultationFee || 500
      });
    }

    const token = generateToken(user._id, user.role);
    return res.status(201).json({
      success: true,
      message: 'Registration successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      profile: extraProfile
    });
  } catch (error) {
    console.error('Registration Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error during registration'
    });
  }
};

// @desc    Authenticate user & get token
// @route   POST /api/auth/login
// @access  Public
const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        success: false,
        message: 'Please provide both email and password'
      });
    }

    const normalizedEmail = email.toLowerCase().trim();

    if (!isMongoActive()) {
      // Embedded Store Flow
      const user = embeddedStore.findUserByEmail(normalizedEmail);
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Invalid credentials. User not found.'
        });
      }

      const isMatch = await bcrypt.compare(password, user.password);
      if (!isMatch) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.'
        });
      }

      let profile = null;
      if (user.role === 'PATIENT') {
        profile = embeddedStore.findPatientByUserId(user._id);
      } else if (user.role === 'DOCTOR') {
        profile = embeddedStore.findDoctorByUserId(user._id);
      }

      const token = generateToken(user._id, user.role);
      return res.status(200).json({
        success: true,
        message: 'Login successful',
        token,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role
        },
        profile
      });
    }

    // Mongoose MongoDB Flow
    const user = await User.findOne({ email: normalizedEmail }).select('+password');
    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'Invalid credentials. User not found.'
      });
    }

    const isMatch = await user.matchPassword(password);
    if (!isMatch) {
      return res.status(401).json({
        success: false,
        message: 'Invalid email or password.'
      });
    }

    let profile = null;
    if (user.role === 'PATIENT') {
      profile = await Patient.findOne({ userId: user._id });
    } else if (user.role === 'DOCTOR') {
      profile = await Doctor.findOne({ userId: user._id });
    }

    const token = generateToken(user._id, user.role);
    return res.status(200).json({
      success: true,
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      profile
    });
  } catch (error) {
    console.error('Login Error:', error);
    return res.status(500).json({
      success: false,
      message: error.message || 'Server error during login'
    });
  }
};

// @desc    Get current user details & profile
// @route   GET /api/auth/me
// @access  Private
const getMe = async (req, res) => {
  try {
    let user = null;
    let profile = null;

    if (!isMongoActive()) {
      user = embeddedStore.findUserById(req.user._id);
      if (user) {
        if (user.role === 'PATIENT') {
          profile = embeddedStore.findPatientByUserId(user._id);
        } else if (user.role === 'DOCTOR') {
          profile = embeddedStore.findDoctorByUserId(user._id);
        }
      }
    } else {
      user = await User.findById(req.user._id);
      if (user.role === 'PATIENT') {
        profile = await Patient.findOne({ userId: user._id });
      } else if (user.role === 'DOCTOR') {
        profile = await Doctor.findOne({ userId: user._id });
      }
    }

    return res.status(200).json({
      success: true,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      },
      profile
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message || 'Failed to fetch current user'
    });
  }
};

module.exports = {
  registerUser,
  loginUser,
  getMe
};
