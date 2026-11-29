'use strict';

const path = require('path');
const argon2 = require('argon2');
require('dotenv').config({ path: path.join(__dirname, '../.env') });

const { connectDB, closeDB } = require('../src/config/database');
const User = require('../src/models/User');

async function seedAdmin() {
  if (!process.env.MONGODB_URI) {
    console.error('ERROR: MONGODB_URI is not set. Copy .env.example to .env first.');
    process.exit(1);
  }

  const email = (process.env.ADMIN_EMAIL || 'admin@example.com').trim().toLowerCase();
  const password = process.env.ADMIN_PASSWORD || 'Admin@123456';

  try {
    await connectDB();

    const passwordHash = await argon2.hash(password, {
      type: argon2.argon2id,
      memoryCost: 65536,
      timeCost: 3,
      parallelism: 4,
    });

    const existingAdmin = await User.findOne({ role: 'ADMIN', deletedAt: null });

    if (existingAdmin) {
      // Sync admin email & password from .env if changed
      existingAdmin.email = email;
      existingAdmin.passwordHash = passwordHash;
      existingAdmin.isVerified = true;
      existingAdmin.status = 'ACTIVE';
      await existingAdmin.save();

      console.log(`\n✅ Admin account synced from .env: ${existingAdmin.email} (id: ${existingAdmin._id})\n`);
      return;
    }

    const newAdmin = await User.create({
      name: 'Admin',
      email,
      passwordHash,
      role: 'ADMIN',
      status: 'ACTIVE',
      isVerified: true,
    });

    console.log('\n✅ Default admin created successfully!\n');
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log(`  Email:    ${newAdmin.email}`);
    console.log(`  Password: ${password}`);
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━');
    console.log('\n⚠️  IMPORTANT: Change this password immediately via Settings or .env!\n');
  } catch (err) {
    console.error('Seed failed:', err.message);
    process.exit(1);
  } finally {
    await closeDB();
  }
}

seedAdmin();
