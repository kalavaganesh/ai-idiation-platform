const express = require('express');
const router = express.Router();
const {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  addProjectMember,
  removeProjectMember,
  updateMemberRole
} = require('../controllers/projectController');

// Import middleware
const { protect } = require('../middleware/auth');

// Project routes
router.route('/')
  .get(protect, getProjects)
  .post(protect, createProject);

router.route('/:id')
  .get(protect, getProject)
  .put(protect, updateProject)
  .delete(protect, deleteProject);

router.route('/:id/members')
  .post(protect, addProjectMember);

router.route('/:id/members/:userId')
  .delete(protect, removeProjectMember)
  .put(protect, updateMemberRole);

module.exports = router;