/**
 * Test script to verify real IP location detection is working
 */

async function testLocationDetection() {
  console.log('🧪 Testing Real IP Location Detection...\n')
  
  try {
    // Test 1: Get location from API
    console.log('📍 Test 1: Getting location from API...')
    const locationResponse = await fetch('http://localhost:3000/api/location')
    const locationData = await locationResponse.json()
    
    console.log('\n✅ Location API Response:')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log(`IP Address: ${locationData.ip}`)
    console.log(`City: ${locationData.location?.city || 'N/A'}`)
    console.log(`Region: ${locationData.location?.region || 'N/A'}`)
    console.log(`Country: ${locationData.location?.country || 'N/A'}`)
    console.log(`Country Code: ${locationData.location?.countryCode || 'N/A'}`)
    console.log(`Coordinates: ${locationData.location?.latitude}, ${locationData.location?.longitude}`)
    console.log(`Timezone: ${locationData.location?.timezone || 'N/A'}`)
    console.log(`Is Real Data: ${locationData.isRealData ? '✅ YES' : '❌ NO'}`)
    console.log(`Is Fallback: ${locationData.isFallback ? '⚠️ YES (Using Mock Data)' : '✅ NO (Real Data)'}`)
    console.log(`Is Localhost: ${locationData.isLocalhost ? '⚠️ YES' : '✅ NO'}`)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
    
    // Verify it's real data
    if (locationData.isRealData && !locationData.isFallback) {
      console.log('✅ SUCCESS: Real location data detected!')
      console.log(`   Your location: ${locationData.location.city}, ${locationData.location.country}`)
    } else {
      console.log('⚠️ WARNING: Using fallback/mock data')
      console.log('   This might happen if:')
      console.log('   - Running on localhost')
      console.log('   - Geolocation APIs are unavailable')
      console.log('   - IP detection failed')
    }
    
    // Test 2: Get nearby stores based on location
    console.log('\n\n🏪 Test 2: Finding nearest store based on your location...')
    const storesResponse = await fetch('http://localhost:3000/api/nearby-stores')
    const storesData = await storesResponse.json()
    
    if (storesData.success) {
      console.log('\n✅ Nearby Stores API Response:')
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
      if (storesData.nearestStore?.store) {
        const store = storesData.nearestStore.store
        console.log(`Nearest Store: ${store.name}`)
        console.log(`Distance: ${store.distanceKm} km (${store.distanceMiles} miles)`)
      }
      console.log(`Products Found: ${storesData.products?.length || 0} products`)
      console.log(`Store Retailer: ${storesData.storeRetailer || 'N/A'}`)
      console.log(`Is Real Data: ${storesData.isRealData ? '✅ YES' : '❌ NO'}`)
      console.log(`Is Fallback: ${storesData.isFallback ? '⚠️ YES' : '✅ NO'}`)
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
      
      if (storesData.isRealData && !storesData.isFallback) {
        console.log('✅ SUCCESS: Store finder is using your real location!')
        console.log(`   Nearest store found based on your location in ${locationData.location.city}`)
      } else {
        console.log('⚠️ WARNING: Store finder might be using fallback location')
      }
    } else {
      console.log('❌ ERROR: Failed to get nearby stores')
      console.log(storesData.error || storesData.message)
    }
    
    // Test 3: Verify location matches
    console.log('\n\n🔍 Test 3: Verifying location consistency...')
    if (locationData.isRealData && storesData.isRealData) {
      console.log('✅ Both APIs are using real location data')
      console.log(`   Location: ${locationData.location.city}, ${locationData.location.country}`)
      console.log(`   IP: ${locationData.ip}`)
    } else {
      console.log('⚠️ Location data mismatch detected')
    }
    
    console.log('\n\n📊 Summary:')
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
    console.log(`IP Detection: ${locationData.ip && locationData.ip !== '127.0.0.1' ? '✅ Working' : '❌ Failed'}`)
    console.log(`Geolocation: ${locationData.isRealData ? '✅ Real Data' : '⚠️ Fallback'}`)
    console.log(`Store Finder: ${storesData.isRealData ? '✅ Using Real Location' : '⚠️ Using Fallback'}`)
    console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
    
  } catch (error) {
    console.error('❌ Error testing location detection:', error.message)
    console.log('\nMake sure:')
    console.log('1. Next.js dev server is running (npm run dev)')
    console.log('2. Server is accessible at http://localhost:3000')
  }
}

// Run the test
testLocationDetection()

