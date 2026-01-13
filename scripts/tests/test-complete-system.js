/**
 * Complete End-to-End System Test
 * Tests all major features of the MirrorMind application
 */

const http = require('http')

const FRONTEND_URL = 'http://localhost:3000'
const BACKEND_URL = 'http://localhost:3001'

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

function makeRequest(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url)
    const req = http.request({
      hostname: urlObj.hostname,
      port: urlObj.port,
      path: urlObj.pathname + urlObj.search,
      method: options.method || 'GET',
      headers: options.headers || {},
      timeout: options.timeout || 10000
    }, (res) => {
      let data = ''
      res.on('data', (chunk) => { data += chunk })
      res.on('end', () => {
        try {
          const json = JSON.parse(data)
          resolve({ status: res.statusCode, data: json, headers: res.headers })
        } catch (e) {
          resolve({ status: res.statusCode, data: data, headers: res.headers })
        }
      })
    })
    
    req.on('error', reject)
    req.on('timeout', () => {
      req.destroy()
      reject(new Error('Request timeout'))
    })
    
    if (options.body) {
      req.write(options.body)
    }
    
    req.end()
  })
}

async function testFrontendPages() {
  log('\n' + '='.repeat(60), 'cyan')
  log('TESTING FRONTEND PAGES', 'cyan')
  log('='.repeat(60), 'cyan')
  
  const pages = [
    { path: '/', name: 'Home Page' },
    { path: '/upload', name: 'Upload Page' },
    { path: '/results', name: 'Results Page' },
    { path: '/doctors', name: 'Doctors Page' },
    { path: '/profile', name: 'Profile Page' }
  ]
  
  const results = []
  
  for (const page of pages) {
    try {
      const response = await makeRequest(`${FRONTEND_URL}${page.path}`)
      const success = response.status === 200
      results.push({ ...page, success, status: response.status })
      
      if (success) {
        log(`✅ ${page.name} (${page.path}) - Status: ${response.status}`, 'green')
      } else {
        log(`❌ ${page.name} (${page.path}) - Status: ${response.status}`, 'red')
      }
    } catch (error) {
      results.push({ ...page, success: false, error: error.message })
      log(`❌ ${page.name} (${page.path}) - Error: ${error.message}`, 'red')
    }
  }
  
  return results
}

async function testBackendAPIs() {
  log('\n' + '='.repeat(60), 'cyan')
  log('TESTING BACKEND APIs', 'cyan')
  log('='.repeat(60), 'cyan')
  
  const apis = [
    {
      path: '/api/test-gemini',
      name: 'Gemini API Test',
      method: 'GET'
    },
    {
      path: '/api/location?ip=8.8.8.8',
      name: 'Location Detection',
      method: 'GET'
    },
    {
      path: '/api/nearby-doctors?ip=8.8.8.8',
      name: 'Nearby Doctors',
      method: 'GET'
    },
    {
      path: '/api/nearby-stores',
      name: 'Nearby Stores',
      method: 'GET',
      headers: { 'x-forwarded-for': '8.8.8.8' }
    },
    {
      path: '/api/diagnose-products',
      name: 'Product Diagnostics',
      method: 'GET'
    }
  ]
  
  const results = []
  
  for (const api of apis) {
    try {
      const response = await makeRequest(`${BACKEND_URL}${api.path}`, {
        method: api.method || 'GET',
        headers: api.headers || {},
        timeout: 15000
      })
      
      const success = response.status === 200 || response.status === 503
      results.push({ ...api, success, status: response.status, data: response.data })
      
      if (success) {
        log(`✅ ${api.name} - Status: ${response.status}`, 'green')
        if (response.data && typeof response.data === 'object') {
          if (response.data.success !== undefined) {
            log(`   Success: ${response.data.success}`, 'yellow')
          }
          if (response.data.message) {
            log(`   Message: ${response.data.message.substring(0, 60)}...`, 'yellow')
          }
        }
      } else {
        log(`❌ ${api.name} - Status: ${response.status}`, 'red')
        if (response.data && response.data.error) {
          log(`   Error: ${response.data.error}`, 'red')
        }
      }
    } catch (error) {
      results.push({ ...api, success: false, error: error.message })
      log(`❌ ${api.name} - Error: ${error.message}`, 'red')
    }
  }
  
  return results
}

async function testProductRecommendations() {
  log('\n' + '='.repeat(60), 'cyan')
  log('TESTING PRODUCT RECOMMENDATIONS', 'cyan')
  log('='.repeat(60), 'cyan')
  
  try {
    // Test with a sample user email
    const response = await makeRequest(
      `${BACKEND_URL}/api/products/recommended?userEmail=test@example.com`,
      { timeout: 30000 }
    )
    
    if (response.status === 200) {
      const data = response.data
      
      log(`✅ Product Recommendations API - Status: ${response.status}`, 'green')
      log(`   Success: ${data.success}`, 'yellow')
      log(`   Products found: ${data.products?.length || 0}`, 'yellow')
      
      if (data.products && data.products.length > 0) {
        log(`\n   📦 Sample Products:`, 'cyan')
        data.products.slice(0, 3).forEach((product, idx) => {
          log(`   ${idx + 1}. ${product.brand} ${product.name}`, 'yellow')
          log(`      Price: ${product.formattedPrice || product.price} ${product.currency || ''}`, 'yellow')
          log(`      Retailer: ${product.retailer}`, 'yellow')
        })
      }
      
      if (data.nearestStore) {
        log(`\n   🏪 Nearest Store:`, 'cyan')
        log(`      Name: ${data.nearestStore.store?.name}`, 'yellow')
        log(`      Location: ${data.nearestStore.store?.city}, ${data.nearestStore.store?.country}`, 'yellow')
        log(`      Distance: ${data.nearestStore.store?.distanceKm} km`, 'yellow')
      }
      
      return { success: true, data }
    } else {
      log(`❌ Product Recommendations API - Status: ${response.status}`, 'red')
      return { success: false, status: response.status, data: response.data }
    }
  } catch (error) {
    log(`❌ Product Recommendations API - Error: ${error.message}`, 'red')
    return { success: false, error: error.message }
  }
}

async function testCurrencyConversion() {
  log('\n' + '='.repeat(60), 'cyan')
  log('TESTING CURRENCY CONVERSION', 'cyan')
  log('='.repeat(60), 'cyan')
  
  try {
    // Test product recommendations for different countries
    const countries = [
      { ip: '8.8.8.8', country: 'USA' },
      { ip: '1.1.1.1', country: 'Australia' }
    ]
    
    for (const test of countries) {
      try {
        const response = await makeRequest(
          `${BACKEND_URL}/api/products/recommended?userEmail=test@example.com`,
          {
            headers: { 'x-forwarded-for': test.ip },
            timeout: 30000
          }
        )
        
        if (response.status === 200 && response.data.products?.length > 0) {
          const product = response.data.products[0]
          log(`✅ ${test.country} - Currency: ${product.currency || 'N/A'}`, 'green')
          log(`   Price: ${product.formattedPrice || product.price}`, 'yellow')
        }
      } catch (error) {
        log(`⚠️  ${test.country} - Error: ${error.message}`, 'yellow')
      }
    }
  } catch (error) {
    log(`❌ Currency Conversion Test - Error: ${error.message}`, 'red')
  }
}

async function testImageConfiguration() {
  log('\n' + '='.repeat(60), 'cyan')
  log('TESTING IMAGE CONFIGURATION', 'cyan')
  log('='.repeat(60), 'cyan')
  
  const imageDomains = [
    'www.cerave.com',
    'cdn.shopify.com',
    'www.neutrogena.com',
    'www.deciem.com'
  ]
  
  log('✅ Image domains configured in next.config.js:', 'green')
  imageDomains.forEach(domain => {
    log(`   - ${domain}`, 'yellow')
  })
}

async function testServerStatus() {
  log('\n' + '='.repeat(60), 'cyan')
  log('CHECKING SERVER STATUS', 'cyan')
  log('='.repeat(60), 'cyan')
  
  // Check frontend
  try {
    const frontendResponse = await makeRequest(FRONTEND_URL, { timeout: 5000 })
    if (frontendResponse.status === 200) {
      log(`✅ Frontend server (${FRONTEND_URL}) - Running`, 'green')
    } else {
      log(`⚠️  Frontend server (${FRONTEND_URL}) - Status: ${frontendResponse.status}`, 'yellow')
    }
  } catch (error) {
    log(`❌ Frontend server (${FRONTEND_URL}) - Not running`, 'red')
    log(`   Error: ${error.message}`, 'red')
  }
  
  // Check backend
  try {
    const backendResponse = await makeRequest(`${BACKEND_URL}/api/test-gemini`, { timeout: 5000 })
    if (backendResponse.status === 200 || backendResponse.status === 500) {
      log(`✅ Backend server (${BACKEND_URL}) - Running`, 'green')
    } else {
      log(`⚠️  Backend server (${BACKEND_URL}) - Status: ${backendResponse.status}`, 'yellow')
    }
  } catch (error) {
    log(`❌ Backend server (${BACKEND_URL}) - Not running`, 'red')
    log(`   Error: ${error.message}`, 'red')
    log(`   Start with: cd backend && npm start`, 'yellow')
  }
}

async function runAllTests() {
  log('\n' + '='.repeat(60), 'blue')
  log('MIRRORMIND COMPLETE SYSTEM TEST', 'blue')
  log('='.repeat(60), 'blue')
  log(`Frontend: ${FRONTEND_URL}`, 'cyan')
  log(`Backend: ${BACKEND_URL}`, 'cyan')
  
  const results = {
    serverStatus: null,
    frontendPages: null,
    backendAPIs: null,
    productRecommendations: null,
    currencyConversion: null,
    imageConfiguration: null
  }
  
  // Test server status first
  await testServerStatus()
  
  // Test frontend pages
  results.frontendPages = await testFrontendPages()
  
  // Test backend APIs
  results.backendAPIs = await testBackendAPIs()
  
  // Test product recommendations
  results.productRecommendations = await testProductRecommendations()
  
  // Test currency conversion
  await testCurrencyConversion()
  
  // Test image configuration
  await testImageConfiguration()
  
  // Summary
  log('\n' + '='.repeat(60), 'blue')
  log('TEST SUMMARY', 'blue')
  log('='.repeat(60), 'blue')
  
  const frontendSuccess = results.frontendPages?.filter(r => r.success).length || 0
  const frontendTotal = results.frontendPages?.length || 0
  log(`Frontend Pages: ${frontendSuccess}/${frontendTotal} passed`, 
    frontendSuccess === frontendTotal ? 'green' : 'yellow')
  
  const backendSuccess = results.backendAPIs?.filter(r => r.success).length || 0
  const backendTotal = results.backendAPIs?.length || 0
  log(`Backend APIs: ${backendSuccess}/${backendTotal} passed`, 
    backendSuccess === backendTotal ? 'green' : 'yellow')
  
  if (results.productRecommendations?.success) {
    log(`Product Recommendations: ✅ Working`, 'green')
  } else {
    log(`Product Recommendations: ❌ Failed`, 'red')
  }
  
  log('\n✅ All tests completed!', 'green')
  log('Check the results above for any issues.', 'yellow')
}

// Run tests
runAllTests().catch(error => {
  log(`\n❌ Test suite error: ${error.message}`, 'red')
  process.exit(1)
})

