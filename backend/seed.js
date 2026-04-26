/**
 * SkyKart — MongoDB Connection Test & Seed Script
 * Run with: node seed.js
 *
 * Creates a test admin user. Safe to run multiple times.
 */
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt   = require('bcryptjs');

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/skykart';

async function main() {
  console.log(`\n🔌 Connecting to MongoDB...`);
  console.log(`   URI: ${MONGODB_URI}\n`);

  await mongoose.connect(MONGODB_URI, { serverSelectionTimeoutMS: 8000 });
  console.log('✅ MongoDB connected!\n');

  // Define minimal User schema for seeding
  const User = mongoose.models.User || mongoose.model('User', new mongoose.Schema({
    firstName: String,
    lastName: String,
    email: { type: String, unique: true },
    password: String,
    role: { type: String, default: 'user' },
    phone: String,
  }, { timestamps: true }));

  // Create admin user
  const existing = await User.findOne({ email: 'admin@skykart.app' });
  if (!existing) {
    const hashed = await bcrypt.hash('admin123', 12);
    await User.create({
      firstName: 'Admin',
      lastName: 'SkyKart',
      email: 'admin@skykart.app',
      password: hashed,
      role: 'admin',
      phone: '9000000000',
    });
    console.log('👤 Admin user created:');
    console.log('   Email:    admin@skykart.app');
    console.log('   Password: admin123\n');
  } else {
    console.log('ℹ️  Admin user already exists (admin@skykart.app)\n');
  }

  // Create test user
  const testUser = await User.findOne({ email: 'test@skykart.app' });
  if (!testUser) {
    const hashed = await bcrypt.hash('test1234', 12);
    await User.create({
      firstName: 'Test',
      lastName: 'User',
      email: 'test@skykart.app',
      password: hashed,
      role: 'user',
      phone: '9111111111',
    });
    console.log('👤 Test user created:');
    console.log('   Email:    test@skykart.app');
    console.log('   Password: test1234\n');
  } else {
    console.log('ℹ️  Test user already exists (test@skykart.app)\n');
  }

  console.log('✅ Seed complete! You can now run the server:\n');
  console.log('   cd backend && npm run dev\n');
  await mongoose.disconnect();
  process.exit(0);
}

main().catch(err => {
  console.error('\n❌ Seed failed:', err.message);
  console.error('\nMake sure MongoDB is running and MONGODB_URI in .env is correct.\n');
  process.exit(1);
});
