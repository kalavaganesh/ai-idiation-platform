const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  createWhiteboard,
  getWhiteboards,
  getWhiteboard,
  updateWhiteboard,
  deleteWhiteboard,
  updateCanvasState,
  addElement,
  updateElement,
  deleteElement,
  createSnapshot,
  restoreSnapshot,
  updateCursorPosition
} = require('../controllers/whiteboardController');

// Import middleware
const { protect } = require('../middleware/auth');

// Whiteboard routes
// Routes with mergeParams will have access to projectId from parent router
router.route('/')
  .get(protect, getWhiteboards)
  .post(protect, createWhiteboard);

// Routes for individual whiteboards (these don't need projectId)
router.route('/:id')
  .get(protect, getWhiteboard)
  .put(protect, updateWhiteboard)
  .delete(protect, deleteWhiteboard);

router.route('/:id/canvas')
  .put(protect, updateCanvasState);

router.route('/:id/elements')
  .post(protect, addElement);

router.route('/:id/elements/:elementId')
  .put(protect, updateElement)
  .delete(protect, deleteElement);

router.route('/:id/snapshots')
  .post(protect, createSnapshot);

router.route('/:id/snapshots/:snapshotId/restore')
  .post(protect, restoreSnapshot);

router.route('/:id/cursor')
  .put(protect, updateCursorPosition);

module.exports = router;