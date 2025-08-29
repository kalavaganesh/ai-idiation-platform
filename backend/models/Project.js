const mongoose = require('mongoose');

const ProjectSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a project name'],
    trim: true,
    maxlength: [100, 'Project name cannot be more than 100 characters']
  },
  description: {
    type: String,
    required: [true, 'Please add a description'],
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  owner: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  members: [{
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    role: {
      type: String,
      enum: ['owner', 'admin', 'project_manager', 'team_member', 'guest'],
      default: 'team_member'
    },
    addedAt: {
      type: Date,
      default: Date.now
    }
  }],
  status: {
    type: String,
    enum: ['planning', 'in_progress', 'on_hold', 'completed', 'archived'],
    default: 'planning'
  },
  startDate: {
    type: Date,
    default: Date.now
  },
  endDate: {
    type: Date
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
ProjectSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Add owner to members array if not already present
ProjectSchema.pre('save', function(next) {
  // Check if this is a new project
  if (this.isNew) {
    // Add owner to members array with 'owner' role
    const ownerExists = this.members.some(member => 
      member.user.toString() === this.owner.toString() && member.role === 'owner'
    );
    
    if (!ownerExists) {
      this.members.push({
        user: this.owner,
        role: 'owner',
        addedAt: Date.now()
      });
    }
  }
  next();
});

module.exports = mongoose.model('Project', ProjectSchema);