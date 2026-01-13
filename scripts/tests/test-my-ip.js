/**
 * Test script to verify IP detection and store matching
 * Tests with your actual IP address
 */

const BASE_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000'

async function testMyIP() {
  console.log('\n🔍 Testing IP Detection and Store Matching\n')
  console.log(`Testing against: ${BASE_URL}\n`)

  try {
    // Test 1: Get location from your IP
    console.log('📍 Step 1: Detecting your location...')
    const locationResponse = await fetch(`${BASE_URL}/api/location`)
    
    if (!locationResponse.ok) {
      throw new Error(`Location API failed: ${locationResponse.status}`)
    }
    
    const locationData = await locationResponse.json()
    
    if (locationData.success && locationData.location) {
      const loc = locationData.location
      console.log('✅ Location detected successfully!')
      console.log(`   IP Address: ${locationData.ip}`)
      console.log(`   City: ${loc.city}`)
      console.log(`   Country: ${loc.country}`)
      console.log(`   Coordinates: ${loc.latitude}, ${loc.longitude}`)
      console.log(`   Is Real Data: ${locationData.isRealData ? '✅ Yes' : '❌ No (using fallback)'}`)
      console.log(`   Is Fallback: ${locationData.isFallback ? '⚠️ Yes' : '✅ No'}`)
      
      // Only show warning if it's NOT localhost but still using fallback
      const isLocalhost = locationData.ip === '127.0.0.1' || locationData.ip === '::1' || locationData.isLocalhost
      if ((!locationData.isRealData || locationData.isFallback) && !isLocalhost) {
        console.log('\n⚠️  Warning: Using fallback location data. IP detection may not be working correctly.')
      } else if (isLocalhost) {
        console.log('\nℹ️  Info: Using fallback data for localhost (expected in development).')
      }
    } else {
      throw new Error('Location API returned invalid data')
    }

    // Test 2: Get nearby stores based on your IP
    console.log('\n🏪 Step 2: Finding nearby stores...')
    const storesResponse = await fetch(`${BASE_URL}/api/nearby-stores`)
    
    if (!storesResponse.ok) {
      throw new Error(`Nearby Stores API failed: ${storesResponse.status}`)
    }
    
    const storesData = await storesResponse.json()
    
    if (storesData.success && storesData.nearestStore) {
      const userLoc = storesData.nearestStore.userLocation
      const store = storesData.nearestStore.store
      
      console.log('✅ Store found successfully!')
      console.log(`\n📍 Your Location:`)
      console.log(`   IP: ${userLoc.ip}`)
      console.log(`   City: ${userLoc.city}`)
      console.log(`   Country: ${userLoc.country}`)
      console.log(`   Coordinates: ${userLoc.latitude}, ${userLoc.longitude}`)
      
      console.log(`\n🏪 Nearest Store:`)
      console.log(`   Name: ${store.name}`)
      console.log(`   Address: ${store.address}`)
      console.log(`   City: ${store.city}`)
      console.log(`   Country: ${store.country}`)
      console.log(`   Distance: ${store.distanceKm} km (${store.distanceMiles} miles)`)
      console.log(`   Retailer: ${storesData.storeRetailer || 'N/A'}`)
      console.log(`   Emoji: ${storesData.storeEmoji || '🏬'}`)
      
      console.log(`\n🛍️  Products:`)
      console.log(`   Total Products: ${storesData.products?.length || 0}`)
      if (storesData.products && storesData.products.length > 0) {
        console.log(`   First 3 products:`)
        storesData.products.slice(0, 3).forEach((product, idx) => {
          console.log(`   ${idx + 1}. ${product.name} - ${product.retailer} ($${product.price})`)
        })
      }
      
      console.log(`\n📊 Status:`)
      console.log(`   Is Real Data: ${storesData.isRealData ? '✅ Yes' : '❌ No'}`)
      console.log(`   Is Fallback: ${storesData.isFallback ? '⚠️ Yes' : '✅ No'}`)
      console.log(`   Personalized: ${storesData.personalized ? '✅ Yes' : '❌ No'}`)
      console.log(`   Message: ${storesData.message || 'N/A'}`)
      
      // Validation checks
      console.log(`\n✅ Validation Checks:`)
      
      // Check if IP matches
      if (locationData.ip === userLoc.ip) {
        console.log(`   ✅ IP addresses match: ${userLoc.ip}`)
      } else {
        console.log(`   ⚠️  IP mismatch: Location=${locationData.ip}, Stores=${userLoc.ip}`)
      }
      
      // Check if location matches
      if (locationData.location.city === userLoc.city && 
          locationData.location.country === userLoc.country) {
        console.log(`   ✅ Location matches: ${userLoc.city}, ${userLoc.country}`)
      } else {
        console.log(`   ⚠️  Location mismatch`)
        console.log(`      Location API: ${locationData.location.city}, ${locationData.location.country}`)
        console.log(`      Stores API: ${userLoc.city}, ${userLoc.country}`)
      }
      
      // Check if store is appropriate for location
      const isPakistan = userLoc.country?.toLowerCase().includes('pakistan')
      const isPakistaniStore = store.name.toLowerCase().includes('daraz') ||
                              store.name.toLowerCase().includes('shophive') ||
                              store.name.toLowerCase().includes('symbios') ||
                              store.name.toLowerCase().includes('naheed')
      
      if (isPakistan && isPakistaniStore) {
        console.log(`   ✅ Store matches location (Pakistan → Pakistani store)`)
      } else if (!isPakistan && !isPakistaniStore) {
        console.log(`   ✅ Store matches location (International → International store)`)
      } else if (isPakistan && !isPakistaniStore) {
        console.log(`   ⚠️  Location is Pakistan but store is international`)
      } else {
        console.log(`   ⚠️  Location is international but store is Pakistani`)
      }
      
      // Check if products match location
      if (storesData.products && storesData.products.length > 0) {
        const pakistaniProducts = storesData.products.filter(p => 
          p.retailer.toLowerCase().includes('daraz') ||
          p.retailer.toLowerCase().includes('shophive') ||
          p.retailer.toLowerCase().includes('symbios') ||
          p.retailer.toLowerCase().includes('naheed')
        )
        
        if (isPakistan && pakistaniProducts.length > 0) {
          console.log(`   ✅ Products match location (${pakistaniProducts.length} Pakistani products)`)
        } else if (!isPakistan && pakistaniProducts.length === 0) {
          console.log(`   ✅ Products match location (No Pakistani products for international location)`)
        } else {
          console.log(`   ⚠️  Product mismatch: Location=${isPakistan ? 'Pakistan' : 'International'}, Products=${pakistaniProducts.length} Pakistani`)
        }
      }
      
      console.log(`\n${'='.repeat(60)}`)
      const isLocalhost = userLoc.ip === '127.0.0.1' || userLoc.ip === '::1'
      if (storesData.isRealData && !storesData.isFallback) {
        console.log('✅ SUCCESS: IP detection is working perfectly!')
        console.log(`   Your IP (${userLoc.ip}) is correctly detected`)
        console.log(`   Location: ${userLoc.city}, ${userLoc.country}`)
        console.log(`   Nearest store: ${store.name} (${store.distanceKm} km away)`)
      } else if (isLocalhost) {
        console.log('ℹ️  INFO: Using fallback data for localhost (expected in development).')
        console.log(`   To test with real IP: node test-real-ip.js YOUR_IP_ADDRESS`)
      } else {
        console.log('⚠️  WARNING: Using fallback data. IP detection may need attention.')
        console.log(`   IP: ${userLoc.ip}`)
        console.log(`   Location: ${userLoc.city}, ${userLoc.country}`)
      }
      console.log('='.repeat(60))
      
    } else {
      throw new Error('Nearby Stores API returned invalid data')
    }
    
  } catch (error) {
    console.error('\n❌ Test failed:', error.message)
    console.error(error)
    process.exit(1)
  }
}

// Run the test
testMyIP()
  .then(() => {
    console.log('\n✅ Test completed successfully!\n')
    // Give Node.js time to clean up handles before exiting
    setTimeout(() => {
      process.exit(0)
    }, 100)
  })
  .catch(error => {
    console.error('\n❌ Test suite failed:', error.message)
    console.error(error)
    setTimeout(() => {
      process.exit(1)
    }, 100)
  })

