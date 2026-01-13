/**
 * Test script to check product images from backend
 */

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001'

async function testProductImages() {
  console.log('🧪 Testing Product Images from Backend\n')
  console.log('Backend URL:', BACKEND_URL)
  console.log('')

  try {
    // Test 1: Get products from backend
    console.log('📦 Fetching products from backend...')
    const response = await fetch(`${BACKEND_URL}/api/products/recommended`, {
      headers: {
        'Content-Type': 'application/json',
      }
    })

    if (!response.ok) {
      console.error('❌ Backend returned:', response.status, response.statusText)
      return
    }

    const data = await response.json()
    
    if (!data.success || !data.products || data.products.length === 0) {
      console.error('❌ No products returned')
      console.log('Response:', JSON.stringify(data, null, 2))
      return
    }

    console.log(`✅ Received ${data.products.length} products\n`)

    // Test 2: Check each product's image
    console.log('🖼️  Checking product images:\n')
    data.products.forEach((product, index) => {
      console.log(`${index + 1}. ${product.name} (${product.brand})`)
      console.log(`   Retailer: ${product.retailer}`)
      console.log(`   Image URL: ${product.imageUrl || '❌ MISSING'}`)
      
      if (product.imageUrl) {
        // Check if URL is valid
        try {
          const url = new URL(product.imageUrl)
          console.log(`   ✅ Valid URL: ${url.hostname}`)
        } catch (e) {
          console.log(`   ❌ Invalid URL format`)
        }
      }
      console.log('')
    })

    // Test 3: Try to verify images are accessible
    console.log('🔍 Testing image accessibility...\n')
    for (const product of data.products.slice(0, 3)) {
      if (product.imageUrl) {
        try {
          const imgResponse = await fetch(product.imageUrl, { method: 'HEAD' })
          if (imgResponse.ok) {
            console.log(`✅ ${product.name}: Image accessible (${imgResponse.status})`)
          } else {
            console.log(`❌ ${product.name}: Image not accessible (${imgResponse.status})`)
          }
        } catch (error) {
          console.log(`⚠️  ${product.name}: Error checking image - ${error.message}`)
        }
      }
    }

  } catch (error) {
    console.error('❌ Error:', error.message)
  }
}

testProductImages()

