'use strict';

const mongoose = require('mongoose');

const categorySchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
    },
    color: {
      type: String,
      default: '#4f46e5',
      trim: true,
      maxlength: 30,
    },
    icon: {
      type: String,
      default: 'folder',
      trim: true,
      maxlength: 50,
    },
    deletedAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

categorySchema.index({ userId: 1, deletedAt: 1 });

module.exports = mongoose.model('Category', categorySchema);
