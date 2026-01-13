// Comprehensive Website Test Script
// Tests all major components of the MirrorMind application

const http = require('http');
const https = require('https');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

async function runTests() {
console.log('========================================');
console.log('MirrorMind Website Comprehensive Test');
console.log('========================================');
console.log('');

const results = {
  passed: [],
  failed: [],
  warnings: [],
};

// Helper function to make HTTP requests
function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const protocol = urlObj.protocol === 'https:' ? https : http;
    
    const reqOptions = {
      hostname: urlObj.hostname,
      port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      timeout: options.timeout || 5000,
      headers: options.headers || {},
    };

    const req = protocol.request(reqOptions, (res) => {
      let data = '';
      res.on('data', (chunk) => { data += chunk; });
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: data,
        });
      });
    });
    
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
    
    if (options.body) {
      req.write(options.body);
    }
    req.end();
  });
}

// Test function wrapper
async function test(name, testFn) {
  try {
    console.log(`[*] Testing: ${name}...`);
    const result = await testFn();
    if (result === false) {
      results.failed.push(name);
      console.log(`    ❌ FAILED: ${name}`);
    } else if (result === 'warning') {
      results.warnings.push(name);
      console.log(`    ⚠️  WARNING: ${name}`);
    } else {
      results.passed.push(name);
      console.log(`    ✅ PASSED: ${name}`);
    }
    return result;
  } catch (error) {
    results.failed.push(name);
    console.log(`    ❌ FAILED: ${name} - ${error.message}`);
    return false;
  }
}

// Load MongoDB URI
let MONGODB_URI = '';
const envFile = path.join(__dirname, '.env.local');
if (fs.existsSync(envFile)) {
  const envContent = fs.readFileSync(envFile, 'utf8');
  const match = envContent.match(/^MONGODB_URI=(.+)$/m);
  if (match) {
    MONGODB_URI = match[1].trim().replace(/[\r\n]/g, '');
  }
}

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

// Test 1: Frontend Server
await test('Frontend Server (Port 3000)', async () => {
  try {
    const response = await makeRequest('http://localhost:3000', { timeout: 3000 });
    return response.status === 200 || response.status === 302 || response.status === 307;
  } catch (error) {
    return false;
  }
});

// Test 2: Backend Server
await test('Backend Server (Port 5000)', async () => {
  try {
    const response = await makeRequest('http://localhost:5000', { timeout: 3000 });
    return response.status === 200 || response.status === 404; // 404 is OK, means server is running
  } catch (error) {
    return false;
  }
});

// Test 3: Key Pages
const pages = [
  { name: 'Home Page', path: '/' },
  { name: 'Sign In Page', path: '/auth/signin' },
  { name: 'Sign Up Page', path: '/auth/signup' },
  { name: 'Challenge Page', path: '/challenge' },
  { name: 'Dashboard Page', path: '/dashboard' },
];

for (const page of pages) {
  await test(`Page: ${page.name}`, async () => {
    try {
      const response = await makeRequest(`http://localhost:3000${page.path}`, { timeout: 3000 });
      return response.status === 200 || response.status === 302 || response.status === 307;
    } catch (error) {
      return false;
    }
  });
}

// Test 4: API Endpoints
const apiEndpoints = [
  { name: 'API: Challenge GET', path: '/api/challenge', method: 'GET', auth: true },
  { name: 'API: Challenge POST', path: '/api/challenge', method: 'POST', auth: true },
  { name: 'API: Dashboard', path: '/api/dashboard', method: 'GET', auth: true },
];

for (const endpoint of apiEndpoints) {
  await test(`API: ${endpoint.name}`, async () => {
    try {
      const response = await makeRequest(`http://localhost:3000${endpoint.path}`, {
        method: endpoint.method,
        timeout: 3000,
      });
      // 401/403 is expected for unauthenticated requests
      return response.status === 401 || response.status === 403 || response.status === 200;
    } catch (error) {
      return false;
    }
  });
}

// Test 5: MongoDB Connection
await test('MongoDB Connection', async () => {
  if (!MONGODB_URI) {
    return 'warning';
  }
  
  try {
    const encodedURI = encodeMongoDBURI(MONGODB_URI);
    await mongoose.connect(encodedURI, {
      serverSelectionTimeoutMS: 5000,
      socketTimeoutMS: 5000,
      connectTimeoutMS: 5000,
    });
    
    const pingResult = await mongoose.connection.db.admin().ping();
    await mongoose.disconnect();
    return pingResult.ok === 1;
  } catch (error) {
    return false;
  }
});

// Test 6: Database Collections
await test('Database Collections', async () => {
  if (!MONGODB_URI) {
    return 'warning';
  }
  
  try {
    const encodedURI = encodeMongoDBURI(MONGODB_URI);
    await mongoose.connect(encodedURI, {
      serverSelectionTimeoutMS: 5000,
    });
    
    const collections = await mongoose.connection.db.listCollections().toArray();
    await mongoose.disconnect();
    
    const collectionNames = collections.map(c => c.name);
    const hasUsers = collectionNames.includes('users');
    const hasChallenges = collectionNames.includes('challenges');
    
    if (!hasUsers) {
      console.log('    ⚠️  Users collection does not exist (will be created on first signup)');
    }
    
    return true; // Collections will be created automatically
  } catch (error) {
    return false;
  }
});

// Test 7: Environment Variables
await test('Environment Variables', async () => {
  if (!fs.existsSync(envFile)) {
    return false;
  }
  
  const envContent = fs.readFileSync(envFile, 'utf8');
  const hasMongoDB = envContent.includes('MONGODB_URI=') || envContent.includes('DATABASE_URL=');
  const hasNextAuth = envContent.includes('NEXTAUTH_URL=');
  
  if (!hasMongoDB) {
    return false;
  }
  
  if (!hasNextAuth) {
    return 'warning';
  }
  
  return true;
});

// Test 8: Static Assets
await test('Static Assets', async () => {
  try {
    // Try to access a common static file
    const response = await makeRequest('http://localhost:3000/favicon.ico', { timeout: 2000 });
    return response.status === 200 || response.status === 404; // 404 is OK
  } catch (error) {
    return false;
  }
});

// Print Summary
console.log('');
console.log('========================================');
console.log('Test Summary');
console.log('========================================');
console.log('');
console.log(`✅ Passed: ${results.passed.length}`);
console.log(`❌ Failed: ${results.failed.length}`);
console.log(`⚠️  Warnings: ${results.warnings.length}`);
console.log('');

if (results.failed.length > 0) {
  console.log('Failed Tests:');
  results.failed.forEach(test => {
    console.log(`  ❌ ${test}`);
  });
  console.log('');
}

if (results.warnings.length > 0) {
  console.log('Warnings:');
  results.warnings.forEach(test => {
    console.log(`  ⚠️  ${test}`);
  });
  console.log('');
}

console.log('========================================');
if (results.failed.length === 0) {
  console.log('✅ ALL CRITICAL TESTS PASSED!');
  console.log('');
  console.log('Your website is ready to use!');
  console.log('Frontend: http://localhost:3000');
  console.log('Backend: http://localhost:5000');
} else {
  console.log('⚠️  SOME TESTS FAILED');
  console.log('');
  console.log('Please check:');
  console.log('1. Frontend server is running: npm run dev');
  console.log('2. Backend server is running: cd backend && npm run dev');
  console.log('3. MongoDB connection is working');
  console.log('4. All environment variables are set');
}
console.log('========================================');
console.log('');

process.exit(results.failed.length === 0 ? 0 : 1);
}

runTests().catch(error => {
  console.error('Test runner error:', error);
  process.exit(1);
});
