'use strict';

const RefreshToken = require('../models/RefreshToken');

async function create({ userId, tokenHash, expiresAt }) {
  const doc = await RefreshToken.create({ userId, tokenHash, expiresAt });
  return doc.toObject();
}

async function findByTokenHash(tokenHash) {
  const doc = await RefreshToken.findOne({ tokenHash }).lean();
  if (!doc) return null;
  return {
    id: doc._id.toString(),
    user_id: doc.userId.toString(),
    token_hash: doc.tokenHash,
    expires_at: doc.expiresAt,
    revoked_at: doc.revokedAt,
    created_at: doc.createdAt,
  };
}

async function revokeByTokenHash(tokenHash) {
  await RefreshToken.updateOne(
    { tokenHash, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
}

async function revokeAllForUser(userId) {
  await RefreshToken.updateMany(
    { userId, revokedAt: null },
    { $set: { revokedAt: new Date() } }
  );
}

module.exports = {
  create,
  findByTokenHash,
  revokeByTokenHash,
  revokeAllForUser,
};
