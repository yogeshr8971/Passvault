'use strict';

const isDev = process.env.NODE_ENV !== 'production';

function formatMessage(level, message) {
  return `[${new Date().toISOString()}] [${level}] ${message}`;
}

const logger = {
  info: (message) => console.log(formatMessage('INFO', message)),
  warn: (message) => console.warn(formatMessage('WARN', message)),
  error: (message, err) => {
    console.error(formatMessage('ERROR', message));
    if (err && isDev) console.error(err);
  },
  debug: (message) => {
    if (isDev) console.debug(formatMessage('DEBUG', message));
  },
};

module.exports = logger;
