'use strict';

const { encrypt, decrypt } = require('../utils/encryption');

/**
 * Encrypt a platform/credential password.
 * Returns a compact string "ciphertext:iv:authTag" (all base64).
 */
function encryptValue(plaintext) {
  if (!plaintext) return null;
  const result = encrypt(plaintext);
  if (!result) return null;
  return `${result.ciphertext}:${result.iv}:${result.authTag}`;
}

/**
 * Decrypt an encrypted credential string "ciphertext:iv:authTag".
 */
function decryptValue(stored) {
  if (!stored) return null;
  const parts = String(stored).split(':');
  if (parts.length !== 3) return null;
  return decrypt({ ciphertext: parts[0], iv: parts[1], authTag: parts[2] });
}

module.exports = { encryptValue, decryptValue };
