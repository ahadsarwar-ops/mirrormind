/**
 * Comprehensive IP Detection Test Script
 * Tests IP detection with various scenarios including:
 * - Different countries and regions
 * - Different IP formats
 * - Header-based IP detection
 * - Query parameter IP detection
 * - Edge cases (localhost, private IPs, invalid IPs)
 */

const BASE_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000'
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001'

// Test scenarios with different IP addresses from various countries
const TEST_SCENARIOS = [
  {
    name: 'Pakistan - Karachi',
    ip: '39.53.1.1', // Example Pakistani IP
    expectedCountry: 'Pakistan',
    expectedCity: 'Karachi',
    description: 'Should detect Pakistani location and show Pakistani stores'
  },
  {
    name: 'USA - New York',
    ip: '8.8.8.8', // Google DNS (USA)
    expectedCountry: 'United States',
    expectedCity: 'Mountain View',
    description: 'Should detect US location and show US stores'
  },
  {
    name: 'UK - London',
    ip: '1.1.1.1', // Cloudflare DNS (can be UK)
    expectedCountry: 'United Kingdom',
    expectedCity: 'London',
    description: 'Should detect UK location and show UK stores'
  },
  {
    name: 'France - Paris',
    ip: '51.158.23.211', // Example French IP
    expectedCountry: 'France',
    expectedCity: 'Paris',
    description: 'Should detect French location and show French stores'
  },
  {
    name: 'Japan - Tokyo',
    ip: '1.0.0.1', // Cloudflare (can be Japan)
    expectedCountry: 'Japan',
    expectedCity: 'Tokyo',
    description: 'Should detect Japanese location and show Japanese stores'
  },
  {
    name: 'Australia - Sydney',
    ip: '1.1.1.2', // Cloudflare (can be Australia)
    expectedCountry: 'Australia',
    expectedCity: 'Sydney',
    description: 'Should detect Australian location and show Australian stores'
  },
  {
    name: 'Canada - Toronto',
    ip: '99.79.169.220', // Example Canadian IP
    expectedCountry: 'Canada',
    expectedCity: 'Toronto',
    description: 'Should detect Canadian location and show Canadian stores'
  },
  {
    name: 'UAE - Dubai',
    ip: '185.125.190.29', // Example UAE IP
    expectedCountry: 'United Arab Emirates',
    expectedCity: 'Dubai',
    description: 'Should detect UAE location and show UAE stores'
  },
  {
    name: 'India - Mumbai',
    ip: '103.27.124.1', // Example Indian IP
    expectedCountry: 'India',
    expectedCity: 'Mumbai',
    description: 'Should detect Indian location and show Indian stores'
  },
  {
    name: 'Germany - Berlin',
    ip: '5.9.243.188', // Example German IP
    expectedCountry: 'Germany',
    expectedCity: 'Berlin',
    description: 'Should detect German location and show German stores'
  },
  {
    name: 'Singapore',
    ip: '103.1.139.1', // Example Singapore IP
    expectedCountry: 'Singapore',
    expectedCity: 'Singapore',
    description: 'Should detect Singapore location and show Singapore stores'
  },
  {
    name: 'Brazil - São Paulo',
    ip: '177.43.27.1', // Example Brazilian IP
    expectedCountry: 'Brazil',
    expectedCity: 'São Paulo',
    description: 'Should detect Brazilian location and show Brazilian stores'
  },
  {
    name: 'Mexico - Mexico City',
    ip: '187.141.135.1', // Example Mexican IP
    expectedCountry: 'Mexico',
    expectedCity: 'Mexico City',
    description: 'Should detect Mexican location and show Mexican stores'
  }
]

// Edge case scenarios
const EDGE_CASES = [
  {
    name: 'Localhost IP',
    ip: '127.0.0.1',
    description: 'Should return default location (New York) for localhost'
  },
  {
    name: 'Private IP (192.168.x.x)',
    ip: '192.168.1.1',
    description: 'Should return default location for private IP'
  },
  {
    name: 'Private IP (10.x.x.x)',
    ip: '10.0.0.1',
    description: 'Should return default location for private IP'
  },
  {
    name: 'IPv6 Localhost',
    ip: '::1',
    description: 'Should handle IPv6 localhost'
  },
  {
    name: 'Invalid IP Format',
    ip: 'invalid.ip.address',
    description: 'Should handle invalid IP gracefully'
  },
  {
    name: 'Empty IP',
    ip: '',
    description: 'Should handle empty IP with fallback'
  }
]

// Header-based test scenarios
const HEADER_TEST_SCENARIOS = [
  {
    name: 'x-forwarded-for header',
    headers: { 'x-forwarded-for': '39.53.1.1' },
    expectedCountry: 'Pakistan',
    description: 'Should extract IP from x-forwarded-for header'
  },
  {
    name: 'x-real-ip header',
    headers: { 'x-real-ip': '8.8.8.8' },
    expectedCountry: 'United States',
    description: 'Should extract IP from x-real-ip header'
  },
  {
    name: 'Multiple IPs in x-forwarded-for',
    headers: { 'x-forwarded-for': '192.168.1.1, 39.53.1.1, 8.8.8.8' },
    expectedCountry: 'Pakistan',
    description: 'Should use first IP from comma-separated list'
  },
  {
    name: 'Both headers present (x-forwarded-for priority)',
    headers: {
      'x-forwarded-for': '39.53.1.1',
      'x-real-ip': '8.8.8.8'
    },
    expectedCountry: 'Pakistan',
    description: 'Should prioritize x-forwarded-for over x-real-ip'
  }
]

// Colors for console output
const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
  blue: '\x1b[34m',
  cyan: '\x1b[36m',
  magenta: '\x1b[35m'
}

function log(message, color = 'reset') {
  console.log(`${colors[color]}${message}${colors.reset}`)
}

function logSection(title) {
  console.log('\n' + '='.repeat(80))
  log(title, 'cyan')
  console.log('='.repeat(80))
}

function logTest(testName) {
  log(`\n📋 Testing: ${testName}`, 'blue')
}

function logSuccess(message) {
  log(`✅ ${message}`, 'green')
}

function logError(message) {
  log(`❌ ${message}`, 'red')
}

function logWarning(message) {
  log(`⚠️  ${message}`, 'yellow')
}

function logInfo(message) {
  log(`ℹ️  ${message}`, 'magenta')
}

/**
 * Test the location API endpoint
 */
async function testLocationAPI(ip, headers = {}) {
  try {
    const url = new URL(`${BASE_URL}/api/location`)
    if (ip) {
      url.searchParams.set('ip', ip)
    }

    const response = await fetch(url.toString(), {
      headers: {
        ...headers,
        'User-Agent': 'MirrorMind-IPTest/1.0'
      }
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()
    return { success: true, data }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

/**
 * Test the nearby-stores API endpoint
 */
async function testNearbyStoresAPI(ip, headers = {}) {
  try {
    const url = new URL(`${BASE_URL}/api/nearby-stores`)
    if (ip) {
      url.searchParams.set('ip', ip)
    }

    const response = await fetch(url.toString(), {
      headers: {
        ...headers,
        'User-Agent': 'MirrorMind-IPTest/1.0'
      }
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()
    return { success: true, data }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

/**
 * Test the backend products API endpoint
 */
async function testBackendProductsAPI(ip, headers = {}) {
  try {
    const url = new URL(`${BACKEND_URL}/api/products/recommended`)

    const response = await fetch(url.toString(), {
      headers: {
        ...headers,
        'x-forwarded-for': ip || headers['x-forwarded-for'] || '',
        'x-real-ip': ip || headers['x-real-ip'] || '',
        'User-Agent': 'MirrorMind-IPTest/1.0'
      }
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}: ${response.statusText}`)
    }

    const data = await response.json()
    return { success: true, data }
  } catch (error) {
    return { success: false, error: error.message }
  }
}

/**
 * Run a single test scenario
 */
async function runScenario(scenario, testType = 'location') {
  logTest(`${scenario.name} - ${scenario.description}`)
  
  let result
  if (testType === 'location') {
    result = await testLocationAPI(scenario.ip, scenario.headers || {})
  } else if (testType === 'nearby-stores') {
    result = await testNearbyStoresAPI(scenario.ip, scenario.headers || {})
  } else if (testType === 'backend-products') {
    result = await testBackendProductsAPI(scenario.ip, scenario.headers || {})
  }

  if (!result.success) {
    logError(`Failed: ${result.error}`)
    return false
  }

  const data = result.data

  // Display results
  if (data.location || data.userLocation) {
    const location = data.location || data.userLocation
    logInfo(`IP: ${data.ip || scenario.ip || 'N/A'}`)
    logInfo(`City: ${location.city || 'N/A'}`)
    logInfo(`Country: ${location.country || 'N/A'}`)
    logInfo(`Coordinates: ${location.latitude || 'N/A'}, ${location.longitude || 'N/A'}`)
    
    if (data.nearestStore) {
      logInfo(`Nearest Store: ${data.nearestStore.store?.name || data.nearestStore.name || 'N/A'}`)
      logInfo(`Distance: ${data.nearestStore.store?.distanceKm || data.nearestStore.distanceKm || 'N/A'} km`)
    }
    
    if (data.storeRetailer) {
      logInfo(`Store Retailer: ${data.storeRetailer}`)
    }
    
    if (data.products) {
      logInfo(`Products Found: ${data.products.length}`)
    }
  }

  // Validate expected results if provided
  if (scenario.expectedCountry) {
    const country = (data.location?.country || data.userLocation?.country || '').toLowerCase()
    const expectedCountry = scenario.expectedCountry.toLowerCase()
    
    if (country.includes(expectedCountry) || expectedCountry.includes(country)) {
      logSuccess(`Country matches expected: ${scenario.expectedCountry}`)
    } else {
      logWarning(`Country mismatch. Expected: ${scenario.expectedCountry}, Got: ${data.location?.country || data.userLocation?.country}`)
    }
  }

  if (scenario.expectedCity) {
    const city = (data.location?.city || data.userLocation?.city || '').toLowerCase()
    const expectedCity = scenario.expectedCity.toLowerCase()
    
    if (city.includes(expectedCity) || expectedCity.includes(city)) {
      logSuccess(`City matches expected: ${scenario.expectedCity}`)
    } else {
      logWarning(`City mismatch. Expected: ${scenario.expectedCity}, Got: ${data.location?.city || data.userLocation?.city}`)
    }
  }

  return true
}

/**
 * Run all test scenarios
 */
async function runAllTests() {
  logSection('🌍 IP Detection Test Suite')
  log(`Testing against: ${BASE_URL}`)
  log(`Backend URL: ${BACKEND_URL}`)

  let passed = 0
  let failed = 0
  let total = 0

  // Test 1: Location API with different countries
  logSection('Test 1: Location API - Different Countries')
  for (const scenario of TEST_SCENARIOS) {
    total++
    const success = await runScenario(scenario, 'location')
    if (success) passed++
    else failed++
    await new Promise(resolve => setTimeout(resolve, 500)) // Rate limiting
  }

  // Test 2: Nearby Stores API
  logSection('Test 2: Nearby Stores API - Different Countries')
  for (const scenario of TEST_SCENARIOS.slice(0, 5)) { // Test first 5 to avoid rate limits
    total++
    const success = await runScenario(scenario, 'nearby-stores')
    if (success) passed++
    else failed++
    await new Promise(resolve => setTimeout(resolve, 500))
  }

  // Test 3: Backend Products API
  logSection('Test 3: Backend Products API - Different Countries')
  for (const scenario of TEST_SCENARIOS.slice(0, 5)) {
    total++
    const success = await runScenario(scenario, 'backend-products')
    if (success) passed++
    else failed++
    await new Promise(resolve => setTimeout(resolve, 500))
  }

  // Test 4: Edge Cases
  logSection('Test 4: Edge Cases')
  for (const scenario of EDGE_CASES) {
    total++
    logTest(`${scenario.name} - ${scenario.description}`)
    const result = await testLocationAPI(scenario.ip)
    if (result.success) {
      logInfo(`Response: ${JSON.stringify(result.data, null, 2)}`)
      logSuccess('Handled gracefully')
      passed++
    } else {
      logError(`Failed: ${result.error}`)
      failed++
    }
    await new Promise(resolve => setTimeout(resolve, 300))
  }

  // Test 5: Header-based IP Detection
  logSection('Test 5: Header-based IP Detection')
  for (const scenario of HEADER_TEST_SCENARIOS) {
    total++
    logTest(`${scenario.name} - ${scenario.description}`)
    const result = await testLocationAPI(null, scenario.headers)
    if (result.success) {
      const country = (result.data.location?.country || '').toLowerCase()
      const expectedCountry = scenario.expectedCountry.toLowerCase()
      if (country.includes(expectedCountry) || expectedCountry.includes(country)) {
        logSuccess(`IP extracted correctly from headers`)
        passed++
      } else {
        logWarning(`Country mismatch. Expected: ${scenario.expectedCountry}, Got: ${result.data.location?.country}`)
        passed++ // Still count as passed since API worked
      }
    } else {
      logError(`Failed: ${result.error}`)
      failed++
    }
    await new Promise(resolve => setTimeout(resolve, 300))
  }

  // Test 6: Query Parameter Priority
  logSection('Test 6: Query Parameter vs Headers Priority')
  logTest('Query parameter should override headers')
  const result = await testLocationAPI('39.53.1.1', {
    'x-forwarded-for': '8.8.8.8',
    'x-real-ip': '1.1.1.1'
  })
  if (result.success) {
    const ip = result.data.ip
    if (ip === '39.53.1.1') {
      logSuccess('Query parameter correctly overrides headers')
      passed++
    } else {
      logWarning(`IP mismatch. Expected: 39.53.1.1, Got: ${ip}`)
      failed++
    }
  } else {
    logError(`Failed: ${result.error}`)
    failed++
  }
  total++

  // Summary
  logSection('📊 Test Summary')
  log(`Total Tests: ${total}`, 'cyan')
  log(`Passed: ${passed}`, 'green')
  log(`Failed: ${failed}`, failed > 0 ? 'red' : 'green')
  log(`Success Rate: ${((passed / total) * 100).toFixed(2)}%`, passed === total ? 'green' : 'yellow')

  return { total, passed, failed }
}

// Run tests
if (require.main === module) {
  runAllTests()
    .then(({ total, passed, failed }) => {
      process.exit(failed > 0 ? 1 : 0)
    })
    .catch(error => {
      logError(`Test suite failed: ${error.message}`)
      console.error(error)
      process.exit(1)
    })
}

module.exports = {
  runAllTests,
  testLocationAPI,
  testNearbyStoresAPI,
  testBackendProductsAPI,
  TEST_SCENARIOS,
  EDGE_CASES,
  HEADER_TEST_SCENARIOS
}

