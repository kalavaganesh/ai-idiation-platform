const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  createIdea,
  generateIdea,
  getIdeas,
  getIdea,
  updateIdea,
  deleteIdea,
  addIdeaComment,
  voteOnIdea,
  updateIdeaStatus,
  improveIdea
} = require('../controllers/ideaController');

// Import middleware
const { protect } = require('../middleware/auth');

// Idea routes
// Routes with mergeParams will have access to projectId from parent router
router.route('/')
  .get(protect, getIdeas)
  .post(protect, createIdea);

router.route('/generate')
  .post(protect, generateIdea);

// Routes for individual ideas (these don't need projectId)
router.route('/:id')
  .get(protect, getIdea)
  .put(protect, updateIdea)
  .delete(protect, deleteIdea);

router.route('/:id/comments')
  .post(protect, addIdeaComment);

router.route('/:id/vote')
  .put(protect, voteOnIdea);

router.route('/:id/status')
  .put(protect, updateIdeaStatus);

router.route('/:id/improve')
  .post(protect, improveIdea);

module.exports = router;