'use strict';

const { z } = require('zod');

const customFieldSchema = z.object({
  id: z.coerce.number().int().positive().optional(),
  fieldName: z.string().trim().min(1, 'Field name is required.').max(255),
  value: z.string().nullable().optional().transform((v) => (v === null || v === undefined ? '' : v)),
  isSensitive: z.boolean().default(false),
  keepExisting: z.boolean().optional().default(false),
});

const optionalNullableString = (maxLen) =>
  z.string().max(maxLen).nullable().optional().transform((v) => (v === '' || v === undefined ? null : v));

const createPlatformSchema = z.object({
  platformName: z.string().trim().min(1, 'Platform name is required.').max(255),
  websiteUrl: z
    .string()
    .trim()
    .url('Must be a valid URL (include https://).')
    .nullable()
    .optional()
    .or(z.literal(''))
    .transform((v) => v || null),
  username: optionalNullableString(500),
  password: z.string().nullable().optional().transform((v) => (v === '' || v === undefined ? null : v)),
  recoveryEmail: z
    .string()
    .trim()
    .email('Must be a valid email.')
    .nullable()
    .optional()
    .or(z.literal(''))
    .transform((v) => v || null),
  phoneNumber: optionalNullableString(50),
  notes: optionalNullableString(5000),
  customFields: z.array(customFieldSchema).default([]),
});

const updatePlatformSchema = z.object({
  platformName: z.string().trim().min(1, 'Platform name is required.').max(255).optional(),
  websiteUrl: z
    .string()
    .trim()
    .url('Must be a valid URL (include https://).')
    .nullable()
    .optional()
    .or(z.literal(''))
    .transform((v) => (v === '' ? null : v)),
  username: z.string().max(500).nullable().optional().transform((v) => (v === '' ? null : v)),
  // Empty string on update means "leave unchanged" so editing notes never wipes passwords
  password: z.string().nullable().optional().transform((v) => (v === '' || v === null ? undefined : v)),
  clearPassword: z.boolean().optional(),
  recoveryEmail: z
    .string()
    .trim()
    .email('Must be a valid email.')
    .nullable()
    .optional()
    .or(z.literal(''))
    .transform((v) => (v === '' ? null : v)),
  phoneNumber: z.string().max(50).nullable().optional().transform((v) => (v === '' ? null : v)),
  notes: z.string().max(5000).nullable().optional().transform((v) => (v === '' ? null : v)),
  customFields: z.array(customFieldSchema).optional(),
});

const searchPlatformSchema = z.object({
  q: z.string().optional().default(''),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(20),
});

module.exports = { createPlatformSchema, updatePlatformSchema, searchPlatformSchema };
