'use strict';

const mongoose = require('mongoose');

const bucketSchema = new mongoose.Schema(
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
    bucketName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100,
      default: 'Bucket 1',
    },
    emailOrUsername: {
      type: String,
      default: '',
      trim: true,
      maxlength: 255,
    },
    encryptedPassword: {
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

bucketSchema.index({ platformId: 1, deletedAt: 1 });
bucketSchema.index({ userId: 1, deletedAt: 1 });

module.exports = mongoose.model('Bucket', bucketSchema);
