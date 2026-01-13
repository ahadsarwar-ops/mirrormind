/**
 * Simplified Automated Tests (No external dependencies)
 * Tests: Recommended Products, Nearest Doctor, Nearest Shop
 * 
 * Run: node test-features-simple.js
 */

const http = require('http')
const https = require('https')
const { URL } = require('url')

// Configuration
// Try multiple ports to find running frontend
const FRONTEND_PORTS = [3000, 3001, 3002]
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001'
const TEST_EMAIL = process.env.TEST_EMAIL || 'test@example.com'

// Detect which port frontend is running on
let FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000'

// Test results
const results = {
  recommendedProducts: { passed: 0, failed: 0, tests: [] },
  nearestDoctor: { passed: 0, failed: 0, tests: [] },
  nearestShop: { passed: 0, failed: 0, tests: [] }
}

// Simple fetch function
function fetch(url, options = {}) {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(url)
    const protocol = urlObj.protocol === 'https:' ? https : http
    const method = options.method || 'GET'
    const headers = options.headers || {}
    
    const req = protocol.request({
      hostname: urlObj.hostname,
      port: urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80),
      path: urlObj.pathname + urlObj.search,
      method: method,
      headers: headers
    }, (res) => {
      let data = ''
      res.on('data', chunk => data += chunk)
      res.on('end', () => {
        try {
          const json = JSON.parse(data)
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 300,
            status: res.statusCode,
            json: async () => json,
            text: async () => data
          })
        } catch (e) {
          resolve({
            ok: res.statusCode >= 200 && res.statusCode < 300,
            status: res.statusCode,
            json: async () => ({}),
            text: async () => data
          })
        }
      })
    })
    
    req.setTimeout(10000, () => {
      req.destroy()
      reject(new Error('Request timeout'))
    })
    
    req.on('error', (error) => {
      // Provide better error messages
      if (error.code === 'ECONNREFUSED') {
        reject(new Error(`Connection refused - Is the server running on ${urlObj.hostname}:${urlObj.port || (urlObj.protocol === 'https:' ? 443 : 80)}?`))
      } else if (error.code === 'ETIMEDOUT') {
        reject(new Error('Request timeout - Server took too long to respond'))
      } else {
        reject(error)
      }
    })
    
    req.setTimeout(10000, () => {
      req.destroy()
      reject(new Error('Request timeout'))
    })
    
    if (options.body) {
      req.write(options.body)
    }
    
    req.end()
  })
}

// Helper function to log test results
function logTest(feature, testName, passed, details = '') {
  const result = { testName, passed, details, timestamp: new Date().toISOString() }
  results[feature].tests.push(result)
  if (passed) {
    results[feature].passed++
    console.log(`✅ ${feature}: ${testName}`)
    if (details) console.log(`   ${details}`)
  } else {
    results[feature].failed++
    console.log(`❌ ${feature}: ${testName}`)
    if (details) console.log(`   ${details}`)
  }
}

// Helper function to test API endpoint
async function testEndpoint(url, options = {}) {
  try {
    let timeoutId = null
    const timeoutPromise = new Promise((_, reject) => {
      timeoutId = setTimeout(() => reject(new Error('Request timeout')), 30000)
    })
    
    const fetchPromise = fetch(url, options)
    
    const response = await Promise.race([fetchPromise, timeoutPromise])
    
    if (timeoutId) {
      clearTimeout(timeoutId)
    }
    
    const data = await response.json().catch(() => ({}))
    
    return {
      ok: response.ok,
      status: response.status,
      data,
      error: null
    }
  } catch (error) {
    return {
      ok: false,
      status: 0,
      data: {},
      error: error.message || String(error)
    }
  }
}

// Test 1: IP Detection
async function testIPDetection() {
  console.log('\n🔍 Testing IP Detection...')
  
  try {
    const response = await fetch('https://api.ipify.org?format=json')
    const data = await response.json()
    
    if (data.ip && typeof data.ip === 'string') {
      logTest('recommendedProducts', 'IP Detection', true, `IP: ${data.ip}`)
      return data.ip
    } else {
      logTest('recommendedProducts', 'IP Detection', false, 'Invalid IP response')
      return null
    }
  } catch (error) {
    logTest('recommendedProducts', 'IP Detection', false, error.message)
    return null
  }
}

// Test 2: Location Detection
async function testLocationDetection(ip) {
  console.log('\n🌍 Testing Location Detection...')
  
  // Try frontend first, then backend
  let url = `${FRONTEND_URL}/api/location${ip ? `?ip=${ip}` : ''}`
  let result = await testEndpoint(url)
  
  // If frontend route not found, try backend (if different)
  if (!result.ok && result.status === 404 && FRONTEND_URL !== BACKEND_URL) {
    console.log('   Trying backend for location...')
    url = `${BACKEND_URL}/api/location${ip ? `?ip=${ip}` : ''}`
    result = await testEndpoint(url)
  }
  
  if (result.ok && result.data.success && result.data.location) {
    const loc = result.data.location
    logTest('recommendedProducts', 'Location Detection', true, 
      `${loc.city}, ${loc.country} (${loc.latitude}, ${loc.longitude})`)
    return result.data
  } else {
    logTest('recommendedProducts', 'Location Detection', false, 
      result.error || result.data.error || `Status: ${result.status}`)
    return null
  }
}

// Test 3: Recommended Products
async function testRecommendedProducts(ip) {
  console.log('\n🛍️  Testing Recommended Products...')
  
  // Try backend products endpoint directly (this is the main endpoint)
  console.log('   Testing backend products endpoint...')
  let url = `${BACKEND_URL}/api/products/recommended?userEmail=${encodeURIComponent(TEST_EMAIL)}${ip ? `&ip=${ip}` : ''}`
  let result = await testEndpoint(url)
  
  // If backend fails, try frontend Next.js route
  if (!result.ok && result.status === 404 && FRONTEND_URL !== BACKEND_URL) {
    console.log('   Trying frontend Next.js API route...')
    url = `${FRONTEND_URL}/api/nearby-stores?userEmail=${encodeURIComponent(TEST_EMAIL)}${ip ? `&ip=${ip}` : ''}`
    result = await testEndpoint(url)
  }
  
  if (!result.ok) {
    logTest('recommendedProducts', 'API Endpoint', false, 
      `Status: ${result.status}, Error: ${result.data.error || result.error}`)
    return
  }
  
  logTest('recommendedProducts', 'API Endpoint', true, `Status: ${result.status}`)
  
  if (result.data.success !== undefined) {
    logTest('recommendedProducts', 'Response Structure', true, 'Has success field')
  } else {
    logTest('recommendedProducts', 'Response Structure', false, 'Missing success field')
  }
  
  if (result.data.products && Array.isArray(result.data.products)) {
    logTest('recommendedProducts', 'Products Array', true, 
      `${result.data.products.length} products returned`)
    
    if (result.data.products.length > 0) {
      const product = result.data.products[0]
      const hasRequiredFields = product.id && product.name && product.brand && product.price !== undefined
      logTest('recommendedProducts', 'Product Structure', hasRequiredFields, 
        hasRequiredFields ? 'All required fields present' : 'Missing required fields')
      
      const isHardcoded = product.id && product.id.startsWith('prod-') && 
                         (product.id.includes('hydration') || product.id.includes('oily') || 
                          product.id.includes('dry') || product.id.includes('normal'))
      logTest('recommendedProducts', 'Real Products (Not Hardcoded)', !isHardcoded,
        isHardcoded ? 'Hardcoded product detected' : 'Real products detected')
      
      const hasRealImage = product.imageUrl && 
                          product.imageUrl.startsWith('http') && 
                          !product.imageUrl.includes('placeholder')
      logTest('recommendedProducts', 'Product Images', hasRealImage,
        hasRealImage ? 'Real image URLs' : 'Placeholder or missing images')
    } else {
      logTest('recommendedProducts', 'Products Array', false, 'No products returned')
    }
  } else {
    logTest('recommendedProducts', 'Products Array', false, 'Products not an array or missing')
  }
  
  if (result.data.nearestStore && result.data.nearestStore.store) {
    const store = result.data.nearestStore.store
    logTest('recommendedProducts', 'Nearest Store', true, 
      `${store.name} (${store.distanceKm} km away)`)
  } else {
    logTest('recommendedProducts', 'Nearest Store', false, 'No nearest store in response')
  }
}

// Test 4: Nearest Doctor
async function testNearestDoctor(ip) {
  console.log('\n👨‍⚕️  Testing Nearest Doctor...')
  
  // Try frontend first, then backend
  let url = `${FRONTEND_URL}/api/nearby-doctors${ip ? `?ip=${ip}` : ''}`
  let result = await testEndpoint(url)
  
  // If frontend route not found, note that this is a Next.js API route
  if (!result.ok && result.status === 404) {
    logTest('nearestDoctor', 'API Endpoint', false, 
      `Route not found - This is a Next.js API route. Is Next.js frontend running?`)
    return
  }
  
  if (!result.ok) {
    logTest('nearestDoctor', 'API Endpoint', false, 
      `Status: ${result.status}, Error: ${result.data.error || result.error}`)
    return
  }
  
  logTest('nearestDoctor', 'API Endpoint', true, `Status: ${result.status}`)
  
  if (result.data.success !== undefined) {
    logTest('nearestDoctor', 'Response Structure', true, 'Has success field')
  } else {
    logTest('nearestDoctor', 'Response Structure', false, 'Missing success field')
  }
  
  if (result.data.doctors && Array.isArray(result.data.doctors)) {
    logTest('nearestDoctor', 'Doctors Array', true, 
      `${result.data.doctors.length} doctors returned`)
    
    if (result.data.doctors.length > 0) {
      const doctor = result.data.doctors[0]
      const hasRequiredFields = doctor.id && doctor.name && doctor.address && 
                               doctor.latitude && doctor.longitude && 
                               doctor.distance !== undefined
      logTest('nearestDoctor', 'Doctor Structure', hasRequiredFields,
        hasRequiredFields ? 'All required fields present' : 'Missing required fields')
      
      const isHardcoded = doctor.id && doctor.id.startsWith('doctor-')
      logTest('nearestDoctor', 'Real Doctors (Not Hardcoded)', !isHardcoded,
        isHardcoded ? 'Hardcoded doctor detected' : 'Real doctors from OpenStreetMap')
      
      const hasValidDistance = doctor.distance !== undefined && 
                               typeof doctor.distance === 'number' && 
                               doctor.distance >= 0
      logTest('nearestDoctor', 'Distance Calculation', hasValidDistance,
        hasValidDistance ? `Distance: ${doctor.distance.toFixed(2)} km` : 'Invalid distance')
    } else {
      logTest('nearestDoctor', 'Doctors Array', false, 'No doctors returned')
    }
  } else {
    logTest('nearestDoctor', 'Doctors Array', false, 'Doctors not an array or missing')
  }
  
  if (result.data.userLocation) {
    const loc = result.data.userLocation
    logTest('nearestDoctor', 'User Location', true,
      `${loc.city}, ${loc.country}`)
  } else {
    logTest('nearestDoctor', 'User Location', false, 'No user location in response')
  }
}

// Test 5: Nearest Shop
async function testNearestShop(ip) {
  console.log('\n🏬 Testing Nearest Shop...')
  
  // Try frontend first, then backend
  let url = `${FRONTEND_URL}/api/nearby-stores${ip ? `?ip=${ip}` : ''}`
  let result = await testEndpoint(url)
  
  // If frontend route not found, note that this is a Next.js API route
  if (!result.ok && result.status === 404) {
    logTest('nearestShop', 'API Endpoint', false, 
      `Route not found - This is a Next.js API route. Is Next.js frontend running?`)
    return
  }
  
  if (!result.ok) {
    logTest('nearestShop', 'API Endpoint', false, 
      `Status: ${result.status}, Error: ${result.data.error || result.error}`)
    return
  }
  
  logTest('nearestShop', 'API Endpoint', true, `Status: ${result.status}`)
  
  if (result.data.success !== undefined) {
    logTest('nearestShop', 'Response Structure', true, 'Has success field')
  } else {
    logTest('nearestShop', 'Response Structure', false, 'Missing success field')
  }
  
  if (result.data.nearestStore && result.data.nearestStore.store) {
    const store = result.data.nearestStore.store
    const hasRequiredFields = store.name && store.address && 
                             store.latitude && store.longitude &&
                             store.distanceKm !== undefined && store.distanceMiles !== undefined
    logTest('nearestShop', 'Store Structure', hasRequiredFields,
      hasRequiredFields ? 'All required fields present' : 'Missing required fields')
    
    logTest('nearestShop', 'Store Details', true,
      `${store.name} - ${store.distanceKm} km (${store.distanceMiles} miles)`)
    
    const hasValidDistance = store.distanceKm !== undefined && 
                            typeof store.distanceKm === 'number' && 
                            store.distanceKm >= 0
    logTest('nearestShop', 'Distance Calculation', hasValidDistance,
      hasValidDistance ? `Distance: ${store.distanceKm.toFixed(2)} km` : 'Invalid distance')
    
    if (store.city && store.country) {
      logTest('nearestShop', 'Store Location', true,
        `${store.city}, ${store.country}`)
    } else {
      logTest('nearestShop', 'Store Location', false, 'Missing city or country')
    }
  } else {
    logTest('nearestShop', 'Nearest Store', false, 'No nearest store in response')
  }
  
  if (result.data.products && Array.isArray(result.data.products) && result.data.products.length > 0) {
    const storeRetailer = result.data.storeRetailer || result.data.nearestStore?.store?.retailer
    if (storeRetailer) {
      const matchingProducts = result.data.products.filter(p => 
        p.retailer && p.retailer.toLowerCase().includes(storeRetailer.toLowerCase())
      )
      logTest('nearestShop', 'Products Filtered by Store', matchingProducts.length > 0,
        `${matchingProducts.length}/${result.data.products.length} products match store retailer`)
    }
  }
}

// Check which port frontend is running on
async function detectFrontendPort() {
  console.log('\n🔍 Detecting frontend server...')
  
  for (const port of FRONTEND_PORTS) {
    const url = `http://localhost:${port}`
    try {
      const response = await fetch(url, { timeout: 2000 })
      if (response.ok || response.status === 404) {
        // Server is responding (even if 404, it means server is running)
        console.log(`   ✅ Found frontend on port ${port}`)
        return url
      }
    } catch (error) {
      // Continue to next port
    }
  }
  
  console.log(`   ⚠️  Frontend not detected on ports ${FRONTEND_PORTS.join(', ')}`)
  console.log(`   Using default: ${FRONTEND_URL}`)
  return FRONTEND_URL
}

// Test backend health
async function testBackendHealth() {
  console.log('\n🔍 Testing backend health...')
  
  try {
    const response = await fetch(`${BACKEND_URL}/health`, { timeout: 5000 })
    if (response.ok) {
      logTest('recommendedProducts', 'Backend Health', true, 'Backend is running')
      return true
    } else {
      logTest('recommendedProducts', 'Backend Health', false, `Status: ${response.status}`)
      return false
    }
  } catch (error) {
    logTest('recommendedProducts', 'Backend Health', false, 
      `Connection failed - Is backend running on ${BACKEND_URL}?`)
    return false
  }
}

// Main test runner
async function runAllTests() {
  console.log('╔══════════════════════════════════════════════════════════════╗')
  console.log('║     AUTOMATED END-TO-END TESTS                              ║')
  console.log('║     Recommended Products | Nearest Doctor | Nearest Shop   ║')
  console.log('╚══════════════════════════════════════════════════════════════╝')
  
  // Detect frontend port
  FRONTEND_URL = await detectFrontendPort()
  
  // Test backend health
  const backendHealthy = await testBackendHealth()
  
  console.log(`\n🔧 Configuration:`)
  console.log(`   Frontend URL: ${FRONTEND_URL}`)
  console.log(`   Backend URL: ${BACKEND_URL}`)
  console.log(`   Test Email: ${TEST_EMAIL}`)
  console.log(`   Backend Status: ${backendHealthy ? '✅ Running' : '❌ Not Running'}`)
  
  // Step 1: Test IP Detection
  const ip = await testIPDetection()
  
  // Step 2: Test Location Detection
  const location = await testLocationDetection(ip)
  
  // Step 3: Test Recommended Products
  await testRecommendedProducts(ip)
  
  // Step 4: Test Nearest Doctor
  await testNearestDoctor(ip)
  
  // Step 5: Test Nearest Shop
  await testNearestShop(ip)
  
  // Print summary
  console.log('\n╔══════════════════════════════════════════════════════════════╗')
  console.log('║                    TEST SUMMARY                              ║')
  console.log('╚══════════════════════════════════════════════════════════════╝')
  
  const features = ['recommendedProducts', 'nearestDoctor', 'nearestShop']
  features.forEach(feature => {
    const r = results[feature]
    const total = r.passed + r.failed
    const percentage = total > 0 ? Math.round((r.passed / total) * 100) : 0
    const status = r.failed === 0 ? '✅ PASSED' : r.passed > 0 ? '⚠️  PARTIAL' : '❌ FAILED'
    
    console.log(`\n📊 ${feature}:`)
    console.log(`   ${status} - ${r.passed}/${total} tests passed (${percentage}%)`)
    
    if (r.failed > 0) {
      console.log(`   Failed tests:`)
      r.tests.filter(t => !t.passed).forEach(t => {
        console.log(`     - ${t.testName}: ${t.details}`)
      })
    }
  })
  
  const totalPassed = features.reduce((sum, f) => sum + results[f].passed, 0)
  const totalFailed = features.reduce((sum, f) => sum + results[f].failed, 0)
  const totalTests = totalPassed + totalFailed
  const overallPercentage = totalTests > 0 ? Math.round((totalPassed / totalTests) * 100) : 0
  
  console.log(`\n📈 Overall: ${totalPassed}/${totalTests} tests passed (${overallPercentage}%)`)
  
  if (totalFailed === 0) {
    console.log('\n✅ ALL TESTS PASSED!')
    process.exit(0)
  } else {
    console.log(`\n⚠️  ${totalFailed} test(s) failed. Please review the details above.`)
    process.exit(1)
  }
}

// Run tests
runAllTests().catch(error => {
  console.error('\n❌ Test runner error:', error)
  process.exit(1)
})

