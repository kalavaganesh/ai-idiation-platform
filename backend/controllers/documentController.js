const Document = require('../models/Document');
const Project = require('../models/Project');
const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Create a new document
// @route   POST /api/v1/projects/:projectId/documents
// @access  Private
const createDocument = asyncHandler(async (req, res, next) => {
  req.body.project = req.params.projectId;
  req.body.createdBy = req.user.id;
  req.body.lastEditedBy = req.user.id;
  
  // Check if project exists
  const project = await Project.findById(req.params.projectId);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${req.params.projectId}`, 404)
    );
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to create documents in this project`, 403)
    );
  }
  
  // Create initial version
  if (!req.body.versions) {
    req.body.versions = [{
      content: req.body.currentContent || '',
      editedBy: req.user.id,
      timestamp: Date.now(),
      description: 'Initial version'
    }];
  }
  
  const document = await Document.create(req.body);
  
  res.status(201).json({
    success: true,
    data: document
  });
});

// @desc    Get all documents for a project
// @route   GET /api/v1/projects/:projectId/documents
// @access  Private
const getDocuments = asyncHandler(async (req, res, next) => {
  // Check if project exists
  const project = await Project.findById(req.params.projectId);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${req.params.projectId}`, 404)
    );
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to view documents in this project`, 403)
    );
  }
  
  let query;
  
  // Copy req.query
  const reqQuery = { ...req.query };
  
  // Fields to exclude
  const removeFields = ['select', 'sort', 'page', 'limit'];
  
  // Loop over removeFields and delete them from reqQuery
  removeFields.forEach(param => delete reqQuery[param]);
  
  // Create query string
  let queryStr = JSON.stringify(reqQuery);
  
  // Create operators ($gt, $gte, etc)
  queryStr = queryStr.replace(/\b(gt|gte|lt|lte|in)\b/g, match => `$${match}`);
  
  // Finding resource
  query = Document.find({
    ...JSON.parse(queryStr),
    project: req.params.projectId
  });
  
  // Select Fields
  if (req.query.select) {
    const fields = req.query.select.split(',').join(' ');
    query = query.select(fields);
  }
  
  // Sort
  if (req.query.sort) {
    const sortBy = req.query.sort.split(',').join(' ');
    query = query.sort(sortBy);
  } else {
    query = query.sort('-updatedAt');
  }
  
  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const total = await Document.countDocuments({ project: req.params.projectId });
  
  query = query.skip(startIndex).limit(limit);
  
  // Populate
  query = query.populate('createdBy', 'name email')
               .populate('lastEditedBy', 'name email');
  
  // Executing query
  const documents = await query;
  
  // Pagination result
  const pagination = {};
  
  if (endIndex < total) {
    pagination.next = {
      page: page + 1,
      limit
    };
  }
  
  if (startIndex > 0) {
    pagination.prev = {
      page: page - 1,
      limit
    };
  }
  
  res.status(200).json({
    success: true,
    count: documents.length,
    pagination,
    data: documents
  });
});

// @desc    Get single document
// @route   GET /api/v1/documents/:id
// @access  Private
const getDocument = asyncHandler(async (req, res, next) => {
  const document = await Document.findById(req.params.id)
    .populate('createdBy', 'name email')
    .populate('lastEditedBy', 'name email')
    .populate('versions.editedBy', 'name email')
    .populate('comments.user', 'name email');
  
  if (!document) {
    return next(
      new ErrorResponse(`Document not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(document.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${document.project}`, 404)
    );
  }
  
  // Check if document is public
  if (document.isPublic) {
    return res.status(200).json({
      success: true,
      data: document
    });
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to view this document`, 403)
    );
  }
  
  // Check user's document permissions
  const userPermission = document.permissions.find(
    permission => permission.user.toString() === req.user.id
  );
  
  if (userPermission && userPermission.access === 'read') {
    // User has read-only access
    res.status(200).json({
      success: true,
      data: document,
      access: 'read'
    });
  } else {
    // User has write or admin access, or is project owner
    res.status(200).json({
      success: true,
      data: document,
      access: userPermission ? userPermission.access : 'write'
    });
  }
});

// @desc    Update document
// @route   PUT /api/v1/documents/:id
// @access  Private
const updateDocument = asyncHandler(async (req, res, next) => {
  let document = await Document.findById(req.params.id);
  
  if (!document) {
    return next(
      new ErrorResponse(`Document not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(document.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${document.project}`, 404)
    );
  }
  
  // Make sure user is project owner, admin, or has write permission
  const isAdmin = project.members.some(
    member => member.user.toString() === req.user.id && 
    (member.role === 'admin' || member.role === 'project_manager')
  );
  
  const userPermission = document.permissions.find(
    permission => permission.user.toString() === req.user.id
  );
  
  const hasWriteAccess = userPermission && 
    (userPermission.access === 'write' || userPermission.access === 'admin');
  
  if (
    project.owner.toString() !== req.user.id && 
    !isAdmin && 
    document.createdBy.toString() !== req.user.id &&
    !hasWriteAccess
  ) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to update this document`, 403)
    );
  }
  
  // Set last edited by
  req.body.lastEditedBy = req.user.id;
  
  // If content is being updated, add to version history
  if (req.body.currentContent && req.body.currentContent !== document.currentContent) {
    // Add version description if provided
    const versionDescription = req.body.versionDescription || 'Updated document content';
    
    // Create new version
    const newVersion = {
      content: req.body.currentContent,
      editedBy: req.user.id,
      timestamp: Date.now(),
      description: versionDescription
    };
    
    // Add to versions array
    if (!document.versions) {
      document.versions = [];
    }
    
    document.versions.push(newVersion);
  }
  
  document = await Document.findByIdAndUpdate(
    req.params.id,
    { ...req.body, versions: document.versions },
    {
      new: true,
      runValidators: true
    }
  );
  
  res.status(200).json({
    success: true,
    data: document
  });
});

// @desc    Delete document
// @route   DELETE /api/v1/documents/:id
// @access  Private
const deleteDocument = asyncHandler(async (req, res, next) => {
  const document = await Document.findById(req.params.id);
  
  if (!document) {
    return next(
      new ErrorResponse(`Document not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(document.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${document.project}`, 404)
    );
  }
  
  // Make sure user is project owner, admin, or document creator
  const isAdmin = project.members.some(
    member => member.user.toString() === req.user.id && 
    (member.role === 'admin' || member.role === 'project_manager')
  );
  
  // Check for admin permission on document
  const hasAdminAccess = document.permissions.some(
    permission => permission.user.toString() === req.user.id && permission.access === 'admin'
  );
  
  if (
    project.owner.toString() !== req.user.id && 
    !isAdmin && 
    document.createdBy.toString() !== req.user.id &&
    !hasAdminAccess
  ) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to delete this document`, 403)
    );
  }
  
  await document.remove();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Get document versions
// @route   GET /api/v1/documents/:id/versions
// @access  Private
const getDocumentVersions = asyncHandler(async (req, res, next) => {
  const document = await Document.findById(req.params.id)
    .populate('versions.editedBy', 'name email');
  
  if (!document) {
    return next(
      new ErrorResponse(`Document not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(document.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${document.project}`, 404)
    );
  }
  
  // Check if document is public
  if (document.isPublic) {
    return res.status(200).json({
      success: true,
      count: document.versions.length,
      data: document.versions
    });
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to view this document's versions`, 403)
    );
  }
  
  res.status(200).json({
    success: true,
    count: document.versions.length,
    data: document.versions
  });
});

// @desc    Restore document version
// @route   POST /api/v1/documents/:id/versions/:versionId/restore
// @access  Private
const restoreDocumentVersion = asyncHandler(async (req, res, next) => {
  const document = await Document.findById(req.params.id);
  
  if (!document) {
    return next(
      new ErrorResponse(`Document not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(document.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${document.project}`, 404)
    );
  }
  
  // Make sure user is project owner, admin, or has write permission
  const isAdmin = project.members.some(
    member => member.user.toString() === req.user.id && 
    (member.role === 'admin' || member.role === 'project_manager')
  );
  
  const userPermission = document.permissions.find(
    permission => permission.user.toString() === req.user.id
  );
  
  const hasWriteAccess = userPermission && 
    (userPermission.access === 'write' || userPermission.access === 'admin');
  
  if (
    project.owner.toString() !== req.user.id && 
    !isAdmin && 
    document.createdBy.toString() !== req.user.id &&
    !hasWriteAccess
  ) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to restore versions of this document`, 403)
    );
  }
  
  // Find the version
  const version = document.versions.id(req.params.versionId);
  
  if (!version) {
    return next(
      new ErrorResponse(`Version not found with id of ${req.params.versionId}`, 404)
    );
  }
  
  // Create a new version with the current content before restoring
  document.versions.push({
    content: document.currentContent,
    editedBy: req.user.id,
    timestamp: Date.now(),
    description: 'Auto-saved before version restore'
  });
  
  // Restore the content
  document.currentContent = version.content;
  document.lastEditedBy = req.user.id;
  
  // Add a new version entry for the restore
  document.versions.push({
    content: version.content,
    editedBy: req.user.id,
    timestamp: Date.now(),
    description: `Restored from version created on ${new Date(version.timestamp).toLocaleString()}`
  });
  
  await document.save();
  
  res.status(200).json({
    success: true,
    data: document
  });
});

// @desc    Add comment to document
// @route   POST /api/v1/documents/:id/comments
// @access  Private
const addDocumentComment = asyncHandler(async (req, res, next) => {
  const { text, position } = req.body;
  
  if (!text) {
    return next(new ErrorResponse('Please provide comment text', 400));
  }
  
  let document = await Document.findById(req.params.id);
  
  if (!document) {
    return next(
      new ErrorResponse(`Document not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(document.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${document.project}`, 404)
    );
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to comment on this document`, 403)
    );
  }
  
  // Add comment
  document.comments.push({
    text,
    user: req.user.id,
    position,
    createdAt: Date.now(),
    resolved: false
  });
  
  await document.save();
  
  res.status(200).json({
    success: true,
    data: document
  });
});

// @desc    Update document permissions
// @route   PUT /api/v1/documents/:id/permissions
// @access  Private
const updateDocumentPermissions = asyncHandler(async (req, res, next) => {
  const { permissions } = req.body;
  
  if (!permissions || !Array.isArray(permissions)) {
    return next(new ErrorResponse('Please provide permissions array', 400));
  }
  
  let document = await Document.findById(req.params.id);
  
  if (!document) {
    return next(
      new ErrorResponse(`Document not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(document.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${document.project}`, 404)
    );
  }
  
  // Make sure user is project owner, admin, or document creator
  const isAdmin = project.members.some(
    member => member.user.toString() === req.user.id && 
    (member.role === 'admin' || member.role === 'project_manager')
  );
  
  // Check for admin permission on document
  const hasAdminAccess = document.permissions.some(
    permission => permission.user.toString() === req.user.id && permission.access === 'admin'
  );
  
  if (
    project.owner.toString() !== req.user.id && 
    !isAdmin && 
    document.createdBy.toString() !== req.user.id &&
    !hasAdminAccess
  ) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to update permissions for this document`, 403)
    );
  }
  
  // Update permissions
  document.permissions = permissions;
  
  await document.save();
  
  res.status(200).json({
    success: true,
    data: document
  });
});

module.exports = {
  createDocument,
  getDocuments,
  getDocument,
  updateDocument,
  deleteDocument,
  getDocumentVersions,
  restoreDocumentVersion,
  addDocumentComment,
  updateDocumentPermissions
};