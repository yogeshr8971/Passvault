'use strict';

const mongoose = require('mongoose');

const additionalEmailSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
      default: 'Additional Email',
    },
    value: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
  },
  { _id: true }
);

const additionalPasswordSchema = new mongoose.Schema(
  {
    label: {
      type: String,
      required: true,
      trim: true,
      maxlength: 80,
      default: 'Additional Password',
    },
    encryptedValue: {
      type: String,
      required: true,
    },
  },
  { _id: true }
);

const customFieldSchema = new mongoose.Schema(
  {
    fieldName: {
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
      required: true,
    },
  },
  { _id: true }
);

const platformSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Category',
      default: null,
      index: true,
    },
    platformName: {
      type: String,
      required: true,
      trim: true,
      maxlength: 255,
    },
    websiteUrl: {
      type: String,
      default: '',
      trim: true,
      maxlength: 2048,
    },
    username: {
      type: String,
      default: '',
      trim: true,
      maxlength: 255,
    },
    encryptedPassword: {
      type: String,
      default: null,
    },
    additionalEmails: {
      type: [additionalEmailSchema],
      default: [],
    },
    additionalPasswords: {
      type: [additionalPasswordSchema],
      default: [],
    },
    customFields: {
      type: [customFieldSchema],
      default: [],
    },
    recoveryEmail: {
      type: String,
      default: '',
      trim: true,
      maxlength: 255,
    },
    phoneNumber: {
      type: String,
      default: '',
      trim: true,
      maxlength: 50,
    },
    notes: {
      type: String,
      default: '',
      maxlength: 5000,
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

platformSchema.index({ userId: 1, deletedAt: 1 });
platformSchema.index({ userId: 1, categoryId: 1, deletedAt: 1 });

module.exports = mongoose.model('Platform', platformSchema);
