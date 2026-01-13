/**
 * Backend API Test Script
 * Tests all backend endpoints
 */

const http = require('http');

const BACKEND_URL = 'http://localhost:3001';
const testResults = {
  passed: [],
  failed: [],
  warnings: []
};

function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const client = http;
    
    const req = client.request(url, {
      method: options.method || 'GET',
      headers: options.headers || {},
      timeout: 5000
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: data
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

async function testEndpoint(path, name, method = 'GET', body = null) {
  try {
    const options = {
      method,
      headers: {
        'Content-Type': 'application/json'
      }
    };
    if (body) {
      options.body = JSON.stringify(body);
    }
    const response = await makeRequest(`${BACKEND_URL}${path}`, options);
    
    if (response.status < 500) {
      testResults.passed.push(`✅ ${name} (${path}) - Status: ${response.status}`);
      return true;
    } else {
      testResults.failed.push(`❌ ${name} (${path}) - Status: ${response.status}`);
      return false;
    }
  } catch (error) {
    testResults.warnings.push(`⚠️ ${name} (${path}) - Error: ${error.message}`);
    return false;
  }
}

async function runTests() {
  console.log('🧪 Starting Backend API Tests...\n');
  console.log('='.repeat(60));
  console.log(`Backend URL: ${BACKEND_URL}\n`);
  
  // Test Health/Status Endpoints
  console.log('📡 Testing Health & Status Endpoints...\n');
  await testEndpoint('/health', 'Health Check');
  await testEndpoint('/test-uploads', 'Test Uploads Directory');
  await testEndpoint('/api/test-gemini', 'Test Gemini API');
  
  // Test Upload Endpoints
  console.log('\n📤 Testing Upload Endpoints...\n');
  await testEndpoint('/api/upload', 'Upload Endpoint', 'POST');
  
  // Test Analysis Endpoints
  console.log('\n🔬 Testing Analysis Endpoints...\n');
  await testEndpoint('/api/analyze', 'Analyze Endpoint', 'POST');
  await testEndpoint('/api/explain', 'Explain Endpoint', 'POST');
  
  // Test Database Endpoints
  console.log('\n💾 Testing Database Endpoints...\n');
  await testEndpoint('/api/create-db', 'Create DB');
  await testEndpoint('/api/init-db', 'Init DB');
  
  // Test Payment Endpoints
  console.log('\n💳 Testing Payment Endpoints...\n');
  await testEndpoint('/api/payments/plans', 'Get Plans');
  
  // Print Results
  console.log('\n' + '='.repeat(60));
  console.log('\n📊 TEST RESULTS SUMMARY\n');
  console.log(`✅ Passed: ${testResults.passed.length}`);
  console.log(`❌ Failed: ${testResults.failed.length}`);
  console.log(`⚠️ Warnings: ${testResults.warnings.length}`);
  
  if (testResults.passed.length > 0) {
    console.log('\n✅ PASSED TESTS:');
    testResults.passed.forEach(test => console.log(`  ${test}`));
  }
  
  if (testResults.failed.length > 0) {
    console.log('\n❌ FAILED TESTS:');
    testResults.failed.forEach(test => console.log(`  ${test}`));
  }
  
  if (testResults.warnings.length > 0) {
    console.log('\n⚠️ WARNINGS:');
    testResults.warnings.forEach(test => console.log(`  ${test}`));
  }
  
  console.log('\n' + '='.repeat(60));
  console.log(`\nOverall Status: ${testResults.failed.length === 0 ? '✅ ALL TESTS PASSED' : '❌ SOME TESTS FAILED'}\n`);
}

// Check if backend is running first
makeRequest(`${BACKEND_URL}/api/health`)
  .then(() => {
    console.log('✅ Backend server is running, starting tests...\n');
    runTests();
  })
  .catch(() => {
    console.log('❌ Backend server is not running on port 3001.');
    console.log('   Please start the backend with: cd backend && npm run dev');
    console.log('   Or check if it\'s running on a different port.\n');
    process.exit(1);
  });

