const Task = require('../models/Task');
const Project = require('../models/Project');
const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Create a new task
// @route   POST /api/v1/projects/:projectId/tasks
// @access  Private
const createTask = asyncHandler(async (req, res, next) => {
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
      new ErrorResponse(`User ${req.user.id} is not authorized to add tasks to this project`, 403)
    );
  }
  
  const task = await Task.create(req.body);
  
  res.status(201).json({
    success: true,
    data: task
  });
});

// @desc    Get all tasks for a project
// @route   GET /api/v1/projects/:projectId/tasks
// @access  Private
const getTasks = asyncHandler(async (req, res, next) => {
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
      new ErrorResponse(`User ${req.user.id} is not authorized to view tasks in this project`, 403)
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
  query = Task.find({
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
    query = query.sort('position');
  }
  
  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 100;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const total = await Task.countDocuments({ project: req.params.projectId });
  
  query = query.skip(startIndex).limit(limit);
  
  // Populate
  if (req.query.populate) {
    query = query.populate('assignedTo', 'name email');
  }
  
  // Executing query
  const tasks = await query;
  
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
    count: tasks.length,
    pagination,
    data: tasks
  });
});

// @desc    Get single task
// @route   GET /api/v1/tasks/:id
// @access  Private
const getTask = asyncHandler(async (req, res, next) => {
  const task = await Task.findById(req.params.id)
    .populate('assignedTo', 'name email')
    .populate('createdBy', 'name email');
  
  if (!task) {
    return next(
      new ErrorResponse(`Task not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(task.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${task.project}`, 404)
    );
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to view this task`, 403)
    );
  }
  
  res.status(200).json({
    success: true,
    data: task
  });
});

// @desc    Update task
// @route   PUT /api/v1/tasks/:id
// @access  Private
const updateTask = asyncHandler(async (req, res, next) => {
  let task = await Task.findById(req.params.id);
  
  if (!task) {
    return next(
      new ErrorResponse(`Task not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(task.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${task.project}`, 404)
    );
  }
  
  // Make sure user is project owner, admin, or task creator
  const isAdmin = project.members.some(
    member => member.user.toString() === req.user.id && 
    (member.role === 'admin' || member.role === 'project_manager')
  );
  
  if (
    project.owner.toString() !== req.user.id && 
    !isAdmin && 
    task.createdBy.toString() !== req.user.id &&
    task.assignedTo?.toString() !== req.user.id
  ) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to update this task`, 403)
    );
  }
  
  task = await Task.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  
  res.status(200).json({
    success: true,
    data: task
  });
});

// @desc    Delete task
// @route   DELETE /api/v1/tasks/:id
// @access  Private
const deleteTask = asyncHandler(async (req, res, next) => {
  const task = await Task.findById(req.params.id);
  
  if (!task) {
    return next(
      new ErrorResponse(`Task not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(task.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${task.project}`, 404)
    );
  }
  
  // Make sure user is project owner, admin, or task creator
  const isAdmin = project.members.some(
    member => member.user.toString() === req.user.id && 
    (member.role === 'admin' || member.role === 'project_manager')
  );
  
  if (
    project.owner.toString() !== req.user.id && 
    !isAdmin && 
    task.createdBy.toString() !== req.user.id
  ) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to delete this task`, 403)
    );
  }
  
  await task.remove();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Add comment to task
// @route   POST /api/v1/tasks/:id/comments
// @access  Private
const addTaskComment = asyncHandler(async (req, res, next) => {
  const { text } = req.body;
  
  if (!text) {
    return next(new ErrorResponse('Please provide comment text', 400));
  }
  
  let task = await Task.findById(req.params.id);
  
  if (!task) {
    return next(
      new ErrorResponse(`Task not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(task.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${task.project}`, 404)
    );
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to comment on this task`, 403)
    );
  }
  
  // Add comment
  task.comments.push({
    text,
    user: req.user.id,
    createdAt: Date.now()
  });
  
  await task.save();
  
  res.status(200).json({
    success: true,
    data: task
  });
});

// @desc    Update task status
// @route   PUT /api/v1/tasks/:id/status
// @access  Private
const updateTaskStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;
  
  if (!status) {
    return next(new ErrorResponse('Please provide a status', 400));
  }
  
  let task = await Task.findById(req.params.id);
  
  if (!task) {
    return next(
      new ErrorResponse(`Task not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(task.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${task.project}`, 404)
    );
  }
  
  // Make sure user is project owner, admin, or task assignee
  const isAdmin = project.members.some(
    member => member.user.toString() === req.user.id && 
    (member.role === 'admin' || member.role === 'project_manager')
  );
  
  if (
    project.owner.toString() !== req.user.id && 
    !isAdmin && 
    task.assignedTo?.toString() !== req.user.id &&
    task.createdBy.toString() !== req.user.id
  ) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to update this task's status`, 403)
    );
  }
  
  task.status = status;
  
  // If status is 'done', set completedAt
  if (status === 'done' && !task.completedAt) {
    task.completedAt = Date.now();
  }
  
  // If status is not 'done', clear completedAt
  if (status !== 'done') {
    task.completedAt = undefined;
  }
  
  await task.save();
  
  res.status(200).json({
    success: true,
    data: task
  });
});

// @desc    Update task position (for Kanban)
// @route   PUT /api/v1/tasks/:id/position
// @access  Private
const updateTaskPosition = asyncHandler(async (req, res, next) => {
  const { position, status } = req.body;
  
  if (position === undefined) {
    return next(new ErrorResponse('Please provide a position', 400));
  }
  
  let task = await Task.findById(req.params.id);
  
  if (!task) {
    return next(
      new ErrorResponse(`Task not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(task.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${task.project}`, 404)
    );
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to update this task's position`, 403)
    );
  }
  
  // Update position
  task.position = position;
  
  // Update status if provided
  if (status) {
    task.status = status;
    
    // If status is 'done', set completedAt
    if (status === 'done' && !task.completedAt) {
      task.completedAt = Date.now();
    }
    
    // If status is not 'done', clear completedAt
    if (status !== 'done') {
      task.completedAt = undefined;
    }
  }
  
  await task.save();
  
  res.status(200).json({
    success: true,
    data: task
  });
});

module.exports = {
  createTask,
  getTasks,
  getTask,
  updateTask,
  deleteTask,
  addTaskComment,
  updateTaskStatus,
  updateTaskPosition
};