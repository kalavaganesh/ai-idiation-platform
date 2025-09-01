const Project = require('../models/Project');
const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Create a new project
// @route   POST /api/v1/projects
// @access  Private
const createProject = asyncHandler(async (req, res, next) => {
  // Add user to req.body
  req.body.owner = req.user.id;

  const project = await Project.create(req.body);

  res.status(201).json({
    success: true,
    data: project
  });
});

// @desc    Get all projects
// @route   GET /api/v1/projects
// @access  Private
const getProjects = asyncHandler(async (req, res, next) => {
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
  query = Project.find(JSON.parse(queryStr));

  // Find projects where user is owner or member
  query = query.find({
    $or: [
      { owner: req.user.id },
      { 'members.user': req.user.id }
    ]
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
    query = query.sort('-createdAt');
  }

  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const total = await Project.countDocuments();

  query = query.skip(startIndex).limit(limit);

  // Executing query
  const projects = await query;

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
    count: projects.length,
    pagination,
    data: projects
  });
});

// @desc    Get single project
// @route   GET /api/v1/projects/:id
// @access  Private
const getProject = asyncHandler(async (req, res, next) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return next(
        new ErrorResponse(`Project not found with id of ${req.params.id}`, 404)
    );
  }

  // Make sure user is project owner or member
  const isMember = project.members.some(
      member => member.user.toString() === req.user.id
  );

  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
        new ErrorResponse(`User ${req.user.id} is not authorized to access this project`, 403)
    );
  }

  res.status(200).json({
    success: true,
    data: project
  });
});

// @desc    Update project
// @route   PUT /api/v1/projects/:id
// @access  Private
const updateProject = asyncHandler(async (req, res, next) => {
  let project = await Project.findById(req.params.id);

  if (!project) {
    return next(
        new ErrorResponse(`Project not found with id of ${req.params.id}`, 404)
    );
  }

  // Make sure user is project owner or admin
  const isAdmin = project.members.some(
      member => member.user.toString() === req.user.id &&
          (member.role === 'admin' || member.role === 'project_manager')
  );

  if (project.owner.toString() !== req.user.id && !isAdmin) {
    return next(
        new ErrorResponse(`User ${req.user.id} is not authorized to update this project`, 403)
    );
  }

  project = await Project.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: project
  });
});

// @desc    Delete project
// @route   DELETE /api/v1/projects/:id
// @access  Private
const deleteProject = asyncHandler(async (req, res, next) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return next(
        new ErrorResponse(`Project not found with id of ${req.params.id}`, 404)
    );
  }

  // Make sure user is project owner
  if (project.owner.toString() !== req.user.id) {
    return next(
        new ErrorResponse(`User ${req.user.id} is not authorized to delete this project`, 403)
    );
  }

  // Use deleteOne instead of remove (deprecated)
  await Project.findByIdAndDelete(req.params.id);

  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Add project member
// @route   POST /api/v1/projects/:id/members
// @access  Private
const addProjectMember = asyncHandler(async (req, res, next) => {
  const { userId, role } = req.body;

  if (!userId) {
    return next(new ErrorResponse('Please provide a user ID', 400));
  }

  const project = await Project.findById(req.params.id);

  if (!project) {
    return next(
        new ErrorResponse(`Project not found with id of ${req.params.id}`, 404)
    );
  }

  // Make sure user is project owner or admin
  const isAdmin = project.members.some(
      member => member.user.toString() === req.user.id &&
          (member.role === 'admin' || member.role === 'project_manager')
  );

  if (project.owner.toString() !== req.user.id && !isAdmin) {
    return next(
        new ErrorResponse(`User ${req.user.id} is not authorized to add members to this project`, 403)
    );
  }

  // Check if user is already a member
  const isMember = project.members.some(
      member => member.user.toString() === userId
  );

  if (isMember) {
    return next(
        new ErrorResponse(`User ${userId} is already a member of this project`, 400)
    );
  }

  // Add user to members array
  project.members.push({
    user: userId,
    role: role || 'team_member',
    addedAt: Date.now()
  });

  await project.save();

  res.status(200).json({
    success: true,
    data: project
  });
});

// @desc    Remove project member
// @route   DELETE /api/v1/projects/:id/members/:userId
// @access  Private
const removeProjectMember = asyncHandler(async (req, res, next) => {
  const project = await Project.findById(req.params.id);

  if (!project) {
    return next(
        new ErrorResponse(`Project not found with id of ${req.params.id}`, 404)
    );
  }

  // Make sure user is project owner or admin
  const isAdmin = project.members.some(
      member => member.user.toString() === req.user.id &&
          (member.role === 'admin' || member.role === 'project_manager')
  );

  if (project.owner.toString() !== req.user.id && !isAdmin) {
    return next(
        new ErrorResponse(`User ${req.user.id} is not authorized to remove members from this project`, 403)
    );
  }

  // Make sure the member exists
  const memberExists = project.members.some(
      member => member.user.toString() === req.params.userId
  );

  if (!memberExists) {
    return next(
        new ErrorResponse(`User ${req.params.userId} is not a member of this project`, 404)
    );
  }

  // Cannot remove the owner
  if (project.owner.toString() === req.params.userId) {
    return next(
        new ErrorResponse(`Cannot remove the project owner`, 400)
    );
  }

  // Remove user from members array
  project.members = project.members.filter(
      member => member.user.toString() !== req.params.userId
  );

  await project.save();

  res.status(200).json({
    success: true,
    data: project
  });
});

// @desc    Update member role
// @route   PUT /api/v1/projects/:id/members/:userId
// @access  Private
const updateMemberRole = asyncHandler(async (req, res, next) => {
  const { role } = req.body;

  if (!role) {
    return next(new ErrorResponse('Please provide a role', 400));
  }

  const project = await Project.findById(req.params.id);

  if (!project) {
    return next(
        new ErrorResponse(`Project not found with id of ${req.params.id}`, 404)
    );
  }

  // Make sure user is project owner
  if (project.owner.toString() !== req.user.id) {
    return next(
        new ErrorResponse(`User ${req.user.id} is not authorized to update member roles`, 403)
    );
  }

  // Find the member
  const memberIndex = project.members.findIndex(
      member => member.user.toString() === req.params.userId
  );

  if (memberIndex === -1) {
    return next(
        new ErrorResponse(`User ${req.params.userId} is not a member of this project`, 404)
    );
  }

  // Cannot change the role of the owner
  if (project.owner.toString() === req.params.userId) {
    return next(
        new ErrorResponse(`Cannot change the role of the project owner`, 400)
    );
  }

  // Update the role
  project.members[memberIndex].role = role;

  await project.save();

  res.status(200).json({
    success: true,
    data: project
  });
});

module.exports = {
  createProject,
  getProjects,
  getProject,
  updateProject,
  deleteProject,
  addProjectMember,
  removeProjectMember,
  updateMemberRole
};