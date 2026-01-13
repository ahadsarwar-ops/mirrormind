/**
 * Test to verify Sephora products are being returned from the products API
 */

require('dotenv').config({ path: '.env.local' })

async function testSephoraProductsIntegration() {
  console.log('🧪 Testing Sephora Products Integration\n')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  
  const baseUrl = process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
  
  // Test 1: Get products with Sephora filter
  console.log('TEST 1: Fetching products with retailer=sephora')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  
  try {
    const url = `${baseUrl}/api/products?category=all&skinType=Combination&retailer=sephora`
    console.log(`Requesting: ${url}\n`)
    
    const response = await fetch(url)
    const data = await response.json()
    
    if (data.success) {
      console.log(`✅ SUCCESS! API returned ${data.products?.length || 0} products`)
      console.log(`Source: ${data.source}`)
      console.log(`Gemini Powered: ${data.geminiPowered || false}\n`)
      
      // Check for Sephora products
      const sephoraProducts = data.products?.filter((p: any) => 
        p.retailer?.toLowerCase() === 'sephora'
      ) || []
      
      console.log(`Found ${sephoraProducts.length} Sephora products:\n`)
      
      if (sephoraProducts.length > 0) {
        sephoraProducts.slice(0, 5).forEach((product: any, index: number) => {
          console.log(`${index + 1}. ${product.name || 'Unknown'}`)
          console.log(`   Brand: ${product.brand || 'Unknown'}`)
          console.log(`   Price: $${product.price || '0.00'}`)
          console.log(`   Retailer: ${product.retailer}`)
          console.log(`   Image: ${product.imageUrl ? '✅' : '❌'}`)
          console.log('')
        })
        
        if (sephoraProducts.length > 5) {
          console.log(`... and ${sephoraProducts.length - 5} more Sephora products\n`)
        }
        
        console.log('✅ Sephora API integration is working!')
      } else {
        console.log('⚠️  No Sephora products found in results')
        console.log('   This might be normal if the API returned products from other sources')
      }
    } else {
      console.log('❌ API request failed')
      console.log('Error:', data.error || 'Unknown error')
    }
  } catch (error: any) {
    console.error('❌ Error testing products API:', error.message)
    console.log('\n💡 Make sure your Next.js dev server is running: npm run dev')
  }
  
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  
  // Test 2: Test Sephora detail endpoint
  console.log('TEST 2: Testing Sephora detail endpoint')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  
  try {
    const detailUrl = `${baseUrl}/api/sephora/detail?productId=P378800`
    console.log(`Requesting: ${detailUrl}\n`)
    
    const response = await fetch(detailUrl)
    const data = await response.json()
    
    if (data.success) {
      console.log('✅ Detail endpoint is accessible')
      if (data.product) {
        console.log('Product:', data.product.name || 'Unknown')
      } else {
        console.log('⚠️  No product data returned (204 response is normal)')
      }
    } else {
      console.log('Response:', data.message || data.error)
    }
  } catch (error: any) {
    console.error('Error:', error.message)
  }
  
  console.log('\n━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  console.log('📋 Summary')
  console.log('━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━\n')
  console.log('✅ Integration test completed!')
  console.log('\n💡 To test in browser:')
  console.log('   1. Start your dev server: npm run dev')
  console.log('   2. Visit: http://localhost:3000/products')
  console.log('   3. Click the "Sephora" filter button')
  console.log('   4. Check if Sephora products appear\n')
}

testSephoraProductsIntegration().catch(console.error)


