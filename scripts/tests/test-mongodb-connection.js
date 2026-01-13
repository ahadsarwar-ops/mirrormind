// MongoDB Connection Test Script
// This will actually test the connection to MongoDB

const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

// Try multiple ways to load .env.local
const envPaths = [
  path.join(__dirname, '.env.local'),
  path.join(__dirname, '..', '.env.local'),
  path.resolve(process.cwd(), '.env.local'),
];

let envLoaded = false;
for (const envPath of envPaths) {
  if (fs.existsSync(envPath)) {
    require('dotenv').config({ path: envPath });
    console.log('[*] Loaded .env.local from:', envPath);
    envLoaded = true;
    break;
  }
}

if (!envLoaded) {
  // Try to read .env.local directly
  const envFile = path.join(__dirname, '.env.local');
  if (fs.existsSync(envFile)) {
    const envContent = fs.readFileSync(envFile, 'utf8');
    const match = envContent.match(/^MONGODB_URI=(.+)$/m);
    if (match) {
      process.env.MONGODB_URI = match[1].trim().replace(/[\r\n]/g, '');
      console.log('[*] Loaded MONGODB_URI from .env.local file');
    }
  }
}

const MONGODB_URI = process.env.MONGODB_URI || process.env.DATABASE_URL;

if (!MONGODB_URI) {
  console.error('❌ MONGODB_URI not found in environment variables');
  console.error('');
  console.error('Please ensure .env.local exists in the project root with:');
  console.error('MONGODB_URI=mongodb+srv://username:password@cluster.mongodb.net/database');
  process.exit(1);
}

console.log('========================================');
console.log('Testing MongoDB Connection');
console.log('========================================');
console.log('');
console.log('[*] Connection String:', MONGODB_URI.replace(/:[^:@]+@/, ':****@'));
console.log('');

// Helper function to encode MongoDB URI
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

console.log('[*] Attempting to connect...');
console.log('');

mongoose.connect(encodedURI, {
  serverSelectionTimeoutMS: 10000,
  socketTimeoutMS: 45000,
  connectTimeoutMS: 10000,
})
  .then(() => {
    console.log('✅ SUCCESS! MongoDB connection established!');
    console.log('');
    console.log('📊 Connection Details:');
    console.log('   Database:', mongoose.connection.db?.databaseName || 'N/A');
    console.log('   Host:', mongoose.connection.host || 'N/A');
    console.log('   Port:', mongoose.connection.port || 'N/A');
    console.log('   State:', mongoose.connection.readyState === 1 ? 'Connected' : 'Disconnected');
    console.log('');
    
    // Test a simple operation
    return mongoose.connection.db.admin().ping();
  })
  .then(() => {
    console.log('✅ Database ping successful!');
    console.log('');
    console.log('========================================');
    console.log('✅ Connection test PASSED!');
    console.log('========================================');
    console.log('');
    console.log('Your MongoDB connection is working correctly.');
    console.log('You can now start your servers and create challenges.');
    console.log('');
    process.exit(0);
  })
  .catch((error) => {
    console.error('❌ Connection FAILED!');
    console.error('');
    console.error('Error Details:');
    console.error('   Name:', error.name);
    console.error('   Message:', error.message);
    console.error('   Code:', error.code);
    console.error('');
    
    if (error.message?.includes('authentication') || error.message?.includes('bad auth')) {
      console.error('========================================');
      console.error('AUTHENTICATION ERROR');
      console.error('========================================');
      console.error('');
      console.error('The password in .env.local does not match MongoDB Atlas.');
      console.error('');
      console.error('To fix:');
      console.error('1. Go to: https://cloud.mongodb.com');
      console.error('2. Database Access -> Edit User');
      console.error('3. Verify password matches: FloBpgMgkbeX2jm4');
      console.error('4. If not, reset password and update .env.local');
      console.error('');
    } else if (error.message?.includes('ENOTFOUND') || error.message?.includes('getaddrinfo')) {
      console.error('DNS resolution failed - check hostname');
    } else if (error.message?.includes('timeout')) {
      console.error('Connection timeout - check network/firewall');
    }
    
    console.error('');
    process.exit(1);
  });

