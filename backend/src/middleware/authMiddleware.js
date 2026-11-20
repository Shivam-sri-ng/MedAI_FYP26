const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { isMongoActive } = require('../config/db');
const embeddedStore = require('../config/embeddedStore');

const protect = async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    token = req.headers.authorization.split(' ')[1];
  }

  if (!token) {
    return res.status(401).json({
      success: false,
      message: 'Not authorized to access this resource. No token provided.'
    });
  }

  try {
    const decoded = jwt.verify(
      token,
      process.env.JWT_SECRET || 'super_secret_jwt_key_ai_disease_prediction_2026'
    );

    let user = null;
    if (isMongoActive()) {
      user = await User.findById(decoded.id).select('-password');
    } else {
      const u = embeddedStore.findUserById(decoded.id);
      if (u) {
        user = {
          _id: u._id,
          name: u.name,
          email: u.email,
          role: u.role
        };
      }
    }

    if (!user) {
      return res.status(401).json({
        success: false,
        message: 'The user belonging to this token no longer exists.'
      });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: 'Invalid or expired authentication token.',
      error: error.message
    });
  }
};

module.exports = { protect };
