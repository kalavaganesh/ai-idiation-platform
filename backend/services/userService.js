const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');

/**
 * Get all users
 * @returns {Promise<User[]>} Array of users
 */
exports.getAllUsers = async () => {
  return await User.find();
};

/**
 * Get user by ID
 * @param {string} id - User ID
 * @returns {Promise<User>} User object
 * @throws {ErrorResponse} If user not found
 */
exports.getUserById = async (id) => {
  const user = await User.findById(id);
  
  if (!user) {
    throw new ErrorResponse(`User not found with id of ${id}`, 404);
  }
  
  return user;
};

/**
 * Create new user
 * @param {Object} userData - User data
 * @returns {Promise<User>} Created user
 */
exports.createUser = async (userData) => {
  return await User.create(userData);
};

/**
 * Update user
 * @param {string} id - User ID
 * @param {Object} userData - User data to update
 * @returns {Promise<User>} Updated user
 * @throws {ErrorResponse} If user not found
 */
exports.updateUser = async (id, userData) => {
  const user = await User.findByIdAndUpdate(id, userData, {
    new: true,
    runValidators: true
  });
  
  if (!user) {
    throw new ErrorResponse(`User not found with id of ${id}`, 404);
  }
  
  return user;
};

/**
 * Delete user
 * @param {string} id - User ID
 * @returns {Promise<void>}
 * @throws {ErrorResponse} If user not found
 */
exports.deleteUser = async (id) => {
  const user = await User.findByIdAndDelete(id);
  
  if (!user) {
    throw new ErrorResponse(`User not found with id of ${id}`, 404);
  }
};