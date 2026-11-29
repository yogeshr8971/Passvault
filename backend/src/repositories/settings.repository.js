'use strict';

const AppSetting = require('../models/AppSetting');

const DEFAULT_SETTINGS = {
  site_name: 'PassVault',
  max_login_attempts: '5',
  lockout_duration_minutes: '15',
  clipboard_clear_seconds: '30',
  allow_password_reset: 'true',
};

const SETTING_DESCRIPTIONS = {
  site_name: 'Display name shown in the application header and emails',
  max_login_attempts: 'Failed login attempts before temporary lockout',
  lockout_duration_minutes: 'Account lockout duration in minutes',
  clipboard_clear_seconds: 'Seconds before copied passwords are cleared from clipboard',
  allow_password_reset: 'Whether self-service password reset is enabled',
};

async function getAll() {
  const docs = await AppSetting.find().sort({ key: 1 }).lean();
  const existingMap = new Map(docs.map((d) => [d.key, d]));

  return Object.entries(DEFAULT_SETTINGS).map(([key, defaultVal]) => {
    const found = existingMap.get(key);
    return {
      key,
      value: found ? found.value : defaultVal,
      description: found?.description || SETTING_DESCRIPTIONS[key] || '',
      updatedAt: found?.updatedAt || null,
    };
  });
}

async function getMap() {
  const rows = await getAll();
  const map = { ...DEFAULT_SETTINGS };
  for (const row of rows) {
    map[row.key] = row.value;
  }
  return map;
}

async function updateMany(entries) {
  const ops = [];
  for (const [key, value] of Object.entries(entries)) {
    if (Object.prototype.hasOwnProperty.call(DEFAULT_SETTINGS, key)) {
      ops.push({
        updateOne: {
          filter: { key },
          update: {
            $set: {
              value: String(value),
              description: SETTING_DESCRIPTIONS[key] || '',
              updatedAt: new Date(),
            },
          },
          upsert: true,
        },
      });
    }
  }
  if (ops.length > 0) {
    await AppSetting.bulkWrite(ops);
  }
  return getAll();
}

module.exports = { getAll, getMap, updateMany, DEFAULT_SETTINGS };
