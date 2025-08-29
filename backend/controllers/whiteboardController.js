const Whiteboard = require('../models/Whiteboard');
const Project = require('../models/Project');
const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Create a new whiteboard
// @route   POST /api/v1/projects/:projectId/whiteboards
// @access  Private
const createWhiteboard = asyncHandler(async (req, res, next) => {
  req.body.project = req.params.projectId;
  req.body.createdBy = req.user.id;
  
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
      new ErrorResponse(`User ${req.user.id} is not authorized to create whiteboards in this project`, 403)
    );
  }
  
  const whiteboard = await Whiteboard.create(req.body);
  
  res.status(201).json({
    success: true,
    data: whiteboard
  });
});

// @desc    Get all whiteboards for a project
// @route   GET /api/v1/projects/:projectId/whiteboards
// @access  Private
const getWhiteboards = asyncHandler(async (req, res, next) => {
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
      new ErrorResponse(`User ${req.user.id} is not authorized to view whiteboards in this project`, 403)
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
  query = Whiteboard.find({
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
  const total = await Whiteboard.countDocuments({ project: req.params.projectId });
  
  query = query.skip(startIndex).limit(limit);
  
  // Populate
  query = query.populate('createdBy', 'name email');
  
  // Executing query
  const whiteboards = await query;
  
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
    count: whiteboards.length,
    pagination,
    data: whiteboards
  });
});

// @desc    Get single whiteboard
// @route   GET /api/v1/whiteboards/:id
// @access  Private
const getWhiteboard = asyncHandler(async (req, res, next) => {
  const whiteboard = await Whiteboard.findById(req.params.id)
    .populate('createdBy', 'name email')
    .populate('activeUsers.user', 'name email');
  
  if (!whiteboard) {
    return next(
      new ErrorResponse(`Whiteboard not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(whiteboard.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${whiteboard.project}`, 404)
    );
  }
  
  // Check if whiteboard is public
  if (whiteboard.settings && whiteboard.settings.isPublic) {
    // Update user activity
    await whiteboard.updateUserActivity(req.user.id);
    
    return res.status(200).json({
      success: true,
      data: whiteboard
    });
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to view this whiteboard`, 403)
    );
  }
  
  // Update user activity
  await whiteboard.updateUserActivity(req.user.id);
  
  res.status(200).json({
    success: true,
    data: whiteboard
  });
});

// @desc    Update whiteboard
// @route   PUT /api/v1/whiteboards/:id
// @access  Private
const updateWhiteboard = asyncHandler(async (req, res, next) => {
  let whiteboard = await Whiteboard.findById(req.params.id);
  
  if (!whiteboard) {
    return next(
      new ErrorResponse(`Whiteboard not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(whiteboard.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${whiteboard.project}`, 404)
    );
  }
  
  // Make sure user is project owner, admin, or whiteboard creator
  const isAdmin = project.members.some(
    member => member.user.toString() === req.user.id && 
    (member.role === 'admin' || member.role === 'project_manager')
  );
  
  if (
    project.owner.toString() !== req.user.id && 
    !isAdmin && 
    whiteboard.createdBy.toString() !== req.user.id
  ) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to update this whiteboard`, 403)
    );
  }
  
  whiteboard = await Whiteboard.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  
  res.status(200).json({
    success: true,
    data: whiteboard
  });
});

// @desc    Delete whiteboard
// @route   DELETE /api/v1/whiteboards/:id
// @access  Private
const deleteWhiteboard = asyncHandler(async (req, res, next) => {
  const whiteboard = await Whiteboard.findById(req.params.id);
  
  if (!whiteboard) {
    return next(
      new ErrorResponse(`Whiteboard not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(whiteboard.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${whiteboard.project}`, 404)
    );
  }
  
  // Make sure user is project owner, admin, or whiteboard creator
  const isAdmin = project.members.some(
    member => member.user.toString() === req.user.id && 
    (member.role === 'admin' || member.role === 'project_manager')
  );
  
  if (
    project.owner.toString() !== req.user.id && 
    !isAdmin && 
    whiteboard.createdBy.toString() !== req.user.id
  ) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to delete this whiteboard`, 403)
    );
  }
  
  await whiteboard.remove();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Update canvas state
// @route   PUT /api/v1/whiteboards/:id/canvas
// @access  Private
const updateCanvasState = asyncHandler(async (req, res, next) => {
  const { canvasState } = req.body;
  
  if (!canvasState) {
    return next(new ErrorResponse('Please provide canvas state', 400));
  }
  
  let whiteboard = await Whiteboard.findById(req.params.id);
  
  if (!whiteboard) {
    return next(
      new ErrorResponse(`Whiteboard not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(whiteboard.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${whiteboard.project}`, 404)
    );
  }
  
  // Check if whiteboard allows anonymous edits
  if (whiteboard.settings && whiteboard.settings.allowAnonymousEdits) {
    whiteboard.canvasState = canvasState;
    await whiteboard.save();
    
    return res.status(200).json({
      success: true,
      data: whiteboard
    });
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to update this whiteboard`, 403)
    );
  }
  
  // Update canvas state
  whiteboard.canvasState = canvasState;
  
  // Update user activity
  await whiteboard.updateUserActivity(req.user.id);
  
  await whiteboard.save();
  
  res.status(200).json({
    success: true,
    data: whiteboard
  });
});

// @desc    Add element to whiteboard
// @route   POST /api/v1/whiteboards/:id/elements
// @access  Private
const addElement = asyncHandler(async (req, res, next) => {
  const { type, data, position, size, style } = req.body;
  
  if (!type || !data) {
    return next(new ErrorResponse('Please provide element type and data', 400));
  }
  
  let whiteboard = await Whiteboard.findById(req.params.id);
  
  if (!whiteboard) {
    return next(
      new ErrorResponse(`Whiteboard not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(whiteboard.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${whiteboard.project}`, 404)
    );
  }
  
  // Check if whiteboard allows anonymous edits
  if (whiteboard.settings && whiteboard.settings.allowAnonymousEdits) {
    // Add element
    const newElement = {
      type,
      data,
      position,
      size,
      style,
      createdBy: req.user ? req.user.id : null,
      createdAt: Date.now()
    };
    
    whiteboard.elements.push(newElement);
    await whiteboard.save();
    
    return res.status(201).json({
      success: true,
      data: newElement
    });
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to edit this whiteboard`, 403)
    );
  }
  
  // Add element
  const newElement = {
    type,
    data,
    position,
    size,
    style,
    createdBy: req.user.id,
    createdAt: Date.now()
  };
  
  whiteboard.elements.push(newElement);
  
  // Add to history
  whiteboard.history.push({
    action: 'add',
    elements: [{
      elementId: newElement._id,
      after: newElement
    }],
    user: req.user.id,
    timestamp: Date.now()
  });
  
  // Update user activity
  await whiteboard.updateUserActivity(req.user.id);
  
  await whiteboard.save();
  
  res.status(201).json({
    success: true,
    data: newElement
  });
});

// @desc    Update element
// @route   PUT /api/v1/whiteboards/:id/elements/:elementId
// @access  Private
const updateElement = asyncHandler(async (req, res, next) => {
  let whiteboard = await Whiteboard.findById(req.params.id);
  
  if (!whiteboard) {
    return next(
      new ErrorResponse(`Whiteboard not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(whiteboard.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${whiteboard.project}`, 404)
    );
  }
  
  // Find the element
  const elementIndex = whiteboard.elements.findIndex(
    element => element._id.toString() === req.params.elementId
  );
  
  if (elementIndex === -1) {
    return next(
      new ErrorResponse(`Element not found with id of ${req.params.elementId}`, 404)
    );
  }
  
  // Check if whiteboard allows anonymous edits
  if (whiteboard.settings && whiteboard.settings.allowAnonymousEdits) {
    // Store the original element for history
    const originalElement = { ...whiteboard.elements[elementIndex].toObject() };
    
    // Update the element
    Object.keys(req.body).forEach(key => {
      whiteboard.elements[elementIndex][key] = req.body[key];
    });
    
    whiteboard.elements[elementIndex].lastModifiedBy = req.user ? req.user.id : null;
    whiteboard.elements[elementIndex].lastModifiedAt = Date.now();
    
    await whiteboard.save();
    
    return res.status(200).json({
      success: true,
      data: whiteboard.elements[elementIndex]
    });
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to edit this whiteboard`, 403)
    );
  }
  
  // Store the original element for history
  const originalElement = { ...whiteboard.elements[elementIndex].toObject() };
  
  // Update the element
  Object.keys(req.body).forEach(key => {
    whiteboard.elements[elementIndex][key] = req.body[key];
  });
  
  whiteboard.elements[elementIndex].lastModifiedBy = req.user.id;
  whiteboard.elements[elementIndex].lastModifiedAt = Date.now();
  
  // Add to history
  whiteboard.history.push({
    action: 'update',
    elements: [{
      elementId: req.params.elementId,
      before: originalElement,
      after: whiteboard.elements[elementIndex]
    }],
    user: req.user.id,
    timestamp: Date.now()
  });
  
  // Update user activity
  await whiteboard.updateUserActivity(req.user.id);
  
  await whiteboard.save();
  
  res.status(200).json({
    success: true,
    data: whiteboard.elements[elementIndex]
  });
});

// @desc    Delete element
// @route   DELETE /api/v1/whiteboards/:id/elements/:elementId
// @access  Private
const deleteElement = asyncHandler(async (req, res, next) => {
  let whiteboard = await Whiteboard.findById(req.params.id);
  
  if (!whiteboard) {
    return next(
      new ErrorResponse(`Whiteboard not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(whiteboard.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${whiteboard.project}`, 404)
    );
  }
  
  // Find the element
  const elementIndex = whiteboard.elements.findIndex(
    element => element._id.toString() === req.params.elementId
  );
  
  if (elementIndex === -1) {
    return next(
      new ErrorResponse(`Element not found with id of ${req.params.elementId}`, 404)
    );
  }
  
  // Check if whiteboard allows anonymous edits
  if (whiteboard.settings && whiteboard.settings.allowAnonymousEdits) {
    // Store the original element for history
    const originalElement = { ...whiteboard.elements[elementIndex].toObject() };
    
    // Remove the element
    whiteboard.elements.splice(elementIndex, 1);
    
    await whiteboard.save();
    
    return res.status(200).json({
      success: true,
      data: {}
    });
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to edit this whiteboard`, 403)
    );
  }
  
  // Store the original element for history
  const originalElement = { ...whiteboard.elements[elementIndex].toObject() };
  
  // Add to history before removing
  whiteboard.history.push({
    action: 'delete',
    elements: [{
      elementId: req.params.elementId,
      before: originalElement
    }],
    user: req.user.id,
    timestamp: Date.now()
  });
  
  // Remove the element
  whiteboard.elements.splice(elementIndex, 1);
  
  // Update user activity
  await whiteboard.updateUserActivity(req.user.id);
  
  await whiteboard.save();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Create whiteboard snapshot
// @route   POST /api/v1/whiteboards/:id/snapshots
// @access  Private
const createSnapshot = asyncHandler(async (req, res, next) => {
  const { name, description } = req.body;
  
  if (!name) {
    return next(new ErrorResponse('Please provide a name for the snapshot', 400));
  }
  
  let whiteboard = await Whiteboard.findById(req.params.id);
  
  if (!whiteboard) {
    return next(
      new ErrorResponse(`Whiteboard not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(whiteboard.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${whiteboard.project}`, 404)
    );
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to create snapshots for this whiteboard`, 403)
    );
  }
  
  // Create snapshot
  await whiteboard.createSnapshot(name, description, req.user.id);
  
  // Get updated whiteboard with new snapshot
  whiteboard = await Whiteboard.findById(req.params.id);
  
  res.status(201).json({
    success: true,
    data: whiteboard.snapshots[whiteboard.snapshots.length - 1]
  });
});

// @desc    Restore whiteboard snapshot
// @route   POST /api/v1/whiteboards/:id/snapshots/:snapshotId/restore
// @access  Private
const restoreSnapshot = asyncHandler(async (req, res, next) => {
  let whiteboard = await Whiteboard.findById(req.params.id);
  
  if (!whiteboard) {
    return next(
      new ErrorResponse(`Whiteboard not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(whiteboard.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${whiteboard.project}`, 404)
    );
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to restore snapshots for this whiteboard`, 403)
    );
  }
  
  // Restore snapshot
  await whiteboard.restoreSnapshot(req.params.snapshotId);
  
  // Get updated whiteboard
  whiteboard = await Whiteboard.findById(req.params.id);
  
  res.status(200).json({
    success: true,
    data: whiteboard
  });
});

// @desc    Update user cursor position
// @route   PUT /api/v1/whiteboards/:id/cursor
// @access  Private
const updateCursorPosition = asyncHandler(async (req, res, next) => {
  const { x, y } = req.body;
  
  if (x === undefined || y === undefined) {
    return next(new ErrorResponse('Please provide cursor position (x, y)', 400));
  }
  
  let whiteboard = await Whiteboard.findById(req.params.id);
  
  if (!whiteboard) {
    return next(
      new ErrorResponse(`Whiteboard not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(whiteboard.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${whiteboard.project}`, 404)
    );
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to access this whiteboard`, 403)
    );
  }
  
  // Update user activity with cursor position
  await whiteboard.updateUserActivity(req.user.id, { x, y });
  
  res.status(200).json({
    success: true,
    data: { x, y }
  });
});

module.exports = {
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
};