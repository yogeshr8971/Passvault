'use strict';

const dns = require('dns');
const mongoose = require('mongoose');

let isConnected = false;

/**
 * Connect to MongoDB using Mongoose.
 * Reuses existing connection in serverless environments.
 */
async function connectDB() {
  if (isConnected && mongoose.connection.readyState === 1) {
    return mongoose.connection;
  }

  const uri = process.env.MONGODB_URI;
  if (!uri) {
    throw new Error('MONGODB_URI environment variable is not set.');
  }

  // Workaround for Windows/ISP DNS servers that refuse Node.js c-ares SRV queries
  if (uri.startsWith('mongodb+srv://')) {
    dns.setServers(['8.8.8.8', '1.1.1.1']);
  }

  mongoose.set('strictQuery', true);

  await mongoose.connect(uri, {
    maxPoolSize: 20,
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
  });

  isConnected = true;

  mongoose.connection.on('error', (err) => {
    console.error('Unexpected MongoDB connection error:', err.message);
  });

  mongoose.connection.on('disconnected', () => {
    isConnected = false;
  });

  return mongoose.connection;
}

/**
 * Gracefully close MongoDB connection (for tests and shutdown).
 */
async function closeDB() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
    isConnected = false;
  }
}

module.exports = { connectDB, closeDB, mongoose };
