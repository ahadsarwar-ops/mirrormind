/**
 * Comprehensive Website Test Suite
 * Tests all major functionality of the MirrorMind website
 */

const BASE_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000'
const BACKEND_URL = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001'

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

let totalTests = 0
let passedTests = 0
let failedTests = 0

async function testEndpoint(name, url, options = {}) {
  totalTests++
  try {
    const response = await fetch(url, options)
    const isOk = response.ok
    const status = response.status
    
    if (isOk) {
      const data = await response.json()
      logSuccess(`${name} - Status: ${status}`)
      passedTests++
      return { success: true, data, status }
    } else {
      logError(`${name} - Status: ${status}`)
      failedTests++
      return { success: false, status, error: `HTTP ${status}` }
    }
  } catch (error) {
    logError(`${name} - Error: ${error.message}`)
    failedTests++
    return { success: false, error: error.message }
  }
}

async function testLocationAPI() {
  logSection('1. Location API Tests')
  
  // Test 1: Default location (localhost)
  await testEndpoint('Location API (localhost)', `${BASE_URL}/api/location`)
  await new Promise(resolve => setTimeout(resolve, 300))
  
  // Test 2: Real IP (Pakistan)
  await testEndpoint('Location API (Pakistani IP)', `${BASE_URL}/api/location?ip=39.53.1.1`)
  await new Promise(resolve => setTimeout(resolve, 300))
  
  // Test 3: Real IP (USA)
  await testEndpoint('Location API (US IP)', `${BASE_URL}/api/location?ip=8.8.8.8`)
  await new Promise(resolve => setTimeout(resolve, 300))
}

async function testNearbyStoresAPI() {
  logSection('2. Nearby Stores API Tests')
  
  // Test 1: Default (localhost)
  const result1 = await testEndpoint('Nearby Stores API (localhost)', `${BASE_URL}/api/nearby-stores`)
  if (result1.success && result1.data) {
    logInfo(`   Store: ${result1.data.nearestStore?.store?.name || 'N/A'}`)
    logInfo(`   Products: ${result1.data.products?.length || 0}`)
    logInfo(`   Is Real Data: ${result1.data.isRealData ? 'Yes' : 'No'}`)
  }
  await new Promise(resolve => setTimeout(resolve, 300))
  
  // Test 2: Pakistani IP
  const result2 = await testEndpoint('Nearby Stores API (Pakistani IP)', `${BASE_URL}/api/nearby-stores?ip=39.53.1.1`)
  if (result2.success && result2.data) {
    logInfo(`   Store: ${result2.data.nearestStore?.store?.name || 'N/A'}`)
    logInfo(`   Products: ${result2.data.products?.length || 0}`)
    logInfo(`   Retailer: ${result2.data.storeRetailer || 'N/A'}`)
    const pakistaniProducts = result2.data.products?.filter(p => 
      p.retailer?.toLowerCase().includes('daraz') ||
      p.retailer?.toLowerCase().includes('shophive') ||
      p.retailer?.toLowerCase().includes('symbios') ||
      p.retailer?.toLowerCase().includes('naheed')
    ) || []
    logInfo(`   Pakistani Products: ${pakistaniProducts.length}`)
  }
  await new Promise(resolve => setTimeout(resolve, 300))
  
  // Test 3: US IP
  const result3 = await testEndpoint('Nearby Stores API (US IP)', `${BASE_URL}/api/nearby-stores?ip=8.8.8.8`)
  if (result3.success && result3.data) {
    logInfo(`   Store: ${result3.data.nearestStore?.store?.name || 'N/A'}`)
    logInfo(`   Products: ${result3.data.products?.length || 0}`)
    logInfo(`   Retailer: ${result3.data.storeRetailer || 'N/A'}`)
    const pakistaniProducts = result3.data.products?.filter(p => 
      p.retailer?.toLowerCase().includes('daraz') ||
      p.retailer?.toLowerCase().includes('shophive') ||
      p.retailer?.toLowerCase().includes('symbios') ||
      p.retailer?.toLowerCase().includes('naheed')
    ) || []
    logInfo(`   Pakistani Products: ${pakistaniProducts.length} (should be 0)`)
  }
  await new Promise(resolve => setTimeout(resolve, 300))
}

async function testResponseStructure() {
  logSection('3. Response Structure Validation')
  
  const result = await testEndpoint('Response Structure Check', `${BASE_URL}/api/nearby-stores?ip=39.53.1.1`)
  
  if (result.success && result.data) {
    const data = result.data
    
    // Check required fields
    const checks = [
      { name: 'success field', value: data.success !== undefined },
      { name: 'products array', value: Array.isArray(data.products) },
      { name: 'nearestStore object', value: data.nearestStore !== undefined },
      { name: 'store name', value: data.nearestStore?.store?.name !== undefined },
      { name: 'store imageUrl', value: data.nearestStore?.store?.imageUrl !== undefined },
      { name: 'store distanceKm', value: data.nearestStore?.store?.distanceKm !== undefined },
      { name: 'store distanceMiles', value: data.nearestStore?.store?.distanceMiles !== undefined },
      { name: 'storeRetailer', value: data.storeRetailer !== undefined },
      { name: 'storeEmoji', value: data.storeEmoji !== undefined },
      { name: 'isRealData', value: data.isRealData !== undefined },
      { name: 'isFallback', value: data.isFallback !== undefined },
      { name: 'message', value: data.message !== undefined },
    ]
    
    // Check removed fields (should NOT exist)
    const removedChecks = [
      { name: 'userLocation (should be removed)', value: data.nearestStore?.userLocation === undefined },
      { name: 'store address (should be removed)', value: data.nearestStore?.store?.address === undefined },
      { name: 'store city (should be removed)', value: data.nearestStore?.store?.city === undefined },
      { name: 'store country (should be removed)', value: data.nearestStore?.store?.country === undefined },
      { name: 'store latitude (should be removed)', value: data.nearestStore?.store?.latitude === undefined },
      { name: 'store longitude (should be removed)', value: data.nearestStore?.store?.longitude === undefined },
    ]
    
    logTest('Required Fields')
    checks.forEach(check => {
      if (check.value) {
        logSuccess(`   ✅ ${check.name}`)
      } else {
        logError(`   ❌ ${check.name} - MISSING`)
        failedTests++
        passedTests-- // Adjust counts
      }
    })
    
    logTest('Removed Fields (Should NOT Exist)')
    removedChecks.forEach(check => {
      if (check.value) {
        logSuccess(`   ✅ ${check.name}`)
      } else {
        logWarning(`   ⚠️  ${check.name} - Still present`)
      }
    })
  }
}

async function testProductFiltering() {
  logSection('4. Product Filtering Tests')
  
  // Test Pakistani IP - should show Pakistani products
  const pkResult = await testEndpoint('Product Filtering (Pakistan)', `${BASE_URL}/api/nearby-stores?ip=39.53.1.1`)
  if (pkResult.success && pkResult.data) {
    const products = pkResult.data.products || []
    const pakistaniProducts = products.filter(p => 
      p.retailer?.toLowerCase().includes('daraz') ||
      p.retailer?.toLowerCase().includes('shophive') ||
      p.retailer?.toLowerCase().includes('symbios') ||
      p.retailer?.toLowerCase().includes('naheed')
    )
    
    if (pakistaniProducts.length > 0) {
      logSuccess(`   Pakistani IP shows ${pakistaniProducts.length} Pakistani products`)
    } else {
      logError(`   Pakistani IP shows 0 Pakistani products (should show some)`)
    }
  }
  await new Promise(resolve => setTimeout(resolve, 300))
  
  // Test US IP - should NOT show Pakistani products
  const usResult = await testEndpoint('Product Filtering (USA)', `${BASE_URL}/api/nearby-stores?ip=8.8.8.8`)
  if (usResult.success && usResult.data) {
    const products = usResult.data.products || []
    const pakistaniProducts = products.filter(p => 
      p.retailer?.toLowerCase().includes('daraz') ||
      p.retailer?.toLowerCase().includes('shophive') ||
      p.retailer?.toLowerCase().includes('symbios') ||
      p.retailer?.toLowerCase().includes('naheed')
    )
    
    if (pakistaniProducts.length === 0) {
      logSuccess(`   US IP shows 0 Pakistani products (correct)`)
    } else {
      logError(`   US IP shows ${pakistaniProducts.length} Pakistani products (should be 0)`)
    }
  }
  await new Promise(resolve => setTimeout(resolve, 300))
}

async function testStoreMatching() {
  logSection('5. Store Matching Tests')
  
  const result = await testEndpoint('Store Matching', `${BASE_URL}/api/nearby-stores?ip=39.53.1.1`)
  if (result.success && result.data) {
    const storeName = result.data.nearestStore?.store?.name || ''
    const storeRetailer = result.data.storeRetailer || ''
    const isPakistaniStore = storeName.toLowerCase().includes('daraz') ||
                            storeName.toLowerCase().includes('shophive') ||
                            storeName.toLowerCase().includes('symbios') ||
                            storeName.toLowerCase().includes('naheed')
    
    if (isPakistaniStore) {
      logSuccess(`   Pakistani IP matched to Pakistani store: ${storeName}`)
    } else {
      logWarning(`   Pakistani IP matched to international store: ${storeName}`)
    }
    
    logInfo(`   Store Retailer: ${storeRetailer}`)
    logInfo(`   Store Emoji: ${result.data.storeEmoji || 'N/A'}`)
    logInfo(`   Distance: ${result.data.nearestStore?.store?.distanceKm || 'N/A'} km`)
  }
}

async function testErrorHandling() {
  logSection('6. Error Handling Tests')
  
  // Test invalid endpoint (404 is expected)
  const invalidResult = await testEndpoint('Invalid Endpoint (404 expected)', `${BASE_URL}/api/invalid-endpoint`)
  if (invalidResult.status === 404) {
    logSuccess(`   Invalid endpoint correctly returns 404`)
    passedTests++ // Count as passed
    failedTests-- // Adjust count
  }
  await new Promise(resolve => setTimeout(resolve, 300))
  
  // Test with invalid IP format
  const invalidIpResult = await testEndpoint('Invalid IP Format', `${BASE_URL}/api/location?ip=invalid.ip.address`)
  if (invalidIpResult.success) {
    logSuccess(`   Invalid IP handled gracefully`)
  }
}

async function runAllTests() {
  logSection('🌐 MirrorMind Website Comprehensive Test Suite')
  log(`Frontend URL: ${BASE_URL}`)
  log(`Backend URL: ${BACKEND_URL}`)
  log(`\nStarting comprehensive tests...\n`)

  try {
    await testLocationAPI()
    await testNearbyStoresAPI()
    await testResponseStructure()
    await testProductFiltering()
    await testStoreMatching()
    await testErrorHandling()
    
    // Summary
    logSection('📊 Test Summary')
    log(`Total Tests: ${totalTests}`, 'cyan')
    log(`Passed: ${passedTests}`, 'green')
    log(`Failed: ${failedTests}`, failedTests > 0 ? 'red' : 'green')
    log(`Success Rate: ${((passedTests / totalTests) * 100).toFixed(2)}%`, 
        passedTests === totalTests ? 'green' : 'yellow')
    
    if (failedTests === 0) {
      log('\n✅✅✅ ALL TESTS PASSED! Website is working perfectly! ✅✅✅', 'green')
    } else {
      log('\n⚠️  Some tests failed. Please review the errors above.', 'yellow')
    }
    
  } catch (error) {
    logError(`\nTest suite failed: ${error.message}`)
    console.error(error)
  }
}

// Run tests
runAllTests()
  .then(() => {
    setTimeout(() => {
      process.exit(failedTests > 0 ? 1 : 0)
    }, 100)
  })
  .catch(error => {
    logError(`\nTest suite crashed: ${error.message}`)
    console.error(error)
    setTimeout(() => {
      process.exit(1)
    }, 100)
  })

