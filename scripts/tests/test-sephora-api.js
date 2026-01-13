/**
 * Test script for Sephora API via RapidAPI
 * Run with: node test-sephora-api.js
 */

require('dotenv').config({ path: '.env.local' })

const RAPIDAPI_KEY = process.env.RAPIDAPI_KEY || '2053eb7b89mshe76d631fd47443ep1753fejsna6a57ab642cc'

async function testSephoraAPI() {
  console.log('🧪 Testing Sephora API via RapidAPI...\n')
  console.log(`📝 Using API Key: ${RAPIDAPI_KEY.substring(0, 20)}...\n`)

  // Test 1: Test the detail endpoint (from the curl command)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('TEST 1: Testing Product Detail Endpoint')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

  try {
    // Try with a sample product ID (you may need to adjust this)
    const testProductIds = [
      'P123456', // Generic test ID
      '123456',  // Numeric test ID
      'P378800', // Sample Sephora product ID format
    ]

    for (const productId of testProductIds) {
      console.log(`   Trying product ID: ${productId}`)
      
      const detailUrl = `https://sephora.p.rapidapi.com/us/products/v2/detail?productId=${encodeURIComponent(productId)}`
      
      const response = await fetch(detailUrl, {
        method: 'GET',
        headers: {
          'x-rapidapi-host': 'sephora.p.rapidapi.com',
          'x-rapidapi-key': RAPIDAPI_KEY,
        },
      })

      console.log(`   Status: ${response.status} ${response.statusText}`)
      
      if (response.ok) {
        const data = await response.json()
        console.log(`   ✅ SUCCESS! Product detail endpoint is working!`)
        console.log(`   Response structure:`, Object.keys(data))
        if (data.product) {
          console.log(`   Product Name: ${data.product.productName || data.product.name || 'N/A'}`)
          console.log(`   Brand: ${data.product.brandName || data.product.brand || 'N/A'}`)
        }
        console.log('\n')
        break // Success, no need to try other IDs
      } else {
        const errorText = await response.text()
        console.log(`   ❌ Failed: ${errorText.substring(0, 200)}`)
        
        if (response.status === 401 || response.status === 403) {
          console.log(`   ⚠️  Authentication error - check your API key`)
          break
        } else if (response.status === 404) {
          console.log(`   ℹ️  Product not found (this is OK - endpoint exists)`)
          continue // Try next product ID
        } else if (response.status === 429) {
          console.log(`   ⚠️  Rate limit exceeded - wait a moment and try again`)
          break
        }
      }
      console.log('\n')
    }
  } catch (error) {
    console.error(`   ❌ Error testing detail endpoint:`, error.message)
  }

  // Test 2: Test the search endpoint
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('TEST 2: Testing Product Search Endpoint')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

  try {
    const searchQueries = [
      'skincare',
      'cleanser',
      'serum',
    ]

    for (const query of searchQueries) {
      console.log(`   Searching for: "${query}"`)
      
      const searchUrl = `https://sephora.p.rapidapi.com/us/products/v2/search?query=${encodeURIComponent(query)}&pageSize=5`
      
      const response = await fetch(searchUrl, {
        method: 'GET',
        headers: {
          'x-rapidapi-host': 'sephora.p.rapidapi.com',
          'x-rapidapi-key': RAPIDAPI_KEY,
        },
      })

      console.log(`   Status: ${response.status} ${response.statusText}`)
      
      if (response.ok) {
        const data = await response.json()
        console.log(`   ✅ SUCCESS! Search endpoint is working!`)
        console.log(`   Response structure:`, Object.keys(data))
        
        // Check different possible response structures
        const products = data.products || data.data || data.items || []
        if (Array.isArray(products) && products.length > 0) {
          console.log(`   Found ${products.length} products`)
          const firstProduct = products[0]
          console.log(`   First product:`, {
            id: firstProduct.productId || firstProduct.id,
            name: firstProduct.productName || firstProduct.name,
            brand: firstProduct.brandName || firstProduct.brand,
          })
        } else {
          console.log(`   No products found in response`)
        }
        console.log('\n')
        break // Success
      } else {
        const errorText = await response.text()
        console.log(`   ❌ Failed: ${errorText.substring(0, 200)}`)
        
        if (response.status === 401 || response.status === 403) {
          console.log(`   ⚠️  Authentication error - check your API key`)
          break
        } else if (response.status === 404) {
          console.log(`   ℹ️  Search endpoint not available (may use different endpoint)`)
          continue
        } else if (response.status === 429) {
          console.log(`   ⚠️  Rate limit exceeded`)
          break
        }
      }
      console.log('\n')
    }
  } catch (error) {
    console.error(`   ❌ Error testing search endpoint:`, error.message)
  }

  // Test 3: Test API key validity (try base endpoint)
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('TEST 3: Testing API Key Validity')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')

  try {
    // Try a simple request to check if key is valid
    const testUrl = `https://sephora.p.rapidapi.com/us/products/v2/detail?productId=test`
    
    const response = await fetch(testUrl, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': 'sephora.p.rapidapi.com',
        'x-rapidapi-key': RAPIDAPI_KEY,
      },
    })

    console.log(`   Status: ${response.status} ${response.statusText}`)
    
    if (response.status === 401 || response.status === 403) {
      console.log(`   ❌ API Key is INVALID or EXPIRED`)
      console.log(`   Please check your RAPIDAPI_KEY in .env.local`)
    } else if (response.status === 404) {
      console.log(`   ✅ API Key is VALID (got 404 for invalid product, which is expected)`)
    } else if (response.status === 429) {
      console.log(`   ⚠️  API Key is valid but rate limit exceeded`)
    } else {
      console.log(`   ✅ API Key appears to be VALID`)
    }
  } catch (error) {
    console.error(`   ❌ Error testing API key:`, error.message)
  }

  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('📋 Summary')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  console.log('✅ Test completed!')
  console.log('\n💡 Tips:')
  console.log('   - If you see 401/403 errors, your API key is invalid')
  console.log('   - If you see 404 errors, the endpoint might use different parameters')
  console.log('   - If you see 429 errors, you\'ve hit the rate limit')
  console.log('   - Check RapidAPI dashboard for API documentation and usage limits')
  console.log('\n')
}

// Run the test
testSephoraAPI().catch(console.error)


