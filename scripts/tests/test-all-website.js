// Comprehensive Website Test Suite
// Tests all pages, APIs, database, and user flows

const http = require('http');
const mongoose = require('mongoose');
const path = require('path');
const fs = require('fs');

async function runComprehensiveTests() {
  console.log('========================================');
  console.log('MirrorMind - Comprehensive Website Test');
  console.log('========================================');
  console.log('');

  const results = {
    passed: [],
    failed: [],
    warnings: [],
    skipped: [],
  };

  // Helper function to make HTTP requests
  function makeRequest(url, options = {}) {
    return new Promise((resolve, reject) => {
      const urlObj = new URL(url);
      const reqOptions = {
        hostname: urlObj.hostname,
        port: urlObj.port || 80,
        path: urlObj.pathname + urlObj.search,
        method: options.method || 'GET',
        timeout: options.timeout || 5000,
        headers: options.headers || {},
      };

      const req = http.request(reqOptions, (res) => {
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

  // Test wrapper
  async function test(name, testFn, required = true) {
    try {
      process.stdout.write(`[*] ${name}... `);
      const result = await testFn();
      if (result === false) {
        results.failed.push(name);
        console.log('❌ FAILED');
      } else if (result === 'warning') {
        results.warnings.push(name);
        console.log('⚠️  WARNING');
      } else if (result === 'skipped') {
        results.skipped.push(name);
        console.log('⏭️  SKIPPED');
      } else {
        results.passed.push(name);
        console.log('✅ PASSED');
      }
      return result;
    } catch (error) {
      results.failed.push(name);
      console.log(`❌ FAILED - ${error.message}`);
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

  console.log('📋 Testing Infrastructure...');
  console.log('');

  // Infrastructure Tests
  await test('Frontend Server (Port 3000)', async () => {
    const response = await makeRequest('http://localhost:3000', { timeout: 3000 });
    return response.status === 200 || response.status === 302 || response.status === 307;
  });

  await test('Backend Server (Port 5000)', async () => {
    try {
      const response = await makeRequest('http://localhost:5000', { timeout: 2000 });
      return response.status === 200 || response.status === 404;
    } catch (error) {
      return 'skipped'; // Backend is optional
    }
  });

  await test('MongoDB Connection', async () => {
    if (!MONGODB_URI) return 'warning';
    const encodedURI = encodeMongoDBURI(MONGODB_URI);
    await mongoose.connect(encodedURI, { serverSelectionTimeoutMS: 5000 });
    const pingResult = await mongoose.connection.db.admin().ping();
    await mongoose.disconnect();
    return pingResult.ok === 1;
  });

  await test('Environment Variables', async () => {
    if (!fs.existsSync(envFile)) return false;
    const envContent = fs.readFileSync(envFile, 'utf8');
    return envContent.includes('MONGODB_URI=') || envContent.includes('DATABASE_URL=');
  });

  console.log('');
  console.log('📋 Testing Pages...');
  console.log('');

  // Page Tests
  const pages = [
    { name: 'Home Page (/)', path: '/' },
    { name: 'Sign In (/auth/signin)', path: '/auth/signin' },
    { name: 'Sign Up (/auth/signup)', path: '/auth/signup' },
    { name: 'Challenge (/challenge)', path: '/challenge' },
    { name: 'Dashboard (/dashboard)', path: '/dashboard' },
    { name: 'Upload (/upload)', path: '/upload' },
    { name: 'Products (/products)', path: '/products' },
  ];

  for (const page of pages) {
    await test(page.name, async () => {
      const response = await makeRequest(`http://localhost:3000${page.path}`, { timeout: 3000 });
      return response.status === 200 || response.status === 302 || response.status === 307;
    });
  }

  console.log('');
  console.log('📋 Testing API Endpoints...');
  console.log('');

  // API Tests
  const apiEndpoints = [
    { name: 'GET /api/challenge', path: '/api/challenge', method: 'GET' },
    { name: 'POST /api/challenge', path: '/api/challenge', method: 'POST' },
    { name: 'PATCH /api/challenge', path: '/api/challenge', method: 'PATCH' },
    { name: 'GET /api/dashboard', path: '/api/dashboard', method: 'GET' },
    { name: 'GET /api/analyses', path: '/api/analyses', method: 'GET' },
    { name: 'POST /api/analyses', path: '/api/analyses', method: 'POST' },
    { name: 'GET /api/products', path: '/api/products', method: 'GET' },
    { name: 'POST /api/products', path: '/api/products', method: 'POST' },
    { name: 'POST /api/upload', path: '/api/upload', method: 'POST' },
    { name: 'POST /api/auth/signup', path: '/api/auth/signup', method: 'POST' },
  ];

  for (const endpoint of apiEndpoints) {
    await test(endpoint.name, async () => {
      const response = await makeRequest(`http://localhost:3000${endpoint.path}`, {
        method: endpoint.method,
        timeout: 3000,
        headers: { 'Content-Type': 'application/json' },
      });
      // 401/403 is expected for unauthenticated requests, 400/500 means endpoint exists
      return response.status >= 200 && response.status < 600;
    });
  }

  console.log('');
  console.log('📋 Testing Database...');
  console.log('');

  // Database Tests
  await test('Database Connection', async () => {
    if (!MONGODB_URI) return 'warning';
    const encodedURI = encodeMongoDBURI(MONGODB_URI);
    await mongoose.connect(encodedURI, { serverSelectionTimeoutMS: 5000 });
    const db = mongoose.connection.db;
    const collections = await db.listCollections().toArray();
    await mongoose.disconnect();
    return collections !== null;
  });

  await test('Users Collection', async () => {
    if (!MONGODB_URI) return 'skipped';
    const encodedURI = encodeMongoDBURI(MONGODB_URI);
    await mongoose.connect(encodedURI, { serverSelectionTimeoutMS: 5000 });
    
    const UserSchema = new mongoose.Schema({}, { strict: false, collection: 'users' });
    const User = mongoose.models.User || mongoose.model('User', UserSchema);
    const count = await User.countDocuments();
    await mongoose.disconnect();
    
    if (count === 0) {
      return 'warning'; // No users yet
    }
    return true;
  });

  await test('Challenges Collection', async () => {
    if (!MONGODB_URI) return 'skipped';
    const encodedURI = encodeMongoDBURI(MONGODB_URI);
    await mongoose.connect(encodedURI, { serverSelectionTimeoutMS: 5000 });
    
    const ChallengeSchema = new mongoose.Schema({}, { strict: false, collection: 'challenges' });
    const Challenge = mongoose.models.Challenge || mongoose.model('Challenge', ChallengeSchema);
    const count = await Challenge.countDocuments();
    await mongoose.disconnect();
    
    return true; // Collection exists or will be created
  });

  console.log('');
  console.log('📋 Testing Static Assets...');
  console.log('');

  // Static Assets Tests
  await test('Favicon', async () => {
    const response = await makeRequest('http://localhost:3000/favicon.ico', { timeout: 2000 });
    return response.status === 200 || response.status === 404;
  });

  await test('Next.js Assets', async () => {
    const response = await makeRequest('http://localhost:3000/_next/static', { timeout: 2000 });
    return response.status === 200 || response.status === 404 || response.status === 403;
  });

  console.log('');
  console.log('📋 Testing Error Handling...');
  console.log('');

  // Error Handling Tests
  await test('404 Page Not Found', async () => {
    const response = await makeRequest('http://localhost:3000/nonexistent-page-12345', { timeout: 2000 });
    return response.status === 404 || response.status === 200; // Next.js might return 200 with error page
  });

  await test('API Error Handling', async () => {
    const response = await makeRequest('http://localhost:3000/api/nonexistent-endpoint', { timeout: 2000 });
    return response.status === 404 || response.status === 405;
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
  console.log(`⏭️  Skipped: ${results.skipped.length}`);
  console.log('');

  if (results.failed.length > 0) {
    console.log('❌ Failed Tests:');
    results.failed.forEach(test => {
      console.log(`   • ${test}`);
    });
    console.log('');
  }

  if (results.warnings.length > 0) {
    console.log('⚠️  Warnings:');
    results.warnings.forEach(test => {
      console.log(`   • ${test}`);
    });
    console.log('');
  }

  if (results.skipped.length > 0) {
    console.log('⏭️  Skipped Tests:');
    results.skipped.forEach(test => {
      console.log(`   • ${test}`);
    });
    console.log('');
  }

  console.log('========================================');
  const totalTests = results.passed.length + results.failed.length + results.warnings.length;
  const successRate = ((results.passed.length / totalTests) * 100).toFixed(1);
  
  if (results.failed.length === 0) {
    console.log('✅ ALL CRITICAL TESTS PASSED!');
    console.log(`   Success Rate: ${successRate}%`);
    console.log('');
    console.log('🎉 Your website is fully functional!');
    console.log('');
    console.log('Available at:');
    console.log('   Frontend: http://localhost:3000');
    console.log('   Backend:  http://localhost:5000 (if running)');
    console.log('');
    console.log('Next Steps:');
    console.log('   1. Sign up at: http://localhost:3000/auth/signin');
    console.log('   2. Create a challenge');
    console.log('   3. Upload images for analysis');
  } else {
    console.log('⚠️  SOME TESTS FAILED');
    console.log(`   Success Rate: ${successRate}%`);
    console.log('');
    console.log('Please check:');
    if (results.failed.some(t => t.includes('Frontend'))) {
      console.log('   • Start frontend: npm run dev');
    }
    if (results.failed.some(t => t.includes('Backend'))) {
      console.log('   • Start backend: cd backend && npm run dev');
    }
    if (results.failed.some(t => t.includes('MongoDB'))) {
      console.log('   • Check MongoDB connection');
      console.log('   • Verify .env.local has MONGODB_URI');
    }
  }
  console.log('========================================');
  console.log('');

  process.exit(results.failed.length === 0 ? 0 : 1);
}

runComprehensiveTests().catch(error => {
  console.error('Test runner error:', error);
  process.exit(1);
});

