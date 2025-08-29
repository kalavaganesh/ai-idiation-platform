const express = require('express');
const router = express.Router();
const {
  createChat,
  getChats,
  getChat,
  updateChat,
  deleteChat,
  addMessage,
  getMessages,
  addParticipant,
  removeParticipant,
  updateParticipantRole
} = require('../controllers/chatController');

// Import middleware
const { protect } = require('../middleware/auth');

// Chat routes
router.route('/')
  .get(protect, getChats)
  .post(protect, createChat);

router.route('/:id')
  .get(protect, getChat)
  .put(protect, updateChat)
  .delete(protect, deleteChat);

router.route('/:id/messages')
  .get(protect, getMessages)
  .post(protect, addMessage);

router.route('/:id/participants')
  .post(protect, addParticipant);

router.route('/:id/participants/:userId')
  .delete(protect, removeParticipant)
  .put(protect, updateParticipantRole);

module.exports = router;