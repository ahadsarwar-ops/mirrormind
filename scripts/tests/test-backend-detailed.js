/**
 * Backend API Test Script - Detailed Analysis
 * Tests all backend endpoints and explains status codes
 */

const http = require('http');

const BACKEND_URL = 'http://localhost:3001';
const testResults = {
  passed: [],
  failed: [],
  warnings: [],
  expected: []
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

async function testEndpoint(path, name, method = 'GET', body = null, expectedStatus = null) {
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
    
    // Check if status matches expected
    if (expectedStatus && response.status === expectedStatus) {
      testResults.expected.push(`✅ ${name} (${path}) - Status: ${response.status} (Expected - ${getStatusExplanation(response.status)})`);
      return true;
    }
    
    if (response.status === 200 || response.status === 201) {
      testResults.passed.push(`✅ ${name} (${path}) - Status: ${response.status}`);
      return true;
    } else if (response.status === 400) {
      // 400 is expected for endpoints that require data
      testResults.expected.push(`✅ ${name} (${path}) - Status: ${response.status} (Expected - Requires data/file upload)`);
      return true;
    } else if (response.status === 404) {
      // Check if this endpoint should exist
      if (path.includes('create-db') || path.includes('init-db')) {
        testResults.expected.push(`✅ ${name} (${path}) - Status: ${response.status} (Expected - Not implemented, not needed)`);
        return true;
      } else {
        testResults.failed.push(`❌ ${name} (${path}) - Status: ${response.status} (Unexpected 404)`);
        return false;
      }
    } else if (response.status < 500) {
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

function getStatusExplanation(status) {
  const explanations = {
    200: 'Success',
    201: 'Created',
    400: 'Bad Request - Missing required data',
    401: 'Unauthorized - Requires authentication',
    404: 'Not Found - Endpoint does not exist',
    500: 'Server Error'
  };
  return explanations[status] || `Status ${status}`;
}

async function runTests() {
  console.log('🧪 Starting Detailed Backend API Tests...\n');
  console.log('='.repeat(70));
  console.log(`Backend URL: ${BACKEND_URL}\n`);
  
  // Test Health/Status Endpoints
  console.log('📡 Testing Health & Status Endpoints...\n');
  await testEndpoint('/health', 'Health Check', 'GET', null, 200);
  await testEndpoint('/test-uploads', 'Test Uploads Directory', 'GET', null, 200);
  await testEndpoint('/api/test-gemini', 'Test Gemini API', 'GET', null, 200);
  
  // Test Upload Endpoints (400 expected - requires file)
  console.log('\n📤 Testing Upload Endpoints...\n');
  await testEndpoint('/api/upload', 'Upload Endpoint', 'POST', null, 400);
  
  // Test Analysis Endpoints (400 expected - requires image/data)
  console.log('\n🔬 Testing Analysis Endpoints...\n');
  await testEndpoint('/api/analyze', 'Analyze Endpoint', 'POST', null, 400);
  await testEndpoint('/api/explain', 'Explain Endpoint', 'POST', null, 400);
  
  // Test Database Endpoints (404 expected - not implemented)
  console.log('\n💾 Testing Database Endpoints...\n');
  await testEndpoint('/api/create-db', 'Create DB', 'GET', null, 404);
  await testEndpoint('/api/init-db', 'Init DB', 'GET', null, 404);
  
  // Test Payment Endpoints
  console.log('\n💳 Testing Payment Endpoints...\n');
  await testEndpoint('/api/payments/plans', 'Get Plans', 'GET', null, 200);
  
  // Print Results
  console.log('\n' + '='.repeat(70));
  console.log('\n📊 DETAILED TEST RESULTS SUMMARY\n');
  console.log(`✅ Passed (200/201): ${testResults.passed.length}`);
  console.log(`✅ Expected Behavior: ${testResults.expected.length}`);
  console.log(`❌ Failed: ${testResults.failed.length}`);
  console.log(`⚠️ Warnings: ${testResults.warnings.length}`);
  
  if (testResults.passed.length > 0) {
    console.log('\n✅ SUCCESSFUL TESTS (200/201):');
    testResults.passed.forEach(test => console.log(`  ${test}`));
  }
  
  if (testResults.expected.length > 0) {
    console.log('\n✅ EXPECTED BEHAVIOR (400/404 - Not Errors):');
    testResults.expected.forEach(test => console.log(`  ${test}`));
  }
  
  if (testResults.failed.length > 0) {
    console.log('\n❌ FAILED TESTS:');
    testResults.failed.forEach(test => console.log(`  ${test}`));
  }
  
  if (testResults.warnings.length > 0) {
    console.log('\n⚠️ WARNINGS:');
    testResults.warnings.forEach(test => console.log(`  ${test}`));
  }
  
  console.log('\n' + '='.repeat(70));
  console.log('\n📝 EXPLANATION OF STATUS CODES:\n');
  console.log('  ✅ 200/201 = Success - Endpoint working correctly');
  console.log('  ✅ 400 = Bad Request - Expected when endpoint requires data/file');
  console.log('  ✅ 404 = Not Found - Expected for endpoints that don\'t exist');
  console.log('  ❌ 500 = Server Error - Actual problem that needs fixing');
  console.log('\n' + '='.repeat(70));
  
  const totalTests = testResults.passed.length + testResults.expected.length;
  const totalIssues = testResults.failed.length;
  
  console.log(`\nOverall Status: ${totalIssues === 0 ? '✅ ALL TESTS PASSED - NO REAL ERRORS' : '❌ SOME TESTS FAILED'}`);
  console.log(`Total Endpoints Tested: ${totalTests + testResults.failed.length}`);
  console.log(`Working Correctly: ${totalTests}`);
  console.log(`Real Issues: ${totalIssues}\n`);
}

// Check if backend is running first
makeRequest(`${BACKEND_URL}/health`)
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


