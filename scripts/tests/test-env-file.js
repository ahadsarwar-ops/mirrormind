// Comprehensive .env.local Test Script
// Tests all important environment variables

const path = require('path');
const fs = require('fs');
const mongoose = require('mongoose');

console.log('========================================');
console.log('Testing .env.local File');
console.log('========================================');
console.log('');

// Load .env.local
const envFile = path.join(__dirname, '.env.local');
if (!fs.existsSync(envFile)) {
  console.error('❌ ERROR: .env.local file not found!');
  console.error('   Expected location:', envFile);
  process.exit(1);
}

console.log('✅ Found .env.local file');
console.log('');

// Read and parse .env.local
const envContent = fs.readFileSync(envFile, 'utf8');
const envVars = {};
const lines = envContent.split(/\r?\n/);

lines.forEach((line, index) => {
  line = line.trim();
  // Skip comments and empty lines
  if (!line || line.startsWith('#')) return;
  
  const match = line.match(/^([A-Z_]+)=(.*)$/);
  if (match) {
    const key = match[1];
    let value = match[2];
    // Remove quotes if present
    value = value.replace(/^["']|["']$/g, '');
    envVars[key] = value;
  }
});

console.log('📋 Environment Variables Found:');
console.log('');

// Test MongoDB URI
console.log('1. MongoDB Connection String:');
if (envVars.MONGODB_URI) {
  const masked = envVars.MONGODB_URI.replace(/:[^:@]+@/, ':****@');
  console.log('   ✅ MONGODB_URI found');
  console.log('   Format:', masked);
  
  // Validate format
  if (envVars.MONGODB_URI.match(/^mongodb\+srv:\/\//)) {
    console.log('   ✅ Format: mongodb+srv:// (correct)');
  } else if (envVars.MONGODB_URI.match(/^mongodb:\/\//)) {
    console.log('   ⚠️  Format: mongodb:// (should be mongodb+srv:// for Atlas)');
  } else {
    console.log('   ❌ Invalid format');
  }
  
  // Check for line breaks
  if (envVars.MONGODB_URI.includes('\n') || envVars.MONGODB_URI.includes('\r')) {
    console.log('   ❌ Contains line breaks (should be single line)');
  } else {
    console.log('   ✅ Single line (correct)');
  }
  
  // Extract components
  const uriMatch = envVars.MONGODB_URI.match(/mongodb\+?srv?:\/\/([^:]+):([^@]+)@([^/]+)\/([^?]+)/);
  if (uriMatch) {
    console.log('   Username:', uriMatch[1]);
    console.log('   Hostname:', uriMatch[3]);
    console.log('   Database:', uriMatch[4]);
  }
} else if (envVars.DATABASE_URL) {
  console.log('   ⚠️  DATABASE_URL found (using as fallback)');
  const masked = envVars.DATABASE_URL.replace(/:[^:@]+@/, ':****@');
  console.log('   Format:', masked);
} else {
  console.log('   ❌ MONGODB_URI not found!');
}
console.log('');

// Test NextAuth
console.log('2. NextAuth Configuration:');
if (envVars.NEXTAUTH_URL) {
  console.log('   ✅ NEXTAUTH_URL:', envVars.NEXTAUTH_URL);
} else {
  console.log('   ⚠️  NEXTAUTH_URL not set (defaults to http://localhost:3000)');
}

if (envVars.NEXTAUTH_SECRET && envVars.NEXTAUTH_SECRET !== 'your_nextauth_secret_key_here_generate_with_openssl_rand_base64_32') {
  console.log('   ✅ NEXTAUTH_SECRET set');
} else {
  console.log('   ⚠️  NEXTAUTH_SECRET not set or using default value');
}
console.log('');

// Test API Keys
console.log('3. API Keys:');
const apiKeys = {
  'GOOGLE_GEMINI_API_KEY': 'Google Gemini API',
  'REPLICATE_API_TOKEN': 'Replicate API',
  'OPENAI_API_KEY': 'OpenAI API',
};

Object.entries(apiKeys).forEach(([key, name]) => {
  if (envVars[key] && !envVars[key].includes('your_') && !envVars[key].includes('here')) {
    const masked = envVars[key].substring(0, 10) + '...' + envVars[key].substring(envVars[key].length - 5);
    console.log(`   ✅ ${name}: ${masked}`);
  } else {
    console.log(`   ⚠️  ${name}: Not configured (optional)`);
  }
});
console.log('');

// Test MongoDB Connection
console.log('4. Testing MongoDB Connection:');
if (envVars.MONGODB_URI || envVars.DATABASE_URL) {
  const mongoUri = envVars.MONGODB_URI || envVars.DATABASE_URL;
  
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
  
  const encodedURI = encodeMongoDBURI(mongoUri);
  
  console.log('   [*] Attempting to connect...');
  
  mongoose.connect(encodedURI, {
    serverSelectionTimeoutMS: 10000,
    socketTimeoutMS: 45000,
    connectTimeoutMS: 10000,
  })
    .then(() => {
      console.log('   ✅ Connection successful!');
      console.log('   Database:', mongoose.connection.db?.databaseName || 'N/A');
      console.log('   Host:', mongoose.connection.host || 'N/A');
      console.log('   State: Connected');
      return mongoose.connection.db.admin().ping();
    })
    .then(() => {
      console.log('   ✅ Database ping successful!');
      console.log('');
      console.log('========================================');
      console.log('✅ ALL TESTS PASSED!');
      console.log('========================================');
      console.log('');
      console.log('Your .env.local file is configured correctly.');
      console.log('MongoDB connection is working.');
      console.log('You can start your servers now.');
      console.log('');
      process.exit(0);
    })
    .catch((error) => {
      console.log('   ❌ Connection failed!');
      console.log('   Error:', error.message);
      console.log('');
      
      if (error.message?.includes('authentication') || error.message?.includes('bad auth')) {
        console.log('   ⚠️  Authentication error - check password in MongoDB Atlas');
      }
      
      console.log('');
      console.log('========================================');
      console.log('⚠️  CONNECTION TEST FAILED');
      console.log('========================================');
      console.log('');
      console.log('Please check:');
      console.log('1. Password matches MongoDB Atlas');
      console.log('2. IP whitelist includes your IP (or 0.0.0.0/0)');
      console.log('3. User has proper permissions');
      console.log('');
      process.exit(1);
    });
} else {
  console.log('   ❌ Cannot test - MONGODB_URI not found');
  process.exit(1);
}

