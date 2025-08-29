const Chat = require('../models/Chat');
const Project = require('../models/Project');
const Task = require('../models/Task');
const asyncHandler = require('../middleware/asyncHandler');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Create a new chat
// @route   POST /api/v1/chats
// @access  Private
const createChat = asyncHandler(async (req, res, next) => {
  req.body.createdBy = req.user.id;
  
  // Validate chat type
  if (!req.body.type || !['direct', 'group', 'project', 'task'].includes(req.body.type)) {
    return next(new ErrorResponse('Please provide a valid chat type', 400));
  }
  
  // Validate project or task reference based on type
  if (req.body.type === 'project' && !req.body.project) {
    return next(new ErrorResponse('Project chat requires a project reference', 400));
  }
  
  if (req.body.type === 'task' && !req.body.task) {
    return next(new ErrorResponse('Task chat requires a task reference', 400));
  }
  
  // Check if project exists for project chat
  if (req.body.type === 'project') {
    const project = await Project.findById(req.body.project);
    
    if (!project) {
      return next(
        new ErrorResponse(`Project not found with id of ${req.body.project}`, 404)
      );
    }
    
    // Make sure user is project owner or member
    const isMember = project.members.some(
      member => member.user.toString() === req.user.id
    );
    
    if (project.owner.toString() !== req.user.id && !isMember) {
      return next(
        new ErrorResponse(`User ${req.user.id} is not authorized to create chat for this project`, 403)
      );
    }
  }
  
  // Check if task exists for task chat
  if (req.body.type === 'task') {
    const task = await Task.findById(req.body.task);
    
    if (!task) {
      return next(
        new ErrorResponse(`Task not found with id of ${req.body.task}`, 404)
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
        new ErrorResponse(`User ${req.user.id} is not authorized to create chat for this task`, 403)
      );
    }
  }
  
  // For direct chat, check if participants are provided
  if (req.body.type === 'direct' && (!req.body.participants || req.body.participants.length === 0)) {
    // Add current user as participant
    req.body.participants = [{ user: req.user.id, role: 'admin' }];
  } else if (!req.body.participants || req.body.participants.length === 0) {
    // For other chat types, add current user as participant if not provided
    req.body.participants = [{ user: req.user.id, role: 'admin' }];
  }
  
  // Make sure current user is in participants
  const isParticipant = req.body.participants.some(
    participant => participant.user.toString() === req.user.id
  );
  
  if (!isParticipant) {
    req.body.participants.push({ user: req.user.id, role: 'admin' });
  }
  
  const chat = await Chat.create(req.body);
  
  res.status(201).json({
    success: true,
    data: chat
  });
});

// @desc    Get all chats for user
// @route   GET /api/v1/chats
// @access  Private
const getChats = asyncHandler(async (req, res, next) => {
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
  query = Chat.find({
    ...JSON.parse(queryStr),
    'participants.user': req.user.id,
    isActive: true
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
  const total = await Chat.countDocuments({ 'participants.user': req.user.id, isActive: true });
  
  query = query.skip(startIndex).limit(limit);
  
  // Populate
  query = query.populate('participants.user', 'name email')
               .populate('createdBy', 'name email')
               .populate('project', 'name')
               .populate('task', 'title');
  
  // Executing query
  const chats = await query;
  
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
  
  // Calculate unread messages for each chat
  const chatsWithUnreadCount = chats.map(chat => {
    const chatObj = chat.toObject();
    chatObj.unreadCount = chat.getUnreadCount(req.user.id);
    return chatObj;
  });
  
  res.status(200).json({
    success: true,
    count: chats.length,
    pagination,
    data: chatsWithUnreadCount
  });
});

// @desc    Get single chat
// @route   GET /api/v1/chats/:id
// @access  Private
const getChat = asyncHandler(async (req, res, next) => {
  const chat = await Chat.findById(req.params.id)
    .populate('participants.user', 'name email')
    .populate('createdBy', 'name email')
    .populate('project', 'name')
    .populate('task', 'title')
    .populate('messages.sender', 'name email')
    .populate('messages.readBy.user', 'name email');
  
  if (!chat) {
    return next(
      new ErrorResponse(`Chat not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Make sure user is a participant
  const isParticipant = chat.participants.some(
    participant => participant.user._id.toString() === req.user.id
  );
  
  if (!isParticipant) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to access this chat`, 403)
    );
  }
  
  // Mark messages as read
  await chat.markAsRead(req.user.id);
  
  res.status(200).json({
    success: true,
    data: chat
  });
});

// @desc    Update chat
// @route   PUT /api/v1/chats/:id
// @access  Private
const updateChat = asyncHandler(async (req, res, next) => {
  let chat = await Chat.findById(req.params.id);
  
  if (!chat) {
    return next(
      new ErrorResponse(`Chat not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Make sure user is a participant with admin role
  const isAdmin = chat.participants.some(
    participant => participant.user.toString() === req.user.id && participant.role === 'admin'
  );
  
  if (!isAdmin) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to update this chat`, 403)
    );
  }
  
  // Don't allow changing type or references
  delete req.body.type;
  delete req.body.project;
  delete req.body.task;
  delete req.body.messages;
  delete req.body.createdBy;
  delete req.body.createdAt;
  
  chat = await Chat.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });
  
  res.status(200).json({
    success: true,
    data: chat
  });
});

// @desc    Delete chat (set isActive to false)
// @route   DELETE /api/v1/chats/:id
// @access  Private
const deleteChat = asyncHandler(async (req, res, next) => {
  const chat = await Chat.findById(req.params.id);
  
  if (!chat) {
    return next(
      new ErrorResponse(`Chat not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Make sure user is a participant with admin role
  const isAdmin = chat.participants.some(
    participant => participant.user.toString() === req.user.id && participant.role === 'admin'
  );
  
  if (!isAdmin && chat.createdBy.toString() !== req.user.id) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to delete this chat`, 403)
    );
  }
  
  // Set isActive to false instead of deleting
  chat.isActive = false;
  await chat.save();
  
  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Add message to chat
// @route   POST /api/v1/chats/:id/messages
// @access  Private
const addMessage = asyncHandler(async (req, res, next) => {
  const { content, attachments } = req.body;
  
  if (!content && (!attachments || attachments.length === 0)) {
    return next(new ErrorResponse('Please provide message content or attachments', 400));
  }
  
  let chat = await Chat.findById(req.params.id);
  
  if (!chat) {
    return next(
      new ErrorResponse(`Chat not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Make sure user is a participant
  const isParticipant = chat.participants.some(
    participant => participant.user.toString() === req.user.id
  );
  
  if (!isParticipant) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to send messages in this chat`, 403)
    );
  }
  
  // Check if chat is active
  if (!chat.isActive) {
    return next(
      new ErrorResponse('This chat is no longer active', 400)
    );
  }
  
  // Create message data
  const messageData = {
    content: content || '',
    sender: req.user.id,
    timestamp: Date.now(),
    readBy: [{ user: req.user.id, readAt: Date.now() }]
  };
  
  // Add attachments if provided
  if (attachments && attachments.length > 0) {
    messageData.attachments = attachments;
  }
  
  // Process mentions if any
  if (content && content.includes('@')) {
    const mentionRegex = /@\[([^\]]+)\]\(([^)]+)\)/g;
    const mentions = [];
    let match;
    
    while ((match = mentionRegex.exec(content)) !== null) {
      const userId = match[2];
      
      // Check if user is a participant
      const isUserParticipant = chat.participants.some(
        participant => participant.user.toString() === userId
      );
      
      if (isUserParticipant) {
        mentions.push({
          user: userId,
          notified: false
        });
      }
    }
    
    if (mentions.length > 0) {
      messageData.mentions = mentions;
    }
  }
  
  // Add message
  await chat.addMessage(messageData);
  
  // Update last seen for the sender
  const participantIndex = chat.participants.findIndex(
    participant => participant.user.toString() === req.user.id
  );
  
  if (participantIndex >= 0) {
    chat.participants[participantIndex].lastSeen = Date.now();
    await chat.save();
  }
  
  // Get updated chat with populated fields
  chat = await Chat.findById(req.params.id)
    .populate('messages.sender', 'name email')
    .populate('messages.readBy.user', 'name email')
    .populate('messages.mentions.user', 'name email');
  
  const newMessage = chat.messages[chat.messages.length - 1];
  
  res.status(201).json({
    success: true,
    data: newMessage
  });
});

// @desc    Get messages for a chat
// @route   GET /api/v1/chats/:id/messages
// @access  Private
const getMessages = asyncHandler(async (req, res, next) => {
  const chat = await Chat.findById(req.params.id)
    .populate('messages.sender', 'name email')
    .populate('messages.readBy.user', 'name email')
    .populate('messages.mentions.user', 'name email');
  
  if (!chat) {
    return next(
      new ErrorResponse(`Chat not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Make sure user is a participant
  const isParticipant = chat.participants.some(
    participant => participant.user.toString() === req.user.id
  );
  
  if (!isParticipant) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to access this chat`, 403)
    );
  }
  
  // Pagination
  const page = parseInt(req.query.page, 10) || 1;
  const limit = parseInt(req.query.limit, 10) || 50;
  
  // Get messages in reverse order (newest first)
  const messages = chat.messages
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice((page - 1) * limit, page * limit)
    .reverse(); // Reverse back to chronological order
  
  // Mark messages as read
  await chat.markAsRead(req.user.id);
  
  res.status(200).json({
    success: true,
    count: messages.length,
    data: messages
  });
});

// @desc    Add participant to chat
// @route   POST /api/v1/chats/:id/participants
// @access  Private
const addParticipant = asyncHandler(async (req, res, next) => {
  const { userId, role } = req.body;
  
  if (!userId) {
    return next(new ErrorResponse('Please provide a user ID', 400));
  }
  
  let chat = await Chat.findById(req.params.id);
  
  if (!chat) {
    return next(
      new ErrorResponse(`Chat not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Make sure user is a participant with admin role
  const isAdmin = chat.participants.some(
    participant => participant.user.toString() === req.user.id && participant.role === 'admin'
  );
  
  if (!isAdmin) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to add participants to this chat`, 403)
    );
  }
  
  // Check if user is already a participant
  const isParticipant = chat.participants.some(
    participant => participant.user.toString() === userId
  );
  
  if (isParticipant) {
    return next(
      new ErrorResponse(`User ${userId} is already a participant in this chat`, 400)
    );
  }
  
  // Add user to participants
  chat.participants.push({
    user: userId,
    role: role || 'member',
    joinedAt: Date.now()
  });
  
  await chat.save();
  
  // Get updated chat with populated fields
  chat = await Chat.findById(req.params.id)
    .populate('participants.user', 'name email');
  
  res.status(200).json({
    success: true,
    data: chat
  });
});

// @desc    Remove participant from chat
// @route   DELETE /api/v1/chats/:id/participants/:userId
// @access  Private
const removeParticipant = asyncHandler(async (req, res, next) => {
  let chat = await Chat.findById(req.params.id);
  
  if (!chat) {
    return next(
      new ErrorResponse(`Chat not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Make sure user is a participant with admin role or is removing themselves
  const isAdmin = chat.participants.some(
    participant => participant.user.toString() === req.user.id && participant.role === 'admin'
  );
  
  const isSelfRemoval = req.user.id === req.params.userId;
  
  if (!isAdmin && !isSelfRemoval) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to remove participants from this chat`, 403)
    );
  }
  
  // Make sure the participant exists
  const participantExists = chat.participants.some(
    participant => participant.user.toString() === req.params.userId
  );
  
  if (!participantExists) {
    return next(
      new ErrorResponse(`User ${req.params.userId} is not a participant in this chat`, 404)
    );
  }
  
  // Remove user from participants
  chat.participants = chat.participants.filter(
    participant => participant.user.toString() !== req.params.userId
  );
  
  // If no participants left with admin role, assign admin role to the first participant
  const hasAdmin = chat.participants.some(participant => participant.role === 'admin');
  
  if (!hasAdmin && chat.participants.length > 0) {
    chat.participants[0].role = 'admin';
  }
  
  await chat.save();
  
  // Get updated chat with populated fields
  chat = await Chat.findById(req.params.id)
    .populate('participants.user', 'name email');
  
  res.status(200).json({
    success: true,
    data: chat
  });
});

// @desc    Update participant role
// @route   PUT /api/v1/chats/:id/participants/:userId
// @access  Private
const updateParticipantRole = asyncHandler(async (req, res, next) => {
  const { role } = req.body;
  
  if (!role || !['admin', 'member'].includes(role)) {
    return next(new ErrorResponse('Please provide a valid role (admin or member)', 400));
  }
  
  let chat = await Chat.findById(req.params.id);
  
  if (!chat) {
    return next(
      new ErrorResponse(`Chat not found with id of ${req.params.id}`, 404)
    );
  }
  
  // Make sure user is a participant with admin role
  const isAdmin = chat.participants.some(
    participant => participant.user.toString() === req.user.id && participant.role === 'admin'
  );
  
  if (!isAdmin) {
    return next(
      new ErrorResponse(`User ${req.user.id} is not authorized to update participant roles in this chat`, 403)
    );
  }
  
  // Find the participant
  const participantIndex = chat.participants.findIndex(
    participant => participant.user.toString() === req.params.userId
  );
  
  if (participantIndex === -1) {
    return next(
      new ErrorResponse(`User ${req.params.userId} is not a participant in this chat`, 404)
    );
  }
  
  // Update the role
  chat.participants[participantIndex].role = role;
  
  await chat.save();
  
  // Get updated chat with populated fields
  chat = await Chat.findById(req.params.id)
    .populate('participants.user', 'name email');
  
  res.status(200).json({
    success: true,
    data: chat
  });
});

module.exports = {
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
};