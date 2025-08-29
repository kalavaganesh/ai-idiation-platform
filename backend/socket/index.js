const socketIo = require('socket.io');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Whiteboard = require('../models/Whiteboard');
const Chat = require('../models/Chat');

// Socket.IO setup and event handlers
const setupSocketIO = (server) => {
  const io = socketIo(server, {
    cors: {
      origin: process.env.CLIENT_URL || 'http://localhost:3001',
      methods: ['GET', 'POST'],
      credentials: true
    }
  });

  // Authentication middleware for Socket.IO
  io.use(async (socket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error: Token not provided'));
      }
      
      // Verify token
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      
      // Get user from database
      const user = await User.findById(decoded.id);
      
      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }
      
      // Attach user to socket
      socket.user = {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      };
      
      next();
    } catch (error) {
      return next(new Error('Authentication error: ' + error.message));
    }
  });

  // Connection event
  io.on('connection', (socket) => {
    console.log(`User connected: ${socket.user.name} (${socket.id})`);
    
    // Join a room (project, whiteboard, chat)
    socket.on('joinRoom', async (data) => {
      const { roomType, roomId } = data;
      
      if (!roomType || !roomId) {
        socket.emit('error', { message: 'Room type and ID are required' });
        return;
      }
      
      const roomName = `${roomType}-${roomId}`;
      
      // Join the room
      socket.join(roomName);
      console.log(`${socket.user.name} joined room: ${roomName}`);
      
      // Notify others in the room
      socket.to(roomName).emit('userJoined', {
        user: {
          id: socket.user.id,
          name: socket.user.name
        },
        timestamp: new Date()
      });
      
      // Update user activity for whiteboards
      if (roomType === 'whiteboard') {
        try {
          const whiteboard = await Whiteboard.findById(roomId);
          if (whiteboard) {
            await whiteboard.updateUserActivity(socket.user.id);
          }
        } catch (error) {
          console.error('Error updating whiteboard user activity:', error);
        }
      }
    });
    
    // Leave a room
    socket.on('leaveRoom', (data) => {
      const { roomType, roomId } = data;
      
      if (!roomType || !roomId) {
        socket.emit('error', { message: 'Room type and ID are required' });
        return;
      }
      
      const roomName = `${roomType}-${roomId}`;
      
      // Leave the room
      socket.leave(roomName);
      console.log(`${socket.user.name} left room: ${roomName}`);
      
      // Notify others in the room
      socket.to(roomName).emit('userLeft', {
        user: {
          id: socket.user.id,
          name: socket.user.name
        },
        timestamp: new Date()
      });
    });
    
    // Whiteboard events
    setupWhiteboardEvents(socket, io);
    
    // Chat events
    setupChatEvents(socket, io);
    
    // Disconnect event
    socket.on('disconnect', () => {
      console.log(`User disconnected: ${socket.user.name} (${socket.id})`);
    });
  });
  
  return io;
};

// Whiteboard-specific event handlers
const setupWhiteboardEvents = (socket, io) => {
  // Drawing event
  socket.on('drawing', (data) => {
    const { roomId, ...drawingData } = data;
    const roomName = `whiteboard-${roomId}`;
    
    // Add user info to drawing data
    const drawingWithUser = {
      ...drawingData,
      user: {
        id: socket.user.id,
        name: socket.user.name
      },
      timestamp: new Date()
    };
    
    // Broadcast to others in the room
    socket.to(roomName).emit('drawing', drawingWithUser);
  });
  
  // Add shape/element event
  socket.on('addElement', async (data) => {
    const { roomId, element } = data;
    const roomName = `whiteboard-${roomId}`;
    
    // Add user info to element data
    const elementWithUser = {
      ...element,
      createdBy: socket.user.id,
      createdAt: new Date()
    };
    
    // Broadcast to others in the room
    socket.to(roomName).emit('elementAdded', elementWithUser);
    
    // Save to database
    try {
      const whiteboard = await Whiteboard.findById(roomId);
      if (whiteboard) {
        whiteboard.elements.push(elementWithUser);
        
        // Add to history
        whiteboard.history.push({
          action: 'add',
          elements: [{
            elementId: elementWithUser._id,
            after: elementWithUser
          }],
          user: socket.user.id,
          timestamp: new Date()
        });
        
        await whiteboard.save();
      }
    } catch (error) {
      console.error('Error saving whiteboard element:', error);
    }
  });
  
  // Update element event
  socket.on('updateElement', async (data) => {
    const { roomId, elementId, updates } = data;
    const roomName = `whiteboard-${roomId}`;
    
    // Add user info to update data
    const updateWithUser = {
      ...updates,
      lastModifiedBy: socket.user.id,
      lastModifiedAt: new Date()
    };
    
    // Broadcast to others in the room
    socket.to(roomName).emit('elementUpdated', {
      elementId,
      updates: updateWithUser
    });
    
    // Save to database
    try {
      const whiteboard = await Whiteboard.findById(roomId);
      if (whiteboard) {
        const elementIndex = whiteboard.elements.findIndex(
          element => element._id.toString() === elementId
        );
        
        if (elementIndex !== -1) {
          // Store original for history
          const originalElement = { ...whiteboard.elements[elementIndex].toObject() };
          
          // Update element
          Object.keys(updates).forEach(key => {
            whiteboard.elements[elementIndex][key] = updates[key];
          });
          
          whiteboard.elements[elementIndex].lastModifiedBy = socket.user.id;
          whiteboard.elements[elementIndex].lastModifiedAt = new Date();
          
          // Add to history
          whiteboard.history.push({
            action: 'update',
            elements: [{
              elementId,
              before: originalElement,
              after: whiteboard.elements[elementIndex]
            }],
            user: socket.user.id,
            timestamp: new Date()
          });
          
          await whiteboard.save();
        }
      }
    } catch (error) {
      console.error('Error updating whiteboard element:', error);
    }
  });
  
  // Delete element event
  socket.on('deleteElement', async (data) => {
    const { roomId, elementId } = data;
    const roomName = `whiteboard-${roomId}`;
    
    // Broadcast to others in the room
    socket.to(roomName).emit('elementDeleted', {
      elementId,
      deletedBy: {
        id: socket.user.id,
        name: socket.user.name
      },
      timestamp: new Date()
    });
    
    // Save to database
    try {
      const whiteboard = await Whiteboard.findById(roomId);
      if (whiteboard) {
        const elementIndex = whiteboard.elements.findIndex(
          element => element._id.toString() === elementId
        );
        
        if (elementIndex !== -1) {
          // Store original for history
          const originalElement = { ...whiteboard.elements[elementIndex].toObject() };
          
          // Add to history before removing
          whiteboard.history.push({
            action: 'delete',
            elements: [{
              elementId,
              before: originalElement
            }],
            user: socket.user.id,
            timestamp: new Date()
          });
          
          // Remove element
          whiteboard.elements.splice(elementIndex, 1);
          
          await whiteboard.save();
        }
      }
    } catch (error) {
      console.error('Error deleting whiteboard element:', error);
    }
  });
  
  // Update canvas state event
  socket.on('updateCanvas', async (data) => {
    const { roomId, canvasState } = data;
    const roomName = `whiteboard-${roomId}`;
    
    // Broadcast to others in the room
    socket.to(roomName).emit('canvasUpdated', {
      canvasState,
      updatedBy: {
        id: socket.user.id,
        name: socket.user.name
      },
      timestamp: new Date()
    });
    
    // Save to database
    try {
      const whiteboard = await Whiteboard.findById(roomId);
      if (whiteboard) {
        whiteboard.canvasState = canvasState;
        await whiteboard.save();
      }
    } catch (error) {
      console.error('Error updating canvas state:', error);
    }
  });
  
  // Cursor position event
  socket.on('cursorPosition', (data) => {
    const { roomId, position } = data;
    const roomName = `whiteboard-${roomId}`;
    
    // Broadcast to others in the room
    socket.to(roomName).emit('cursorMoved', {
      position,
      user: {
        id: socket.user.id,
        name: socket.user.name
      }
    });
  });
};

// Chat-specific event handlers
const setupChatEvents = (socket, io) => {
  // Send message event
  socket.on('sendMessage', async (data) => {
    const { chatId, content, attachments, mentions } = data;
    const roomName = `chat-${chatId}`;
    
    // Create message data
    const messageData = {
      content: content || '',
      sender: socket.user.id,
      timestamp: new Date(),
      readBy: [{ user: socket.user.id, readAt: new Date() }]
    };
    
    // Add attachments if provided
    if (attachments && attachments.length > 0) {
      messageData.attachments = attachments;
    }
    
    // Add mentions if provided
    if (mentions && mentions.length > 0) {
      messageData.mentions = mentions.map(userId => ({
        user: userId,
        notified: false
      }));
    }
    
    try {
      // Save to database
      const chat = await Chat.findById(chatId);
      if (chat) {
        // Add message
        await chat.addMessage(messageData);
        
        // Get updated chat with populated fields
        const updatedChat = await Chat.findById(chatId)
          .populate('messages.sender', 'name email')
          .populate('messages.readBy.user', 'name email')
          .populate('messages.mentions.user', 'name email');
        
        const newMessage = updatedChat.messages[updatedChat.messages.length - 1];
        
        // Broadcast to others in the room
        io.to(roomName).emit('messageReceived', {
          message: newMessage,
          chat: chatId
        });
      }
    } catch (error) {
      console.error('Error sending message:', error);
      socket.emit('error', { message: 'Failed to send message' });
    }
  });
  
  // Typing indicator event
  socket.on('typing', (data) => {
    const { chatId } = data;
    const roomName = `chat-${chatId}`;
    
    // Broadcast to others in the room
    socket.to(roomName).emit('userTyping', {
      user: {
        id: socket.user.id,
        name: socket.user.name
      },
      timestamp: new Date()
    });
  });
  
  // Mark messages as read event
  socket.on('markAsRead', async (data) => {
    const { chatId } = data;
    const roomName = `chat-${chatId}`;
    
    try {
      // Update in database
      const chat = await Chat.findById(chatId);
      if (chat) {
        await chat.markAsRead(socket.user.id);
        
        // Broadcast to others in the room
        socket.to(roomName).emit('messagesRead', {
          user: {
            id: socket.user.id,
            name: socket.user.name
          },
          timestamp: new Date()
        });
      }
    } catch (error) {
      console.error('Error marking messages as read:', error);
    }
  });
};

module.exports = setupSocketIO;