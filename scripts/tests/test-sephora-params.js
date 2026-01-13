/**
 * Test Sephora API with different parameter combinations
 * Based on RapidAPI showing "Params(2)" - need to find the correct parameter names
 */

const RAPIDAPI_KEY = '2053eb7b89mshe76d631fd47443ep1753fejsna6a57ab642cc'

async function testSephoraParams() {
  console.log('🧪 Testing Sephora API with Different Parameter Combinations\n')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  
  // Common parameter name combinations for Sephora API
  const paramCombinations = [
    { productId: 'P378800' },
    { id: 'P378800' },
    { product_id: 'P378800' },
    { productId: '378800' },
    { id: '378800' },
    { sku: 'P378800' },
    { productId: 'P378800', country: 'us' },
    { id: 'P378800', locale: 'en-US' },
    { productId: 'P378800', region: 'us' },
  ]
  
  for (const params of paramCombinations) {
    const queryString = new URLSearchParams(params).toString()
    const url = `https://sephora.p.rapidapi.com/us/products/v2/detail?${queryString}`
    
    console.log(`Testing: ${url}`)
    console.log(`Parameters:`, params)
    
    try {
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'x-rapidapi-host': 'sephora.p.rapidapi.com',
          'x-rapidapi-key': RAPIDAPI_KEY,
        },
      })
      
      console.log(`Status: ${response.status} ${response.statusText}`)
      
      const responseText = await response.text()
      
      if (response.ok && response.status !== 204 && responseText) {
        console.log('✅ SUCCESS! Found working parameters!')
        try {
          const json = JSON.parse(responseText)
          console.log('Response:', JSON.stringify(json, null, 2).substring(0, 500))
          console.log('\n✅ WORKING PARAMETERS:', params)
          return params
        } catch {
          console.log('Response (text):', responseText.substring(0, 300))
        }
      } else if (response.status === 204) {
        console.log('⚠️  204 No Content')
      } else {
        console.log('❌ Failed:', responseText.substring(0, 200))
      }
    } catch (error) {
      console.error('Error:', error.message)
    }
    
    console.log('\n')
    
    // Small delay to avoid rate limits
    await new Promise(resolve => setTimeout(resolve, 500))
  }
  
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━')
  console.log('💡 Tip: Check RapidAPI documentation for exact parameter names')
  console.log('   The API shows "Params(2)" - you may need to check the docs for the exact names')
}

testSephoraParams().catch(console.error)


