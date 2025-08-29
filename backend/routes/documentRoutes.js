const express = require('express');
const router = express.Router({ mergeParams: true });
const {
  createDocument,
  getDocuments,
  getDocument,
  updateDocument,
  deleteDocument,
  getDocumentVersions,
  restoreDocumentVersion,
  addDocumentComment,
  updateDocumentPermissions
} = require('../controllers/documentController');

// Import middleware
const { protect } = require('../middleware/auth');

// Document routes
// Routes with mergeParams will have access to projectId from parent router
router.route('/')
  .get(protect, getDocuments)
  .post(protect, createDocument);

// Routes for individual documents (these don't need projectId)
router.route('/:id')
  .get(protect, getDocument)
  .put(protect, updateDocument)
  .delete(protect, deleteDocument);

router.route('/:id/versions')
  .get(protect, getDocumentVersions);

router.route('/:id/versions/:versionId/restore')
  .post(protect, restoreDocumentVersion);

router.route('/:id/comments')
  .post(protect, addDocumentComment);

router.route('/:id/permissions')
  .put(protect, updateDocumentPermissions);

module.exports = router;