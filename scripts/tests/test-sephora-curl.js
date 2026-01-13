/**
 * Test Sephora API with exact curl command format
 */

const RAPIDAPI_KEY = '2053eb7b89mshe76d631fd47443ep1753fejsna6a57ab642cc'

async function testSephoraDetail() {
  console.log('🧪 Testing Sephora API Detail Endpoint\n')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  
  // Test without productId first (as in your curl command)
  console.log('TEST 1: Detail endpoint WITHOUT productId parameter')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  
  try {
    const url = 'https://sephora.p.rapidapi.com/us/products/v2/detail'
    const response = await fetch(url, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': 'sephora.p.rapidapi.com',
        'x-rapidapi-key': RAPIDAPI_KEY,
      },
    })
    
    console.log(`Status: ${response.status} ${response.statusText}`)
    const text = await response.text()
    
    if (response.ok) {
      console.log('✅ SUCCESS!')
      try {
        const json = JSON.parse(text)
        console.log('Response:', JSON.stringify(json, null, 2))
      } catch {
        console.log('Response (text):', text)
      }
    } else {
      console.log('❌ FAILED')
      console.log('Response:', text)
    }
  } catch (error) {
    console.error('Error:', error.message)
  }
  
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  
  // Test with productId
  console.log('TEST 2: Detail endpoint WITH productId parameter')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  
  const testProductIds = ['P378800', 'P123456', '123456']
  
  for (const productId of testProductIds) {
    try {
      const url = `https://sephora.p.rapidapi.com/us/products/v2/detail?productId=${encodeURIComponent(productId)}`
      console.log(`Testing with productId: ${productId}`)
      
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'x-rapidapi-host': 'sephora.p.rapidapi.com',
          'x-rapidapi-key': RAPIDAPI_KEY,
        },
      })
      
      console.log(`Status: ${response.status} ${response.statusText}`)
      const text = await response.text()
      
      if (response.ok) {
        console.log('✅ SUCCESS!')
        try {
          const json = JSON.parse(text)
          console.log('Response keys:', Object.keys(json))
          if (json.product) {
            console.log('Product Name:', json.product.productName || json.product.name)
            console.log('Brand:', json.product.brandName || json.product.brand)
          }
        } catch {
          console.log('Response (text):', text.substring(0, 500))
        }
        break
      } else {
        console.log('❌ FAILED')
        console.log('Response:', text.substring(0, 300))
        
        if (response.status === 403) {
          console.log('\n⚠️  You need to subscribe to the Sephora API on RapidAPI')
          break
        }
      }
    } catch (error) {
      console.error('Error:', error.message)
    }
    console.log('\n')
  }
}

testSephoraDetail().catch(console.error)


