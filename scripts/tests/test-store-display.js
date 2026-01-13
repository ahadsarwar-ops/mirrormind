/**
 * Test script to verify store display logic
 */

async function testStoreDisplay() {
  console.log('🧪 Testing Store Display Logic...\n')
  
  try {
    const response = await fetch('http://localhost:3000/api/nearby-stores')
    const data = await response.json()
    
    if (data.success && data.nearestStore) {
      const store = data.nearestStore.store
      const storeRetailer = data.storeRetailer || ''
      
      console.log('📦 Store Data:')
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
      console.log(`Name: ${store.name}`)
      console.log(`Address: ${store.address}`)
      console.log(`City: ${store.city}`)
      console.log(`Country: ${store.country}`)
      console.log(`Retailer: ${storeRetailer}`)
      console.log(`Latitude: ${store.latitude}`)
      console.log(`Longitude: ${store.longitude}`)
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
      
      // Test online store detection
      const storeRetailerLower = storeRetailer?.toLowerCase() || ''
      const storeNameLower = store.name?.toLowerCase() || ''
      const addressLower = store.address?.toLowerCase() || ''
      
      const isOnlineStore = addressLower.includes('online store') ||
                            storeRetailerLower.includes('daraz') ||
                            storeRetailerLower.includes('shophive') ||
                            storeRetailerLower.includes('symbios') ||
                            storeRetailerLower.includes('naheed') ||
                            storeNameLower.includes('daraz') ||
                            storeNameLower.includes('shophive') ||
                            storeNameLower.includes('symbios') ||
                            storeNameLower.includes('naheed')
      
      console.log('🔍 Detection Logic:')
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
      console.log(`Address contains "online store": ${addressLower.includes('online store')}`)
      console.log(`Retailer contains "daraz": ${storeRetailerLower.includes('daraz')}`)
      console.log(`Retailer contains "shophive": ${storeRetailerLower.includes('shophive')}`)
      console.log(`Retailer contains "symbios": ${storeRetailerLower.includes('symbios')}`)
      console.log(`Retailer contains "naheed": ${storeRetailerLower.includes('naheed')}`)
      console.log(`Store name contains "daraz": ${storeNameLower.includes('daraz')}`)
      console.log(`Is Online Store: ${isOnlineStore ? '✅ YES' : '❌ NO'}`)
      console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
      
      // Determine what should be displayed
      if (isOnlineStore) {
        const websiteUrl = storeRetailerLower.includes('daraz') ? 'https://www.daraz.pk' :
                          storeRetailerLower.includes('shophive') ? 'https://www.shophive.com' :
                          storeRetailerLower.includes('symbios') ? 'https://www.symbios.pk' :
                          storeRetailerLower.includes('naheed') ? 'https://www.naheed.pk' :
                          '#'
        
        console.log('✅ Expected Display for Online Store:')
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
        console.log(`Service Area: ${store.city}, ${store.country}`)
        console.log(`Type: Online Store`)
        console.log(`Button: "Visit Website" → ${websiteUrl}`)
        console.log(`Should NOT show: Physical address`)
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
      } else {
        console.log('✅ Expected Display for Physical Store:')
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
        console.log(`Address: ${store.address}`)
        console.log(`Location: ${store.city}, ${store.country}`)
        console.log(`Button: "Get Directions" → Google Maps`)
        console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
      }
      
    } else {
      console.log('❌ Failed to get store data')
    }
  } catch (error) {
    console.error('❌ Error:', error.message)
  }
}

testStoreDisplay()

