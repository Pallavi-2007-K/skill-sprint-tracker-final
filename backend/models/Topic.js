const mongoose = require('mongoose');

const topicSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Topic title is required'],
      trim: true,
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      trim: true,
      default: 'React / Frontend',
    },
    sprintName: {
      type: String,
      trim: true,
      default: 'Sprint 1',
    },
    priority: {
      type: String,
      enum: ['Low', 'Medium', 'High'],
      default: 'Medium',
    },
    confidence: {
      type: String,
      enum: ['Need Revision', 'Practicing', 'Mastered'],
      default: 'Need Revision',
    },
    estimatedHours: {
      type: Number,
      min: 0,
      default: 2,
    },
    hoursLogged: {
      type: Number,
      min: 0,
      default: 0,
    },
    targetDate: {
      type: String,
      default: '',
    },
    resourceUrl: {
      type: String,
      trim: true,
      default: '',
    },
    notes: {
      type: String,
      trim: true,
      default: '',
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Topic', topicSchema);