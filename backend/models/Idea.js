const mongoose = require('mongoose');

const IdeaSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add an idea title'],
    trim: true,
    maxlength: [200, 'Idea title cannot be more than 200 characters']
  },
  content: {
    type: String,
    required: [true, 'Please add idea content'],
    trim: true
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
  category: {
    type: String,
    default: 'general'
  },
  tags: [{
    type: String,
    trim: true
  }],
  isAIGenerated: {
    type: Boolean,
    default: true
  },
  aiPrompt: {
    type: String,
    trim: true
  },
  status: {
    type: String,
    enum: ['new', 'under_consideration', 'approved', 'rejected', 'implemented'],
    default: 'new'
  },
  votes: {
    up: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }],
    down: [{
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    }]
  },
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
    createdAt: {
      type: Date,
      default: Date.now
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
IdeaSchema.pre('save', function(next) {
  this.updatedAt = Date.now();
  next();
});

// Virtual for vote count
IdeaSchema.virtual('voteCount').get(function() {
  return (this.votes.up ? this.votes.up.length : 0) - (this.votes.down ? this.votes.down.length : 0);
});

// Set virtuals to true when converting to JSON
IdeaSchema.set('toJSON', { virtuals: true });
IdeaSchema.set('toObject', { virtuals: true });

module.exports = mongoose.model('Idea', IdeaSchema);