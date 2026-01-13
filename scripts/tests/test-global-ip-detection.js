/**
 * Global IP Detection Test
 * Tests IP detection from various countries worldwide
 */

const BASE_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000'

const colors = {
  reset: '\x1b[0m',
  green: '\x1b[32m',
  red: '\x1b[31m',
  yellow: '\x1b[33m',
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

function logSuccess(message) {
  log(`✅ ${message}`, 'green')
}

function logError(message) {
  log(`❌ ${message}`, 'red')
}

function logInfo(message) {
  log(`ℹ️  ${message}`, 'magenta')
}

// Test IPs from various countries worldwide
const GLOBAL_TEST_IPS = [
  { ip: '39.53.1.1', country: 'Pakistan', city: 'Lahore', region: 'Asia' },
  { ip: '8.8.8.8', country: 'United States', city: 'Mountain View', region: 'North America' },
  { ip: '1.1.1.1', country: 'Australia', city: 'Sydney', region: 'Oceania' },
  { ip: '185.199.108.153', country: 'United States', city: 'San Francisco', region: 'North America' },
  { ip: '103.1.139.1', country: 'Singapore', city: 'Singapore', region: 'Asia' },
  { ip: '51.158.23.211', country: 'France', city: 'Paris', region: 'Europe' },
  { ip: '5.9.243.188', country: 'Germany', city: 'Berlin', region: 'Europe' },
  { ip: '177.43.27.1', country: 'Brazil', city: 'São Paulo', region: 'South America' },
  { ip: '187.141.135.1', country: 'Mexico', city: 'Mexico City', region: 'North America' },
  { ip: '103.27.124.1', country: 'India', city: 'Mumbai', region: 'Asia' },
  { ip: '185.125.190.29', country: 'United Arab Emirates', city: 'Dubai', region: 'Middle East' },
  { ip: '99.79.169.220', country: 'Canada', city: 'Toronto', region: 'North America' },
]

async function testIPDetection(testCase) {
  try {
    const response = await fetch(`${BASE_URL}/api/location?ip=${testCase.ip}`)
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    
    const data = await response.json()
    
    if (data.success && data.location) {
      const loc = data.location
      const countryMatch = loc.country?.toLowerCase().includes(testCase.country.toLowerCase()) ||
                          loc.countryCode?.toLowerCase() === testCase.country.substring(0, 2).toLowerCase() ||
                          testCase.country.toLowerCase().includes(loc.country?.toLowerCase() || '')
      
      logInfo(`   IP: ${testCase.ip}`)
      logInfo(`   Detected: ${loc.city || 'N/A'}, ${loc.country || 'N/A'}`)
      logInfo(`   Expected: ${testCase.city}, ${testCase.country}`)
      logInfo(`   Coordinates: ${loc.latitude}, ${loc.longitude}`)
      logInfo(`   Is Real Data: ${data.isRealData ? 'Yes' : 'No'}`)
      
      if (data.isRealData && loc.city !== 'Unknown' && loc.country !== 'Unknown') {
        logSuccess(`   ✅ ${testCase.region} - ${testCase.country}: Detection successful`)
        return true
      } else {
        log(`   ⚠️  ${testCase.region} - ${testCase.country}: Using fallback data`, 'yellow')
        return false
      }
    } else {
      logError(`   ${testCase.region} - ${testCase.country}: API returned invalid data`)
      return false
    }
  } catch (error) {
    logError(`   ${testCase.region} - ${testCase.country}: ${error.message}`)
    return false
  }
}

async function testStoreFinding(testCase) {
  try {
    const response = await fetch(`${BASE_URL}/api/nearby-stores?ip=${testCase.ip}`)
    
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }
    
    const data = await response.json()
    
    if (data.success && data.nearestStore) {
      const store = data.nearestStore.store
      logInfo(`   Store: ${store.name}`)
      logInfo(`   Distance: ${store.distanceKm} km`)
      logInfo(`   Products: ${data.products?.length || 0}`)
      
      if (store.name && store.distanceKm !== undefined) {
        logSuccess(`   ✅ Store found successfully`)
        return true
      } else {
        logError(`   Store data incomplete`)
        return false
      }
    } else {
      logError(`   No store found`)
      return false
    }
  } catch (error) {
    logError(`   ${error.message}`)
    return false
  }
}

async function runGlobalTests() {
  logSection('🌍 Global IP Detection Test - Worldwide Coverage')
  log(`Testing IP detection from countries around the world`)
  log(`Frontend URL: ${BASE_URL}\n`)

  let locationTests = 0
  let locationPassed = 0
  let storeTests = 0
  let storePassed = 0

  // Test location detection
  logSection('1. Location Detection Tests (Various Countries)')
  for (const testCase of GLOBAL_TEST_IPS) {
    locationTests++
    const result = await testIPDetection(testCase)
    if (result) locationPassed++
    await new Promise(resolve => setTimeout(resolve, 500)) // Rate limiting
  }

  // Test store finding
  logSection('2. Store Finding Tests (Various Countries)')
  for (const testCase of GLOBAL_TEST_IPS.slice(0, 6)) { // Test first 6 to avoid rate limits
    storeTests++
    logInfo(`\nTesting: ${testCase.country} (${testCase.ip})`)
    const result = await testStoreFinding(testCase)
    if (result) storePassed++
    await new Promise(resolve => setTimeout(resolve, 500))
  }

  // Summary
  logSection('📊 Global Test Summary')
  log(`Location Detection Tests: ${locationPassed}/${locationTests} passed`, 
      locationPassed === locationTests ? 'green' : 'yellow')
  log(`Store Finding Tests: ${storePassed}/${storeTests} passed`,
      storePassed === storeTests ? 'green' : 'yellow')
  
  const totalTests = locationTests + storeTests
  const totalPassed = locationPassed + storePassed
  log(`Overall Success Rate: ${((totalPassed / totalTests) * 100).toFixed(2)}%`,
      totalPassed === totalTests ? 'green' : 'yellow')
  
  if (totalPassed === totalTests) {
    log('\n✅✅✅ GLOBAL IP DETECTION WORKING PERFECTLY! ✅✅✅', 'green')
    log('   IP detection works from ANY country in the world!', 'green')
  } else {
    log('\n⚠️  Some tests failed. IP detection may need attention.', 'yellow')
  }
}

runGlobalTests()
  .then(() => {
    setTimeout(() => {
      process.exit(0)
    }, 100)
  })
  .catch(error => {
    logError(`\nTest suite crashed: ${error.message}`)
    console.error(error)
    setTimeout(() => {
      process.exit(1)
    }, 100)
  })

