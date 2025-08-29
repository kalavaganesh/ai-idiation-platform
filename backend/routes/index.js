const express = require('express');
const router = express.Router();

// Import route modules
const authRoutes = require('./authRoutes');
const userRoutes = require('./userRoutes');
const aiRoutes = require('./aiRoutes');
const projectRoutes = require('./projectRoutes');
const taskRoutes = require('./taskRoutes');
const ideaRoutes = require('./ideaRoutes');
const documentRoutes = require('./documentRoutes');
const whiteboardRoutes = require('./whiteboardRoutes');
const chatRoutes = require('./chatRoutes');

// Use routes
router.use('/auth', authRoutes);
router.use('/users', userRoutes);
router.use('/ai', aiRoutes);
router.use('/projects', projectRoutes);
router.use('/tasks', taskRoutes);
router.use('/chats', chatRoutes);

// Nested routes
router.use('/projects/:projectId/tasks', taskRoutes);
router.use('/projects/:projectId/ideas', ideaRoutes);
router.use('/projects/:projectId/documents', documentRoutes);
router.use('/projects/:projectId/whiteboards', whiteboardRoutes);

// Health check route
router.get('/health', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'API is running',
    apiVersion: 'v1',
    documentation: '/api/v1/docs',
    timestamp: new Date()
  });
});

module.exports = router;