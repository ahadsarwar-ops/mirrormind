/**
 * Complete Manual Website Test
 * Tests every single feature and endpoint
 */

const fetch = require('node-fetch')

const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000'
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001'

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  cyan: '\x1b[36m',
  blue: '\x1b[34m'
}

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`)
}

function logSection(title) {
  console.log('\n' + '='.repeat(70))
  log(title, 'cyan')
  console.log('='.repeat(70))
}

function logTest(name, passed, details = '') {
  const status = passed ? '✅' : '❌'
  const color = passed ? 'green' : 'red'
  log(`${status} ${name}`, color)
  if (details) {
    console.log(`   ${details}`)
  }
}

async function testEndpoint(url, method = 'GET', body = null, expectedStatus = 200) {
  try {
    const options = {
      method,
      headers: { 'Content-Type': 'application/json' }
    }
    if (body) {
      options.body = JSON.stringify(body)
    }
    
    const response = await fetch(url, options)
    let data
    try {
      data = await response.json()
    } catch (e) {
      const text = await response.text()
      data = { text }
    }
    
    return {
      ok: response.ok,
      status: response.status,
      data,
      passed: response.status === expectedStatus || (expectedStatus === null && response.ok)
    }
  } catch (error) {
    return {
      ok: false,
      status: 0,
      error: error.message,
      passed: false
    }
  }
}

async function waitForServer(url, maxAttempts = 30) {
  log(`\n⏳ Waiting for server at ${url}...`, 'yellow')
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const response = await fetch(url, { timeout: 2000 })
      if (response.ok || response.status === 404) {
        log(`✅ Server is responding at ${url}`, 'green')
        return true
      }
    } catch (error) {
      // Server not ready yet
    }
    process.stdout.write('.')
    await new Promise(resolve => setTimeout(resolve, 1000))
  }
  log(`\n❌ Server not responding at ${url}`, 'red')
  return false
}

async function runCompleteTests() {
  logSection('COMPLETE WEBSITE MANUAL TEST')
  log(`Frontend: ${FRONTEND_URL}`, 'blue')
  log(`Backend: ${BACKEND_URL}`, 'blue')
  
  const results = {
    passed: [],
    failed: [],
    total: 0
  }

  // ============================================
  // 1. SERVER HEALTH CHECKS
  // ============================================
  logSection('1. SERVER HEALTH CHECKS')
  
  // Frontend health
  const frontendHealth = await testEndpoint(FRONTEND_URL)
  logTest('Frontend Server (Homepage)', frontendHealth.passed, `Status: ${frontendHealth.status}`)
  if (frontendHealth.passed) results.passed.push('Frontend Server')
  else results.failed.push('Frontend Server')
  results.total++

  // Backend health
  const backendHealth = await testEndpoint(`${BACKEND_URL}/health`)
  logTest('Backend Server (/health)', backendHealth.passed, `Status: ${backendHealth.status}`)
  if (backendHealth.passed) results.passed.push('Backend Server')
  else results.failed.push('Backend Server')
  results.total++

  // ============================================
  // 2. FRONTEND PAGES
  // ============================================
  logSection('2. FRONTEND PAGES')
  
  const pages = [
    { path: '/', name: 'Homepage' },
    { path: '/auth/signin', name: 'Sign In Page' },
    { path: '/auth/signup', name: 'Sign Up Page' },
    { path: '/upload', name: 'Upload Page' },
    { path: '/products', name: 'Products Page' },
    { path: '/doctors', name: 'Doctors Page' },
    { path: '/nearby-stores', name: 'Nearby Stores Page' },
    { path: '/pricing', name: 'Pricing Page' },
  ]

  for (const page of pages) {
    const pageTest = await testEndpoint(`${FRONTEND_URL}${page.path}`, 'GET', null, null)
    const passed = pageTest.status === 200 || pageTest.status === 401 || pageTest.status === 302
    logTest(page.name, passed, `Status: ${pageTest.status}`)
    if (passed) results.passed.push(page.name)
    else results.failed.push(page.name)
    results.total++
  }

  // ============================================
  // 3. API ENDPOINTS - AUTHENTICATION
  // ============================================
  logSection('3. API ENDPOINTS - AUTHENTICATION')
  
  const authEndpoints = [
    { path: '/api/auth/signup', method: 'POST', body: { email: 'test@test.com', password: 'test123' }, expectedStatus: 400 },
    { path: '/api/auth/session', method: 'GET', expectedStatus: 200 },
  ]

  for (const endpoint of authEndpoints) {
    const test = await testEndpoint(`${FRONTEND_URL}${endpoint.path}`, endpoint.method, endpoint.body, endpoint.expectedStatus)
    logTest(`Auth: ${endpoint.path}`, test.passed, `Status: ${test.status}`)
    if (test.passed) results.passed.push(`Auth: ${endpoint.path}`)
    else results.failed.push(`Auth: ${endpoint.path}`)
    results.total++
  }

  // ============================================
  // 4. API ENDPOINTS - PRODUCTS
  // ============================================
  logSection('4. API ENDPOINTS - PRODUCTS')
  
  const productEndpoints = [
    { path: '/api/products', method: 'GET', expectedStatus: 200 },
    { path: '/api/nearby-stores', method: 'GET', expectedStatus: 200 },
    { path: '/api/nearby-doctors', method: 'GET', expectedStatus: 200 },
    { path: '/api/location', method: 'GET', expectedStatus: 200 },
  ]

  for (const endpoint of productEndpoints) {
    const test = await testEndpoint(`${FRONTEND_URL}${endpoint.path}`, endpoint.method, null, endpoint.expectedStatus)
    logTest(`Products: ${endpoint.path}`, test.passed, `Status: ${test.status}`)
    if (test.passed) results.passed.push(`Products: ${endpoint.path}`)
    else results.failed.push(`Products: ${endpoint.path}`)
    results.total++
  }

  // ============================================
  // 5. BACKEND API ENDPOINTS
  // ============================================
  logSection('5. BACKEND API ENDPOINTS')
  
  const backendEndpoints = [
    { path: '/api/products/recommended', method: 'GET', expectedStatus: 200 },
    { path: '/api/test-gemini', method: 'GET', expectedStatus: 200 },
    { path: '/api/diagnose-products', method: 'GET', expectedStatus: 200 },
  ]

  for (const endpoint of backendEndpoints) {
    const test = await testEndpoint(`${BACKEND_URL}${endpoint.path}`, endpoint.method, null, endpoint.expectedStatus)
    logTest(`Backend: ${endpoint.path}`, test.passed, `Status: ${test.status}`)
    if (test.passed) results.passed.push(`Backend: ${endpoint.path}`)
    else results.failed.push(`Backend: ${endpoint.path}`)
    results.total++
    
    // Show diagnostic data if available
    if (endpoint.path === '/api/diagnose-products' && test.data && test.data.diagnostics) {
      console.log('\n   📊 Diagnostic Results:')
      test.data.diagnostics.tests.forEach((t, i) => {
        const status = t.passed ? '✅' : '❌'
        console.log(`   ${status} ${t.name}`)
        if (t.details && !t.passed) {
          console.log(`      ${JSON.stringify(t.details).substring(0, 100)}...`)
        }
      })
    }
  }

  // ============================================
  // 6. PRODUCT RECOMMENDATIONS TEST
  // ============================================
  logSection('6. PRODUCT RECOMMENDATIONS TEST')
  
  const productTest = await testEndpoint(`${BACKEND_URL}/api/products/recommended`, 'GET', null, 200)
  logTest('Product Recommendations API', productTest.passed, `Status: ${productTest.status}`)
  
  if (productTest.passed && productTest.data) {
    if (productTest.data.success && productTest.data.products && productTest.data.products.length > 0) {
      log(`   ✅ Found ${productTest.data.products.length} products`, 'green')
      log(`   Source: ${productTest.data.personalized ? 'Personalized' : 'General'}`, 'cyan')
      if (productTest.data.nearestStore) {
        log(`   Nearest Store: ${productTest.data.nearestStore.store?.name || 'Unknown'}`, 'cyan')
      }
    } else {
      log(`   ⚠️  API returned success but no products`, 'yellow')
      log(`   Message: ${productTest.data.message || 'No message'}`, 'yellow')
    }
  }
  
  if (productTest.passed) results.passed.push('Product Recommendations')
  else results.failed.push('Product Recommendations')
  results.total++

  // ============================================
  // 7. GEMINI API TEST
  // ============================================
  logSection('7. GEMINI API TEST')
  
  const geminiTest = await testEndpoint(`${BACKEND_URL}/api/test-gemini`, 'GET', null, 200)
  logTest('Gemini API Test', geminiTest.passed, `Status: ${geminiTest.status}`)
  
  if (geminiTest.data && geminiTest.data.message) {
    log(`   Response: ${geminiTest.data.message}`, 'cyan')
  }
  
  if (geminiTest.passed) results.passed.push('Gemini API')
  else results.failed.push('Gemini API')
  results.total++

  // ============================================
  // 8. NEARBY DOCTORS TEST
  // ============================================
  logSection('8. NEARBY DOCTORS TEST')
  
  const doctorsTest = await testEndpoint(`${FRONTEND_URL}/api/nearby-doctors?ip=8.8.8.8`, 'GET', null, 200)
  logTest('Nearby Doctors API', doctorsTest.passed, `Status: ${doctorsTest.status}`)
  
  if (doctorsTest.passed && doctorsTest.data) {
    if (doctorsTest.data.success && doctorsTest.data.doctors && doctorsTest.data.doctors.length > 0) {
      log(`   ✅ Found ${doctorsTest.data.doctors.length} doctors`, 'green')
      log(`   Source: ${doctorsTest.data.source || 'Unknown'}`, 'cyan')
    } else {
      log(`   ⚠️  No doctors found`, 'yellow')
    }
  }
  
  if (doctorsTest.passed) results.passed.push('Nearby Doctors')
  else results.failed.push('Nearby Doctors')
  results.total++

  // ============================================
  // 9. NEARBY STORES TEST
  // ============================================
  logSection('9. NEARBY STORES TEST')
  
  const storesTest = await testEndpoint(`${FRONTEND_URL}/api/nearby-stores?ip=8.8.8.8`, 'GET', null, 200)
  logTest('Nearby Stores API', storesTest.passed, `Status: ${storesTest.status}`)
  
  if (storesTest.passed && storesTest.data) {
    if (storesTest.data.success && storesTest.data.products && storesTest.data.products.length > 0) {
      log(`   ✅ Found ${storesTest.data.products.length} products`, 'green')
    }
    if (storesTest.data.nearestStore) {
      log(`   ✅ Nearest Store: ${storesTest.data.nearestStore.store?.name || 'Unknown'}`, 'green')
    }
  }
  
  if (storesTest.passed) results.passed.push('Nearby Stores')
  else results.failed.push('Nearby Stores')
  results.total++

  // ============================================
  // FINAL SUMMARY
  // ============================================
  logSection('FINAL TEST SUMMARY')
  
  const passRate = ((results.passed.length / results.total) * 100).toFixed(1)
  
  log(`Total Tests: ${results.total}`, 'blue')
  log(`Passed: ${results.passed.length}`, 'green')
  log(`Failed: ${results.failed.length}`, 'red')
  log(`Pass Rate: ${passRate}%`, passRate >= 80 ? 'green' : passRate >= 50 ? 'yellow' : 'red')
  
  if (results.failed.length > 0) {
    log('\n❌ FAILED TESTS:', 'red')
    results.failed.forEach(test => {
      log(`   - ${test}`, 'red')
    })
  }
  
  if (results.passed.length > 0) {
    log('\n✅ PASSED TESTS:', 'green')
    results.passed.slice(0, 10).forEach(test => {
      log(`   - ${test}`, 'green')
    })
    if (results.passed.length > 10) {
      log(`   ... and ${results.passed.length - 10} more`, 'green')
    }
  }
  
  console.log('\n' + '='.repeat(70))
  log(`Overall Status: ${passRate >= 80 ? '✅ GOOD' : passRate >= 50 ? '⚠️  NEEDS WORK' : '❌ CRITICAL ISSUES'}`, passRate >= 80 ? 'green' : passRate >= 50 ? 'yellow' : 'red')
  console.log('='.repeat(70) + '\n')
}

// Run tests
runCompleteTests().catch(console.error)

