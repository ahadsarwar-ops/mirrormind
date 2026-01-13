/**
 * Backend Error Detection Script
 * Tests endpoints with actual data to find 500 errors
 */

const http = require('http');
const fs = require('fs');
const path = require('path');

const BACKEND_URL = 'http://localhost:3001';
const errors = {
  '500': [],
  'other': []
};

function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url);
    const client = http;
    
    const req = client.request(url, {
      method: options.method || 'GET',
      headers: options.headers || {},
      timeout: 10000
    }, (res) => {
      let data = '';
      res.on('data', chunk => data += chunk);
      res.on('end', () => {
        let parsedData;
        try {
          parsedData = JSON.parse(data);
        } catch (e) {
          parsedData = data;
        }
        resolve({
          status: res.statusCode,
          headers: res.headers,
          body: parsedData,
          rawBody: data
        });
      });
    });
    
    req.on('error', reject);
    req.on('timeout', () => {
      req.destroy();
      reject(new Error('Request timeout'));
    });
    
    if (options.body) {
      if (Buffer.isBuffer(options.body)) {
        req.write(options.body);
      } else {
        req.write(options.body);
      }
    }
    req.end();
  });
}

async function testEndpoint(path, name, method = 'GET', body = null, contentType = 'application/json') {
  try {
    const options = {
      method,
      headers: {
        'Content-Type': contentType
      }
    };
    
    if (body) {
      if (Buffer.isBuffer(body)) {
        options.body = body;
        delete options.headers['Content-Type'];
      } else if (typeof body === 'string') {
        options.body = body;
      } else {
        options.body = JSON.stringify(body);
      }
    }
    
    const response = await makeRequest(`${BACKEND_URL}${path}`, options);
    
    if (response.status === 500) {
      errors['500'].push({
        endpoint: path,
        name: name,
        status: response.status,
        error: response.body?.error || response.body?.message || 'Unknown error',
        details: response.body
      });
      return false;
    } else if (response.status >= 500) {
      errors['other'].push({
        endpoint: path,
        name: name,
        status: response.status,
        error: response.body?.error || response.body?.message || 'Unknown error',
        details: response.body
      });
      return false;
    }
    
    return true;
  } catch (error) {
    if (error.message.includes('ECONNREFUSED') || error.message.includes('timeout')) {
      console.log(`⚠️ ${name} - Connection issue: ${error.message}`);
    }
    return false;
  }
}

async function runTests() {
  console.log('🔍 Searching for 500 Server Errors...\n');
  console.log('='.repeat(70));
  
  // Test all endpoints
  console.log('Testing all endpoints...\n');
  
  // Health endpoints
  await testEndpoint('/health', 'Health Check');
  await testEndpoint('/test-uploads', 'Test Uploads');
  await testEndpoint('/api/test-gemini', 'Test Gemini');
  
  // Test with invalid data that might cause 500 errors
  await testEndpoint('/api/upload', 'Upload (no file)', 'POST', 'invalid');
  await testEndpoint('/api/analyze', 'Analyze (invalid data)', 'POST', { invalid: 'data' });
  await testEndpoint('/api/explain', 'Explain (invalid data)', 'POST', { invalid: 'data' });
  
  // Test with valid JSON but missing required fields
  await testEndpoint('/api/explain', 'Explain (missing data)', 'POST', {});
  await testEndpoint('/api/analyze', 'Analyze (empty)', 'POST', {});
  
  // Test payment endpoints
  await testEndpoint('/api/payments/plans', 'Get Plans');
  
  // Test other routes
  await testEndpoint('/api/products', 'Products');
  await testEndpoint('/api/dashboard', 'Dashboard');
  await testEndpoint('/api/challenge', 'Challenge');
  await testEndpoint('/api/analyses', 'Analyses');
  
  // Print Results
  console.log('\n' + '='.repeat(70));
  console.log('\n📊 ERROR DETECTION RESULTS\n');
  
  if (errors['500'].length > 0) {
    console.log(`❌ FOUND ${errors['500'].length} 500 SERVER ERROR(S):\n`);
    errors['500'].forEach((err, idx) => {
      console.log(`${idx + 1}. ${err.name} (${err.endpoint})`);
      console.log(`   Status: ${err.status}`);
      console.log(`   Error: ${err.error}`);
      if (err.details && typeof err.details === 'object') {
        console.log(`   Details: ${JSON.stringify(err.details, null, 2)}`);
      }
      console.log('');
    });
  } else {
    console.log('✅ NO 500 SERVER ERRORS FOUND!\n');
  }
  
  if (errors['other'].length > 0) {
    console.log(`⚠️ Found ${errors['other'].length} other server error(s):\n`);
    errors['other'].forEach((err, idx) => {
      console.log(`${idx + 1}. ${err.name} (${err.endpoint}) - Status: ${err.status}`);
    });
    console.log('');
  }
  
  console.log('='.repeat(70));
  
  if (errors['500'].length === 0 && errors['other'].length === 0) {
    console.log('\n✅ ALL ENDPOINTS WORKING CORRECTLY - NO SERVER ERRORS!\n');
  } else {
    console.log('\n❌ SERVER ERRORS DETECTED - NEEDS FIXING\n');
  }
}

// Check if backend is running
makeRequest(`${BACKEND_URL}/health`)
  .then(() => {
    console.log('✅ Backend server is running\n');
    runTests();
  })
  .catch(() => {
    console.log('❌ Backend server is not running on port 3001.');
    console.log('   Please start the backend with: cd backend && npm run dev\n');
    process.exit(1);
  });


