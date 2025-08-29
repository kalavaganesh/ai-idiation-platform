const mongoose = require('mongoose');

const WhiteboardSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a whiteboard name'],
    trim: true,
    maxlength: [100, 'Whiteboard name cannot be more than 100 characters']
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  // Store the current state of the whiteboard
  canvasState: {
    type: String, // JSON string of the canvas state
    default: '{"objects":[],"background":"#ffffff"}'
  },
  // Store individual elements for easier manipulation
  elements: [{
    type: {
      type: String,
      enum: ['shape', 'text', 'line', 'image', 'sticky_note'],
      required: true
    },
    data: {
      type: Object, // Store element-specific data
      required: true
    },
    position: {
      x: Number,
      y: Number
    },
    size: {
      width: Number,
      height: Number
    },
    style: {
      type: Object // Store styling information
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    lastModifiedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    lastModifiedAt: {
      type: Date
    }
  }],
  // Store history of changes for undo/redo functionality
  history: [{
    action: {
      type: String,
      enum: ['add', 'update', 'delete', 'clear', 'bulk'],
      required: true
    },
    elements: [{
      elementId: String,
      before: Object,
      after: Object
    }],
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    timestamp: {
      type: Date,
      default: Date.now
    }
  }],
  // Track active users for collaboration
  activeUsers: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    lastActive: {
      type: Date,
      default: Date.now
    },
    cursorPosition: {
      x: Number,
      y: Number
    }
  }],
  // Whiteboard settings
  settings: {
    width: {
      type: Number,
      default: 1920
    },
    height: {
      type: Number,
      default: 1080
    },
    background: {
      type: String,
      default: '#ffffff'
    },
    isPublic: {
      type: Boolean,
      default: false
    },
    allowAnonymousEdits: {
      type: Boolean,
      default: false
    }
  },
  // Snapshots for version control
  snapshots: [{
    name: {
      type: String,
      required: true
    },
    canvasState: {
      type: String, // JSON string of the canvas state
      required: true
    },
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    description: String
  }],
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
WhiteboardSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Method to create a snapshot
WhiteboardSchema.methods.createSnapshot = function(name, description, userId) {
  this.snapshots.push({
    name,
    canvasState: this.canvasState,
    createdBy: userId,
    createdAt: Date.now(),
    description
  });
  return this.save();
};

// Method to restore a snapshot
WhiteboardSchema.methods.restoreSnapshot = function(snapshotId) {
  const snapshot = this.snapshots.id(snapshotId);
  if (!snapshot) {
    throw new Error('Snapshot not found');
  }
  
  this.canvasState = snapshot.canvasState;
  
  // Add to history
  this.history.push({
    action: 'bulk',
    elements: [{
      elementId: 'canvas',
      before: this.canvasState,
      after: snapshot.canvasState
    }],
    timestamp: Date.now()
  });
  
  return this.save();
};

// Method to update user activity
WhiteboardSchema.methods.updateUserActivity = function(userId, cursorPosition) {
  const userIndex = this.activeUsers.findIndex(
    activeUser => activeUser.user.toString() === userId.toString()
  );
  
  if (userIndex >= 0) {
    this.activeUsers[userIndex].lastActive = Date.now();
    if (cursorPosition) {
      this.activeUsers[userIndex].cursorPosition = cursorPosition;
    }
  } else {
    this.activeUsers.push({
      user: userId,
      lastActive: Date.now(),
      cursorPosition: cursorPosition || { x: 0, y: 0 }
    });
  }
  
  return this.save();
};

// Virtual for active user count
WhiteboardSchema.virtual('activeUserCount').get(function() {
  // Consider users active if they've been active in the last 5 minutes
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000);
  return this.activeUsers.filter(user => user.lastActive > fiveMinutesAgo).length;
});

// Set virtuals to true when converting to JSON
WhiteboardSchema.set('toJSON', { virtuals: true });
WhiteboardSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Whiteboard', WhiteboardSchema);