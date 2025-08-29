const mongoose = require('mongoose');

const DocumentSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a document title'],
    trim: true,
    maxlength: [200, 'Document title cannot be more than 200 characters']
  },
  project: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  currentContent: {
    type: String,
    default: ''
  },
  versions: [{
    content: {
      type: String,
      required: true
    },
    editedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    timestamp: {
      type: Date,
      default: Date.now
    },
    description: {
      type: String,
      trim: true
    }
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  lastEditedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  tags: [{
    type: String,
    trim: true
  }],
  isPublic: {
    type: Boolean,
    default: false
  },
  permissions: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    access: {
      type: String,
      enum: ['read', 'write', 'admin'],
      default: 'read'
    }
  }],
  comments: [{
    text: {
      type: String,
      required: true
    },
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    position: {
      type: String, // Can store cursor position or selection range
    },
    createdAt: {
      type: Date,
      default: Date.now
    },
    resolved: {
      type: Boolean,
      default: false
    }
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
DocumentSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Pre-save hook to add new version when content changes
DocumentSchema.pre('save', function(next) {
  if (this.isModified('currentContent') && this.currentContent !== undefined) {
    // Add new version
    this.versions.push({
      content: this.currentContent,
      editedBy: this.lastEditedBy || this.createdBy,
      timestamp: Date.now(),
      description: 'Updated document content'
    });
  }
  next();
});

// Method to restore a previous version
DocumentSchema.methods.restoreVersion = function(versionId) {
  const version = this.versions.id(versionId);
  if (!version) {
    throw new Error('Version not found');
  }
  
  this.currentContent = version.content;
  return this.save();
};

// Virtual for version count
DocumentSchema.virtual('versionCount').get(function() {
  return this.versions.length;
});

// Set virtuals to true when converting to JSON
DocumentSchema.set('toJSON', { virtuals: true });
DocumentSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Document', DocumentSchema);