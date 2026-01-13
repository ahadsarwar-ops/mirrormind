/**
 * Automated End-to-End Tests for:
 * 1. Recommended Products
 * 2. Nearest Doctor
 * 3. Nearest Shop
 * 
 * Run: node test-features.js
 */

// Use built-in fetch (Node 18+) or node-fetch (Node < 18)
let fetch
try {
  // Try built-in fetch first (Node 18+)
  if (typeof globalThis.fetch === 'function') {
    fetch = globalThis.fetch
  } else {
    // Fallback to node-fetch
    fetch = require('node-fetch')
  }
} catch (e) {
  // If node-fetch is not available, use a simple fetch polyfill
  console.warn('⚠️  Using basic fetch - some features may not work')
  fetch = async (url, options) => {
    const https = require('https')
    const http = require('http')
    const { URL } = require('url')
    
    return new Promise((resolve, reject) => {
      const urlObj = new URL(url)
      const protocol = urlObj.protocol === 'https:' ? https : http
      
      const req = protocol.request(url, options || {}, (res) => {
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
      
      req.on('error', reject)
      if (options && options.signal) {
        options.signal.addEventListener('abort', () => {
          req.destroy()
          reject(new Error('Aborted'))
        })
      }
      req.end()
    })
  }
}

// Configuration
const FRONTEND_URL = process.env.FRONTEND_URL || 'http://localhost:3000'
const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001'
const TEST_EMAIL = process.env.TEST_EMAIL || 'test@example.com'

// Test results
const results = {
  recommendedProducts: { passed: 0, failed: 0, tests: [] },
  nearestDoctor: { passed: 0, failed: 0, tests: [] },
  nearestShop: { passed: 0, failed: 0, tests: [] }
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
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 30000) // 30 second timeout
    
    const response = await fetch(url, {
      ...options,
      signal: controller.signal
    })
    
    clearTimeout(timeout)
    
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
      error: error.message
    }
  }
}

// Test 1: IP Detection
async function testIPDetection() {
  console.log('\n🔍 Testing IP Detection...')
  
  try {
    const response = await fetch('https://api.ipify.org?format=json', {
      timeout: 5000
    })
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
  
  const url = `${FRONTEND_URL}/api/location${ip ? `?ip=${ip}` : ''}`
  const result = await testEndpoint(url)
  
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
  
  // Test 3.1: API endpoint exists
  const url = `${FRONTEND_URL}/api/nearby-stores?userEmail=${encodeURIComponent(TEST_EMAIL)}${ip ? `&ip=${ip}` : ''}`
  const result = await testEndpoint(url)
  
  if (!result.ok) {
    logTest('recommendedProducts', 'API Endpoint', false, 
      `Status: ${result.status}, Error: ${result.data.error || result.error}`)
    return
  }
  
  logTest('recommendedProducts', 'API Endpoint', true, `Status: ${result.status}`)
  
  // Test 3.2: Response structure
  if (result.data.success !== undefined) {
    logTest('recommendedProducts', 'Response Structure', true, 'Has success field')
  } else {
    logTest('recommendedProducts', 'Response Structure', false, 'Missing success field')
  }
  
  // Test 3.3: Products array
  if (result.data.products && Array.isArray(result.data.products)) {
    logTest('recommendedProducts', 'Products Array', true, 
      `${result.data.products.length} products returned`)
    
    // Test 3.4: Product structure
    if (result.data.products.length > 0) {
      const product = result.data.products[0]
      const hasRequiredFields = product.id && product.name && product.brand && product.price !== undefined
      logTest('recommendedProducts', 'Product Structure', hasRequiredFields, 
        hasRequiredFields ? 'All required fields present' : 'Missing required fields')
      
      // Test 3.5: Real products (not hardcoded)
      const isHardcoded = product.id && product.id.startsWith('prod-') && 
                         (product.id.includes('hydration') || product.id.includes('oily') || 
                          product.id.includes('dry') || product.id.includes('normal'))
      logTest('recommendedProducts', 'Real Products (Not Hardcoded)', !isHardcoded,
        isHardcoded ? 'Hardcoded product detected' : 'Real products detected')
      
      // Test 3.6: Product images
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
  
  // Test 3.7: Nearest store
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
  
  // Test 4.1: API endpoint exists
  const url = `${FRONTEND_URL}/api/nearby-doctors${ip ? `?ip=${ip}` : ''}`
  const result = await testEndpoint(url)
  
  if (!result.ok) {
    logTest('nearestDoctor', 'API Endpoint', false, 
      `Status: ${result.status}, Error: ${result.data.error || result.error}`)
    return
  }
  
  logTest('nearestDoctor', 'API Endpoint', true, `Status: ${result.status}`)
  
  // Test 4.2: Response structure
  if (result.data.success !== undefined) {
    logTest('nearestDoctor', 'Response Structure', true, 'Has success field')
  } else {
    logTest('nearestDoctor', 'Response Structure', false, 'Missing success field')
  }
  
  // Test 4.3: Doctors array
  if (result.data.doctors && Array.isArray(result.data.doctors)) {
    logTest('nearestDoctor', 'Doctors Array', true, 
      `${result.data.doctors.length} doctors returned`)
    
    // Test 4.4: Doctor structure
    if (result.data.doctors.length > 0) {
      const doctor = result.data.doctors[0]
      const hasRequiredFields = doctor.id && doctor.name && doctor.address && 
                               doctor.latitude && doctor.longitude && 
                               doctor.distance !== undefined
      logTest('nearestDoctor', 'Doctor Structure', hasRequiredFields,
        hasRequiredFields ? 'All required fields present' : 'Missing required fields')
      
      // Test 4.5: Real doctors (not hardcoded)
      const isHardcoded = doctor.id && doctor.id.startsWith('doctor-')
      logTest('nearestDoctor', 'Real Doctors (Not Hardcoded)', !isHardcoded,
        isHardcoded ? 'Hardcoded doctor detected' : 'Real doctors from OpenStreetMap')
      
      // Test 4.6: Distance calculation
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
  
  // Test 4.7: User location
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
  
  // Test 5.1: API endpoint exists
  const url = `${FRONTEND_URL}/api/nearby-stores${ip ? `?ip=${ip}` : ''}`
  const result = await testEndpoint(url)
  
  if (!result.ok) {
    logTest('nearestShop', 'API Endpoint', false, 
      `Status: ${result.status}, Error: ${result.data.error || result.error}`)
    return
  }
  
  logTest('nearestShop', 'API Endpoint', true, `Status: ${result.status}`)
  
  // Test 5.2: Response structure
  if (result.data.success !== undefined) {
    logTest('nearestShop', 'Response Structure', true, 'Has success field')
  } else {
    logTest('nearestShop', 'Response Structure', false, 'Missing success field')
  }
  
  // Test 5.3: Nearest store
  if (result.data.nearestStore && result.data.nearestStore.store) {
    const store = result.data.nearestStore.store
    const hasRequiredFields = store.name && store.address && 
                             store.latitude && store.longitude &&
                             store.distanceKm !== undefined && store.distanceMiles !== undefined
    logTest('nearestShop', 'Store Structure', hasRequiredFields,
      hasRequiredFields ? 'All required fields present' : 'Missing required fields')
    
    // Test 5.4: Store details
    logTest('nearestShop', 'Store Details', true,
      `${store.name} - ${store.distanceKm} km (${store.distanceMiles} miles)`)
    
    // Test 5.5: Distance calculation
    const hasValidDistance = store.distanceKm !== undefined && 
                            typeof store.distanceKm === 'number' && 
                            store.distanceKm >= 0
    logTest('nearestShop', 'Distance Calculation', hasValidDistance,
      hasValidDistance ? `Distance: ${store.distanceKm.toFixed(2)} km` : 'Invalid distance')
    
    // Test 5.6: Store location
    if (store.city && store.country) {
      logTest('nearestShop', 'Store Location', true,
        `${store.city}, ${store.country}`)
    } else {
      logTest('nearestShop', 'Store Location', false, 'Missing city or country')
    }
  } else {
    logTest('nearestShop', 'Nearest Store', false, 'No nearest store in response')
  }
  
  // Test 5.7: Products filtered by store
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

// Main test runner
async function runAllTests() {
  console.log('╔══════════════════════════════════════════════════════════════╗')
  console.log('║     AUTOMATED END-TO-END TESTS                              ║')
  console.log('║     Recommended Products | Nearest Doctor | Nearest Shop   ║')
  console.log('╚══════════════════════════════════════════════════════════════╝')
  console.log(`\n🔧 Configuration:`)
  console.log(`   Frontend URL: ${FRONTEND_URL}`)
  console.log(`   Backend URL: ${BACKEND_URL}`)
  console.log(`   Test Email: ${TEST_EMAIL}`)
  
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

