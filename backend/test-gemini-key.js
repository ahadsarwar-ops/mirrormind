/**
 * Test Google Gemini 2.5 API Key
 * This script tests if the Gemini API key is configured correctly
 */

require('dotenv').config({ path: require('path').join(__dirname, '../.env.local') })
require('dotenv').config({ path: require('path').join(__dirname, '.env') })

const { GoogleGenerativeAI } = require('@google/generative-ai')

async function testGeminiKey() {
  console.log('\n🧪 Testing Google Gemini 2.5 API Key...\n')
  
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY
  
  if (!apiKey) {
    console.error('❌ ERROR: GOOGLE_GEMINI_API_KEY not found in environment variables')
    console.log('\n📝 Please set GOOGLE_GEMINI_API_KEY in .env.local file')
    process.exit(1)
  }
  
  console.log(`✅ API Key found: ${apiKey.substring(0, 15)}...`)
  console.log(`   Full key length: ${apiKey.length} characters\n`)
  
  try {
    console.log('🔄 Initializing Gemini AI...')
    const genAI = new GoogleGenerativeAI(apiKey)
    
    console.log('🔄 Testing with gemini-2.5-flash model...')
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' })
    
    console.log('🔄 Sending test request...')
    const result = await model.generateContent('Say "API test successful" in one sentence.')
    const response = await result.response
    const text = response.text()
    
    console.log('\n✅ SUCCESS! Gemini API key is valid and working!\n')
    console.log('📝 API Response:')
    console.log(`   "${text}"\n`)
    console.log('✅ Configuration complete! The backend can now use Gemini 2.5 for AI analysis.\n')
    
    process.exit(0)
  } catch (error) {
    console.error('\n❌ ERROR: Gemini API call failed\n')
    console.error('Error details:')
    console.error(`   Message: ${error.message}`)
    console.error(`   Type: ${error.name || 'Unknown'}`)
    
    if (error.message.includes('API_KEY_INVALID')) {
      console.error('\n💡 Hint: The API key appears to be invalid.')
      console.error('   Please check: https://makersuite.google.com/app/apikey')
    } else if (error.message.includes('PERMISSION_DENIED')) {
      console.error('\n💡 Hint: The API key may not have permission to use Gemini 2.5.')
      console.error('   Make sure Gemini API is enabled in Google Cloud Console.')
    } else if (error.message.includes('QUOTA_EXCEEDED')) {
      console.error('\n💡 Hint: API quota exceeded. Check your Google Cloud billing.')
    }
    
    console.error('\n')
    process.exit(1)
  }
}

testGeminiKey()

