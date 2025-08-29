const Idea = require('../models/Idea');
const Project = require('../models/Project');
const geminiService = require('../services/geminiService');
const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Create a new idea
// @route   POST /api/v1/projects/:projectId/ideas
// @access  Private
const createIdea = asyncHandler(async (req, res, next) => {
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
      new ErrorResponse(`User ${req.user.id} is not authorized to add ideas to this project`, 403)
    );
  }
  
  const idea = await Idea.create(req.body);
  
  res.status(201).json({
    success: true,
    data: idea
  });
});

// @desc    Generate idea with AI and save
// @route   POST /api/v1/projects/:projectId/ideas/generate
// @access  Private
const generateIdea = asyncHandler(async (req, res, next) => {
  const { topic, category } = req.body;
  
  if (!topic) {
    return next(new ErrorResponse('Please provide a topic for idea generation', 400));
  }
  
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
      new ErrorResponse(`User ${req.user.id} is not authorized to generate ideas for this project`, 403)
    );
  }
  
  try {
    // Generate idea using AI
    const generatedContent = await geminiService.generateIdea(topic, category || 'general');
    
    // Parse the content to extract title and content
    let title = topic;
    let content = generatedContent;
    
    // Try to extract title from the generated content
    const titleMatch = generatedContent.match(/^(.*?)(?:\n|$)/);
    if (titleMatch && titleMatch[1]) {
      title = titleMatch[1].replace(/^#+ /, '').trim();
      content = generatedContent.replace(titleMatch[0], '').trim();
    }
    
    // Create the idea
    const idea = await Idea.create({
      title,
      content,
      project: req.params.projectId,
      createdBy: req.user.id,
      category: category || 'general',
      isAIGenerated: true,
      aiPrompt: topic,
      status: 'new'
    });
    
    res.status(201).json({
      success: true,
      data: idea
    });
  } catch (error) {
    return next(
      new ErrorResponse(`Error generating idea: ${error.message}`, 500)
    );
  }
});

// @desc    Get all ideas for a project
// @route   GET /api/v1/projects/:projectId/ideas
// @access  Private
const getIdeas = asyncHandler(async (req, res, next) => {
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
      new ErrorResponse(`User ${req.user.id} is not authorized to view ideas in this project`, 403)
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
  query = Idea.find({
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
    query = query.sort('-createdAt');
  }
  
  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 10;
  const startIndex = (page - 1) * limit;
  const endIndex = page * limit;
  const total = await Idea.countDocuments({ project: req.params.projectId });
  
  query = query.skip(startIndex).limit(limit);
  
  // Populate
  query = query.populate('createdBy', 'name email');
  
  // Executing query
  const ideas = await query;
  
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
    count: ideas.length,
    pagination,
    data: ideas
  });
});

// @desc    Get single idea
// @route   GET /api/v1/ideas/:id
// @access  Private
const getIdea = asyncHandler(async (req, res, next) => {
  const idea = await Idea.findById(req.params.id)
    .populate('createdBy', 'name email')
    .populate('comments.user', 'name email');
  
  if (!idea) {
    return next(
      new ErrorResponse(`Idea not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(idea.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${idea.project}`, 404)
    );
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to view this idea`, 403)
    );
  }
  
  res.status(200).json({
    success: true,
    data: idea
  });
});

// @desc    Update idea
// @route   PUT /api/v1/ideas/:id
// @access  Private
const updateIdea = asyncHandler(async (req, res, next) => {
  let idea = await Idea.findById(req.params.id);
  
  if (!idea) {
    return next(
      new ErrorResponse(`Idea not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(idea.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${idea.project}`, 404)
    );
  }
  
  // Make sure user is project owner, admin, or idea creator
  const isAdmin = project.members.some(
    member => member.user.toString() === req.user.id && 
    (member.role === 'admin' || member.role === 'project_manager')
  );
  
  if (
    project.owner.toString() !== req.user.id && 
    !isAdmin && 
    idea.createdBy.toString() !== req.user.id
  ) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to update this idea`, 403)
    );
  }
  
  idea = await Idea.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  
  res.status(200).json({
    success: true,
    data: idea
  });
});

// @desc    Delete idea
// @route   DELETE /api/v1/ideas/:id
// @access  Private
const deleteIdea = asyncHandler(async (req, res, next) => {
  const idea = await Idea.findById(req.params.id);
  
  if (!idea) {
    return next(
      new ErrorResponse(`Idea not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(idea.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${idea.project}`, 404)
    );
  }
  
  // Make sure user is project owner, admin, or idea creator
  const isAdmin = project.members.some(
    member => member.user.toString() === req.user.id && 
    (member.role === 'admin' || member.role === 'project_manager')
  );
  
  if (
    project.owner.toString() !== req.user.id && 
    !isAdmin && 
    idea.createdBy.toString() !== req.user.id
  ) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to delete this idea`, 403)
    );
  }
  
  await idea.remove();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Add comment to idea
// @route   POST /api/v1/ideas/:id/comments
// @access  Private
const addIdeaComment = asyncHandler(async (req, res, next) => {
  const { text } = req.body;
  
  if (!text) {
    return next(new ErrorResponse('Please provide comment text', 400));
  }
  
  let idea = await Idea.findById(req.params.id);
  
  if (!idea) {
    return next(
      new ErrorResponse(`Idea not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(idea.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${idea.project}`, 404)
    );
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to comment on this idea`, 403)
    );
  }
  
  // Add comment
  idea.comments.push({
    text,
    user: req.user.id,
    createdAt: Date.now()
  });
  
  await idea.save();
  
  res.status(200).json({
    success: true,
    data: idea
  });
});

// @desc    Vote on idea
// @route   PUT /api/v1/ideas/:id/vote
// @access  Private
const voteOnIdea = asyncHandler(async (req, res, next) => {
  const { voteType } = req.body;
  
  if (!voteType || !['up', 'down', 'none'].includes(voteType)) {
    return next(new ErrorResponse('Please provide a valid vote type (up, down, or none)', 400));
  }
  
  let idea = await Idea.findById(req.params.id);
  
  if (!idea) {
    return next(
      new ErrorResponse(`Idea not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(idea.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${idea.project}`, 404)
    );
  }
  
  // Make sure user is project owner or member
  const isMember = project.members.some(
    member => member.user.toString() === req.user.id
  );
  
  if (project.owner.toString() !== req.user.id && !isMember) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to vote on this idea`, 403)
    );
  }
  
  // Initialize votes if they don't exist
  if (!idea.votes) {
    idea.votes = { up: [], down: [] };
  }
  
  // Remove user from both up and down votes
  idea.votes.up = idea.votes.up.filter(
    userId => userId.toString() !== req.user.id
  );
  
  idea.votes.down = idea.votes.down.filter(
    userId => userId.toString() !== req.user.id
  );
  
  // Add user to the appropriate vote array if not 'none'
  if (voteType === 'up') {
    idea.votes.up.push(req.user.id);
  } else if (voteType === 'down') {
    idea.votes.down.push(req.user.id);
  }
  
  await idea.save();
  
  res.status(200).json({
    success: true,
    data: idea
  });
});

// @desc    Update idea status
// @route   PUT /api/v1/ideas/:id/status
// @access  Private
const updateIdeaStatus = asyncHandler(async (req, res, next) => {
  const { status } = req.body;
  
  if (!status) {
    return next(new ErrorResponse('Please provide a status', 400));
  }
  
  let idea = await Idea.findById(req.params.id);
  
  if (!idea) {
    return next(
      new ErrorResponse(`Idea not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(idea.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${idea.project}`, 404)
    );
  }
  
  // Make sure user is project owner or admin
  const isAdmin = project.members.some(
    member => member.user.toString() === req.user.id && 
    (member.role === 'admin' || member.role === 'project_manager')
  );
  
  if (project.owner.toString() !== req.user.id && !isAdmin) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to update this idea's status`, 403)
    );
  }
  
  idea.status = status;
  
  await idea.save();
  
  res.status(200).json({
    success: true,
    data: idea
  });
});

// @desc    Improve idea with AI
// @route   POST /api/v1/ideas/:id/improve
// @access  Private
const improveIdea = asyncHandler(async (req, res, next) => {
  const { improvementAreas } = req.body;
  
  if (!improvementAreas) {
    return next(new ErrorResponse('Please provide improvement areas', 400));
  }
  
  let idea = await Idea.findById(req.params.id);
  
  if (!idea) {
    return next(
      new ErrorResponse(`Idea not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Check if project exists
  const project = await Project.findById(idea.project);
  
  if (!project) {
    return next(
      new ErrorResponse(`Project not found with id of ${idea.project}`, 404)
    );
  }
  
  // Make sure user is project owner, admin, or idea creator
  const isAdmin = project.members.some(
    member => member.user.toString() === req.user.id && 
    (member.role === 'admin' || member.role === 'project_manager')
  );
  
  if (
    project.owner.toString() !== req.user.id && 
    !isAdmin && 
    idea.createdBy.toString() !== req.user.id
  ) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to improve this idea`, 403)
    );
  }
  
  try {
    // Generate improved idea using AI
    const currentContent = `${idea.title}\n\n${idea.content}`;
    const improvedContent = await geminiService.improveSolution(currentContent, improvementAreas);
    
    // Parse the content to extract title and content
    let title = idea.title;
    let content = improvedContent;
    
    // Try to extract title from the improved content
    const titleMatch = improvedContent.match(/^(.*?)(?:\n|$)/);
    if (titleMatch && titleMatch[1]) {
      title = titleMatch[1].replace(/^#+ /, '').trim();
      content = improvedContent.replace(titleMatch[0], '').trim();
    }
    
    // Update the idea
    idea.title = title;
    idea.content = content;
    idea.isAIGenerated = true;
    
    await idea.save();
    
    res.status(200).json({
      success: true,
      data: idea
    });
  } catch (error) {
    return next(
      new ErrorResponse(`Error improving idea: ${error.message}`, 500)
    );
  }
});

module.exports = {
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
};