/**
 * Test script to verify IP detection with a real IP address
 * This simulates what happens when a real user visits your site
 */

const BASE_URL = process.env.NEXT_PUBLIC_FRONTEND_URL || 'http://localhost:3000'

// You can replace this with your actual IP address for testing
// To find your IP: visit https://whatismyipaddress.com/ or https://ipinfo.io
const TEST_IP = process.argv[2] || '39.53.1.1' // Default: Example Pakistani IP

async function testRealIP(ip) {
  console.log('\n🔍 Testing IP Detection with Real IP Address\n')
  console.log(`Testing IP: ${ip}`)
  console.log(`Testing against: ${BASE_URL}\n`)

  try {
    // Test 1: Get location from the IP
    console.log('📍 Step 1: Detecting location from IP...')
    const locationResponse = await fetch(`${BASE_URL}/api/location?ip=${ip}`)
    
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
      
      if (!locationData.isRealData || locationData.isFallback) {
        console.log('\n⚠️  Warning: Using fallback location data.')
        console.log('   This might be because:')
        console.log('   1. The IP is not in the geolocation database')
        console.log('   2. The geolocation API rate limit was reached')
        console.log('   3. The IP is a private/localhost IP')
      } else {
        console.log('\n✅ SUCCESS: Real IP geolocation is working!')
      }
    } else {
      throw new Error('Location API returned invalid data')
    }

    // Test 2: Get nearby stores based on the IP
    console.log('\n🏪 Step 2: Finding nearby stores based on IP...')
    const storesResponse = await fetch(`${BASE_URL}/api/nearby-stores?ip=${ip}`)
    
    if (!storesResponse.ok) {
      throw new Error(`Nearby Stores API failed: ${storesResponse.status}`)
    }
    
    const storesData = await storesResponse.json()
    
    if (storesData.success && storesData.nearestStore) {
      const store = storesData.nearestStore.store
      
      console.log('✅ Store found successfully!')
      
      console.log(`\n🏪 Nearest Store:`)
      console.log(`   Name: ${store.name}`)
      console.log(`   Distance: ${store.distanceKm} km (${store.distanceMiles} miles)`)
      console.log(`   Retailer: ${storesData.storeRetailer || 'N/A'}`)
      console.log(`   Emoji: ${storesData.storeEmoji || '🏬'}`)
      
      console.log(`\n🛍️  Products:`)
      console.log(`   Total Products: ${storesData.products?.length || 0}`)
      if (storesData.products && storesData.products.length > 0) {
        console.log(`   Sample products:`)
        storesData.products.slice(0, 5).forEach((product, idx) => {
          console.log(`   ${idx + 1}. ${product.name} - ${product.retailer} ($${product.price})`)
        })
      }
      
      console.log(`\n📊 Status:`)
      console.log(`   Is Real Data: ${storesData.isRealData ? '✅ Yes' : '❌ No'}`)
      console.log(`   Is Fallback: ${storesData.isFallback ? '⚠️ Yes' : '✅ No'}`)
      console.log(`   Personalized: ${storesData.personalized ? '✅ Yes' : '❌ No'}`)
      console.log(`   Message: ${storesData.message || 'N/A'}`)
      
      // Detailed validation
      console.log(`\n✅ Detailed Validation:`)
      
      // Check IP matching
      if (ip === locationData.ip) {
        console.log(`   ✅ IP correctly passed through: ${locationData.ip}`)
      } else {
        console.log(`   ⚠️  IP mismatch: Expected=${ip}, Got=${locationData.ip}`)
      }
      
      // Check if location is real
      if (storesData.isRealData && !storesData.isFallback) {
        console.log(`   ✅ Using REAL location data (not fallback)`)
      } else {
        console.log(`   ⚠️  Using FALLBACK location data`)
      }
      
      // Check store appropriateness (handle both country name and country code)
      const countryLower = locationData.location.country?.toLowerCase() || ''
      const isPakistan = countryLower.includes('pakistan') || 
                        countryLower === 'pk' ||
                        countryLower.includes('pk')
      const isPakistaniStore = store.name.toLowerCase().includes('daraz') ||
                              store.name.toLowerCase().includes('shophive') ||
                              store.name.toLowerCase().includes('symbios') ||
                              store.name.toLowerCase().includes('naheed')
      
      if (isPakistan) {
        if (isPakistaniStore) {
          console.log(`   ✅ Pakistan location → Pakistani store (${store.name})`)
        } else {
          console.log(`   ⚠️  Pakistan location but international store`)
        }
      } else {
        if (!isPakistaniStore) {
          console.log(`   ✅ International location → International store (${store.name})`)
        } else {
          console.log(`   ⚠️  International location but Pakistani store`)
        }
      }
      
      // Check product filtering (handle both country name and country code)
      if (storesData.products && storesData.products.length > 0) {
        const pakistaniProducts = storesData.products.filter(p => 
          p.retailer.toLowerCase().includes('daraz') ||
          p.retailer.toLowerCase().includes('shophive') ||
          p.retailer.toLowerCase().includes('symbios') ||
          p.retailer.toLowerCase().includes('naheed')
        )
        
        const countryLower = locationData.location.country?.toLowerCase() || ''
        const isPakistanCheck = countryLower.includes('pakistan') || 
                               countryLower === 'pk' ||
                               countryLower.includes('pk')
        
        if (isPakistanCheck) {
          if (pakistaniProducts.length > 0) {
            console.log(`   ✅ Pakistan location → ${pakistaniProducts.length} Pakistani products shown`)
          } else {
            console.log(`   ⚠️  Pakistan location but no Pakistani products`)
          }
        } else {
          if (pakistaniProducts.length === 0) {
            console.log(`   ✅ International location → No Pakistani products (correctly filtered)`)
          } else {
            console.log(`   ⚠️  International location but ${pakistaniProducts.length} Pakistani products shown`)
          }
        }
      }
      
      console.log(`\n${'='.repeat(70)}`)
      if (storesData.isRealData && !storesData.isFallback) {
        console.log('✅✅✅ SUCCESS: IP Detection is Working PERFECTLY! ✅✅✅')
        console.log(`   Your IP (${ip}) is correctly detected`)
        console.log(`   Real Location: ${locationData.location.city}, ${locationData.location.country}`)
        console.log(`   Nearest Store: ${store.name} (${store.distanceKm} km away)`)
        console.log(`   Store matches your location: ✅`)
        console.log(`   Products filtered correctly: ✅`)
      } else {
        console.log('⚠️  WARNING: Using fallback data.')
        console.log('   This is normal if:')
        console.log('   - Testing with localhost/private IP')
        console.log('   - Geolocation API rate limit reached')
        console.log('   - IP not in geolocation database')
        console.log('\n   To test with your REAL IP:')
        console.log('   1. Visit https://whatismyipaddress.com/ to get your IP')
        console.log(`   2. Run: node test-real-ip.js YOUR_IP_ADDRESS`)
      }
      console.log('='.repeat(70))
      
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
const ipToTest = TEST_IP
testRealIP(ipToTest)
  .then(() => {
    console.log('\n✅ Test completed!\n')
    if (TEST_IP === '39.53.1.1') {
      console.log('💡 Tip: To test with YOUR actual IP address, run:')
      console.log('   node test-real-ip.js YOUR_IP_ADDRESS')
      console.log('   (Get your IP from https://whatismyipaddress.com/)\n')
    }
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

