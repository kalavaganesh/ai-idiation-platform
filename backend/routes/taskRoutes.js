const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  addTaskComment,
  updateTaskStatus,
  updateTaskPosition
} = require('../controllers/taskController');

// Import middleware
const { protect } = require('../middleware/auth');

// Task routes
// Routes with mergeParams will have access to projectId from parent router
router.route('/')
  .get(protect, getTasks)
  .post(protect, createTask);

// Routes for individual tasks (these don't need projectId)
router.route('/:id')
  .get(protect, getTask)
  .put(protect, updateTask)
  .delete(protect, deleteTask);

router.route('/:id/comments')
  .post(protect, addTaskComment);

router.route('/:id/status')
  .put(protect, updateTaskStatus);

router.route('/:id/position')
  .put(protect, updateTaskPosition);

module.exports = router;