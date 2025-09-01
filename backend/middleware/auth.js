// const jwt = require('jsonwebtoken');
// const User = require('../models/User');
// const config = require('../config/env');
//
// // Add this to your existing auth.js file
// const socketAuth = async (socket, next) => {
//   try {
//     const token = socket.handshake.auth.token;
//
//     if (!token) {
//       return next(new Error('No token provided'));
//     }
//
//     const decoded = jwt.verify(token, config.JWT_SECRET);
//     const user = await User.findById(decoded.id).select('-password');
//
//     if (!user) {
//       return next(new Error('Invalid token'));
//     }
//
//     socket.user = user;
//     next();
//   } catch (error) {
//     console.error('Socket authentication error:', error);
//     next(new Error('Authentication failed'));
//   }
// };
//
// module.exports = {
//   // ... your existing exports
//   socketAuth
// };
//






const jwt = require('jsonwebtoken');
const asyncHandler = require('./asyncHandler');
const ErrorResponse = require('../utils/errorResponse');
const User = require('../models/User');
const config = require('../config/env');

// Protect routes
exports.protect = asyncHandler(async (req, res, next) => {
  let token;

  if (
    req.headers.authorization &&
    req.headers.authorization.startsWith('Bearer')
  ) {
    // Set token from Bearer token in header
    token = req.headers.authorization.split(' ')[1];
  } else if (req.cookies.token) {
    // Set token from cookie
    token = req.cookies.token;
  }

  // Make sure token exists
  if (!token) {
    return next(new ErrorResponse('Not authorized to access this route', 401));
  }

  try {
    // Verify token
    const decoded = jwt.verify(token, config.JWT_SECRET);

    req.user = await User.findById(decoded.id);

    next();
  } catch (err) {
    return next(new ErrorResponse('Not authorized to access this route', 401));
  }
});

// Grant access to specific roles
exports.authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return next(
        new ErrorResponse(
          `User role ${req.user.role} is not authorized to access this route`,
          403
        )
      );
    }
    next();
  };
};