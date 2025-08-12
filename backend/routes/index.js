const express = require('express');
const router = express.Router();

// Import route files
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');

// Mount routers
router.use('/api/v1/auth', authRoutes);
router.use('/api/v1/users', userRoutes);

// Root API route
router.get('/', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    apiVersion: 'v1',
    documentation: '/api/v1/docs'
  });
});

module.exports = router;