/**
 * Quick IP Detection Test
 * Tests a few key scenarios quickly for rapid verification
 */

const BASE_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000'

const QUICK_TESTS = [
  {
    name: 'Pakistan IP',
    ip: '39.53.1.1',
    description: 'Should detect Pakistan and show Pakistani stores'
  },
  {
    name: 'USA IP',
    ip: '8.8.8.8',
    description: 'Should detect USA and show US stores'
  },
  {
    name: 'Localhost',
    ip: '127.0.0.1',
    description: 'Should return default location'
  },
  {
    name: 'x-forwarded-for header',
    headers: { 'x-forwarded-for': '39.53.1.1' },
    description: 'Should extract IP from header'
  }
]

async function testLocationAPI(ip, headers = {}) {
  try {
    const url = new URL(`${BASE_URL}/api/location`)
    if (ip) {
      url.searchParams.set('ip', ip)
    }

    const response = await fetch(url.toString(), {
      headers: {
        ...headers,
        'User-Agent': 'MirrorMind-QuickTest/1.0'
      }
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    return { error: error.message }
  }
}

async function testNearbyStoresAPI(ip, headers = {}) {
  try {
    const url = new URL(`${BASE_URL}/api/nearby-stores`)
    if (ip) {
      url.searchParams.set('ip', ip)
    }

    const response = await fetch(url.toString(), {
      headers: {
        ...headers,
        'User-Agent': 'MirrorMind-QuickTest/1.0'
      }
    })

    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`)
    }

    return await response.json()
  } catch (error) {
    return { error: error.message }
  }
}

async function runQuickTests() {
  console.log('\n🚀 Quick IP Detection Test\n')
  console.log(`Testing: ${BASE_URL}\n`)

  for (const test of QUICK_TESTS) {
    console.log(`\n📋 ${test.name}`)
    console.log(`   ${test.description}`)
    
    // Test Location API
    const locationResult = await testLocationAPI(test.ip, test.headers || {})
    if (locationResult.error) {
      console.log(`   ❌ Location API: ${locationResult.error}`)
    } else {
      const loc = locationResult.location || {}
      console.log(`   ✅ Location API: ${loc.city || 'N/A'}, ${loc.country || 'N/A'}`)
      console.log(`      IP: ${locationResult.ip || test.ip || 'N/A'}`)
    }

    // Test Nearby Stores API
    const storesResult = await testNearbyStoresAPI(test.ip, test.headers || {})
    if (storesResult.error) {
      console.log(`   ❌ Nearby Stores API: ${storesResult.error}`)
    } else {
      const store = storesResult.nearestStore?.store || storesResult.nearestStore || {}
      console.log(`   ✅ Nearby Stores API: ${store.name || 'N/A'}`)
      console.log(`      Distance: ${store.distanceKm || 'N/A'} km`)
      console.log(`      Products: ${storesResult.products?.length || 0}`)
    }

    await new Promise(resolve => setTimeout(resolve, 300))
  }

  console.log('\n✅ Quick test complete!\n')
}

runQuickTests().catch(console.error)

