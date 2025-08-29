const mongoose = require('mongoose');

const MessageSchema = new mongoose.Schema({
  content: {
    type: String,
    required: [true, 'Message content is required'],
    trim: true
  },
  sender: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  readBy: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    readAt: {
      type: Date,
      default: Date.now
    }
  }],
  attachments: [{
    name: String,
    url: String,
    type: String,
    size: Number
  }],
  reactions: [{
    emoji: String,
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }
  }],
  isEdited: {
    type: Boolean,
    default: false
  },
  editHistory: [{
    content: String,
    editedAt: {
      type: Date,
      default: Date.now
    }
  }],
  mentions: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    notified: {
      type: Boolean,
      default: false
    }
  }]
});

const ChatSchema = new mongoose.Schema({
  name: {
    type: String,
    trim: true
  },
  type: {
    type: String,
    enum: ['direct', 'group', 'project', 'task'],
    required: true
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project'
  },
  task: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Task'
  },
  participants: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    role: {
      type: String,
      enum: ['admin', 'member'],
      default: 'member'
    },
    joinedAt: {
      type: Date,
      default: Date.now
    },
    lastSeen: {
      type: Date
    }
  }],
  messages: [MessageSchema],
  isActive: {
    type: Boolean,
    default: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: {
    type: Date,
    default: Date.now
  }
});

// Pre-save hook to update the updatedAt field
ChatSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Method to add a message
ChatSchema.methods.addMessage = function(messageData) {
  this.messages.push(messageData);
  return this.save();
};

// Method to mark messages as read
ChatSchema.methods.markAsRead = function(userId) {
  const now = Date.now();
  
  // Find messages not read by this user
  this.messages.forEach(message => {
    const userHasRead = message.readBy.some(
      readRecord => readRecord.user.toString() === userId.toString()
    );
    
    if (!userHasRead) {
      message.readBy.push({
        user: userId,
        readAt: now
      });
    }
  });
  
  // Update last seen for the participant
  const participantIndex = this.participants.findIndex(
    participant => participant.user.toString() === userId.toString()
  );
  
  if (participantIndex >= 0) {
    this.participants[participantIndex].lastSeen = now;
  }
  
  return this.save();
};

// Virtual for unread message count for a specific user
ChatSchema.methods.getUnreadCount = function(userId) {
  return this.messages.filter(message => 
    !message.readBy.some(readRecord => 
      readRecord.user.toString() === userId.toString()
    )
  ).length;
};

// Virtual for last message
ChatSchema.virtual('lastMessage').get(function() {
  if (this.messages.length === 0) return null;
  return this.messages[this.messages.length - 1];
});

// Set virtuals to true when converting to JSON
ChatSchema.set('toJSON', { virtuals: true });
ChatSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Chat', ChatSchema);