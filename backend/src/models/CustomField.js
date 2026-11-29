'use strict';

const mongoose = require('mongoose');

const customFieldSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    platformId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Platform',
      required: true,
      index: true,
    },
    fieldLabel: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
    },
    fieldType: {
      type: String,
      enum: ['text', 'email', 'username', 'password', 'phone', 'pin', 'url', 'notes'],
      default: 'text',
    },
    encryptedValue: {
      type: String,
      default: null,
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

customFieldSchema.index({ platformId: 1, deletedAt: 1 });
customFieldSchema.index({ userId: 1, deletedAt: 1 });

module.exports = mongoose.model('CustomField', customFieldSchema);
