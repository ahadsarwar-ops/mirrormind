// Check Users in Database
// This script checks if users exist in the MongoDB database

const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

// Load .env.local
const envFile = path.join(__dirname, '.env.local');
if (!fs.existsSync(envFile)) {
  console.error('❌ .env.local not found!');
  process.exit(1);
}

const envContent = fs.readFileSync(envFile, 'utf8');
const match = envContent.match(/^MONGODB_URI=(.+)$/m);
if (!match) {
  console.error('❌ MONGODB_URI not found!');
  process.exit(1);
}

const MONGODB_URI = match[1].trim().replace(/[\r\n]/g, '');

// Encode URI
function encodeMongoDBURI(uri) {
  try {
    if (uri.startsWith('mongodb+srv://') || uri.startsWith('mongodb://')) {
      const parts = uri.match(/^(mongodb\+?srv?:\/\/)([^:]+):([^@]+)@(.+)$/);
      if (parts) {
        const protocol = parts[1];
        const username = encodeURIComponent(parts[2]);
        const password = encodeURIComponent(parts[3]);
        const rest = parts[4];
        return `${protocol}${username}:${password}@${rest}`;
      }
    }
    return uri;
  } catch (error) {
    return uri;
  }
}

const encodedURI = encodeMongoDBURI(MONGODB_URI);

// User Schema (same as in models.ts)
const UserSchema = new mongoose.Schema({
  email: { type: String, required: true, unique: true },
  name: String,
  password: String,
  image: String,
  emailVerified: Date,
  stripeCustomerId: String,
  stripeSubscriptionId: String,
  subscriptionStatus: String,
  subscriptionPlan: String,
  subscriptionEndsAt: Date,
}, {
  timestamps: true,
  collection: 'users'
});

const User = mongoose.models.User || mongoose.model('User', UserSchema);

console.log('========================================');
console.log('Checking Users in Database');
console.log('========================================');
console.log('');

mongoose.connect(encodedURI, {
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
  connectTimeoutMS: 10000,
})
  .then(async () => {
    console.log('✅ Connected to MongoDB');
    console.log('   Database:', mongoose.connection.db?.databaseName);
    console.log('');
    
    // Check if users collection exists
    const collections = await mongoose.connection.db.listCollections().toArray();
    const hasUsersCollection = collections.some(c => c.name === 'users');
    
    if (!hasUsersCollection) {
      console.log('⚠️  Users collection does not exist yet');
      console.log('   It will be created when the first user signs up.');
      console.log('');
      console.log('💡 Solution: Sign up or log in first at http://localhost:3000/auth/signin');
      console.log('');
      process.exit(0);
    }
    
    // Count users
    const userCount = await User.countDocuments();
    console.log(`📊 Total users in database: ${userCount}`);
    console.log('');
    
    if (userCount === 0) {
      console.log('⚠️  No users found in database!');
      console.log('');
      console.log('💡 Solution:');
      console.log('   1. Go to: http://localhost:3000/auth/signin');
      console.log('   2. Sign up with your email address');
      console.log('   3. Then try creating a challenge again');
      console.log('');
      process.exit(0);
    }
    
    // List all users
    console.log('📋 Users in database:');
    console.log('');
    const users = await User.find({}).select('email name createdAt').lean();
    
    users.forEach((user, index) => {
      console.log(`   ${index + 1}. Email: ${user.email}`);
      console.log(`      Name: ${user.name || 'Not set'}`);
      console.log(`      Created: ${user.createdAt ? new Date(user.createdAt).toLocaleString() : 'Unknown'}`);
      console.log('');
    });
    
    console.log('========================================');
    console.log('✅ User check complete!');
    console.log('========================================');
    console.log('');
    console.log('💡 If you see "User not found" error:');
    console.log('   1. Make sure you are signed in');
    console.log('   2. Check that your session email matches one of the emails above');
    console.log('   3. Try signing out and signing back in');
    console.log('');
    
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error:', error.message);
    process.exit(1);
  });

