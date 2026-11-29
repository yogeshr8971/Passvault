'use strict';

require('dotenv').config();

const { validateEnv } = require('./src/config/env');
const { connectDB, closeDB } = require('./src/config/database');
const logger = require('./src/utils/logger');

// Fail fast if required secrets/configuration are missing or malformed
validateEnv();

const app = require('./src/app');
const PORT = parseInt(process.env.PORT, 10) || 5000;

let server;

async function startServer() {
  try {
    await connectDB();
    logger.info('Connected to MongoDB successfully.');

    server = app.listen(PORT, () => {
      logger.info(`PassVault API server running on http://localhost:${PORT} (${process.env.NODE_ENV || 'development'})`);
    });
  } catch (err) {
    logger.error('Failed to start server:', err);
    process.exit(1);
  }
}

async function shutdown(signal) {
  logger.info(`Received ${signal}. Shutting down gracefully...`);
  if (server) {
    server.close(async () => {
      await closeDB();
      logger.info('HTTP server and MongoDB connection closed.');
      process.exit(0);
    });
  } else {
    await closeDB();
    process.exit(0);
  }
}

process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));

startServer();
