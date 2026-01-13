// Create User Script
// This script helps create a user in the database if signup failed

const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');
const readline = require('readline');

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

// User Schema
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

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

function question(prompt) {
  return new Promise((resolve) => {
    rl.question(prompt, resolve);
  });
}

console.log('========================================');
console.log('Create User in Database');
console.log('========================================');
console.log('');
console.log('This script will create a user in MongoDB.');
console.log('Use this if signup failed or user was not created.');
console.log('');

mongoose.connect(encodedURI, {
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
  connectTimeoutMS: 10000,
})
  .then(async () => {
    console.log('✅ Connected to MongoDB');
    console.log('');
    
    // Get user details
    const email = await question('Enter email address: ');
    const name = await question('Enter name (optional): ');
    const password = await question('Enter password: ');
    
    if (!email) {
      console.error('❌ Email is required!');
      rl.close();
      process.exit(1);
    }
    
    if (!password) {
      console.error('❌ Password is required!');
      rl.close();
      process.exit(1);
    }
    
    // Check if user already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      console.log('');
      console.log('⚠️  User already exists with this email!');
      console.log('   Email:', existingUser.email);
      console.log('   Created:', existingUser.createdAt);
      rl.close();
      process.exit(0);
    }
    
    // Hash password
    console.log('');
    console.log('[*] Creating user...');
    const hashedPassword = await bcrypt.hash(password, 10);
    
    // Create user
    const user = await User.create({
      email,
      name: name || undefined,
      password: hashedPassword,
      emailVerified: new Date(),
    });
    
    console.log('');
    console.log('✅ User created successfully!');
    console.log('');
    console.log('User Details:');
    console.log('   ID:', user._id.toString());
    console.log('   Email:', user.email);
    console.log('   Name:', user.name || 'Not set');
    console.log('   Created:', user.createdAt);
    console.log('');
    console.log('========================================');
    console.log('✅ User creation complete!');
    console('========================================');
    console.log('');
    console.log('You can now:');
    console.log('1. Sign in at http://localhost:3000/auth/signin');
    console.log('2. Create a challenge');
    console.log('');
    
    rl.close();
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Error:', error.message);
    rl.close();
    process.exit(1);
  });

