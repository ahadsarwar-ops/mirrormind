/**
 * Test Google Gemini API Key Configuration
 * This script verifies that the Gemini API key is properly configured and working
 */

require('dotenv').config({ path: '.env' })
const { GoogleGenerativeAI } = require('@google/generative-ai')

async function testGeminiKey() {
  console.log('\n' + '='.repeat(60))
  console.log('🔍 TESTING GOOGLE GEMINI API KEY')
  console.log('='.repeat(60))
  
  // Check if key exists
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY
  
  if (!apiKey) {
    console.log('\n❌ ERROR: GOOGLE_GEMINI_API_KEY not found in environment')
    console.log('   Please add GOOGLE_GEMINI_API_KEY to backend/.env file')
    console.log('\n   Example:')
    console.log('   GOOGLE_GEMINI_API_KEY=AIzaSy...')
    process.exit(1)
  }
  
  console.log(`\n✅ API Key found: ${apiKey.substring(0, 15)}...`)
  console.log(`   Key length: ${apiKey.length} characters`)
  
  // Test with Gemini API
  try {
    console.log('\n🤖 Testing Gemini API connection...')
    const genAI = new GoogleGenerativeAI(apiKey)
    
    // Try multiple models to find one that works
    const models = [
      'gemini-2.5-flash',
      'gemini-2.0-flash',
      'gemini-2.5-pro',
      'gemini-1.5-flash',
      'gemini-1.5-pro'
    ]
    
    let success = false
    let workingModel = null
    let lastError = null
    
    for (const modelName of models) {
      try {
        console.log(`   Trying model: ${modelName}...`)
        const model = genAI.getGenerativeModel({ model: modelName })
        
        const result = await Promise.race([
          model.generateContent('Say "Hello" in one word.'),
          new Promise((_, reject) => 
            setTimeout(() => reject(new Error('Timeout after 10 seconds')), 10000)
          )
        ])
        
        const response = await result.response
        const text = response.text()
        
        console.log(`   ✅ ${modelName} is working!`)
        console.log(`   Response: ${text.trim()}`)
        success = true
        workingModel = modelName
        break
      } catch (error) {
        const errorMsg = error.message || String(error)
        lastError = error
        
        if (errorMsg.includes('429') || errorMsg.includes('quota') || errorMsg.includes('rate limit')) {
          console.log(`   ⚠️  ${modelName}: Quota exceeded (this is OK - key is valid)`)
          success = true // Key is valid, just hit quota
          workingModel = modelName
          break
        } else if (errorMsg.includes('API_KEY_INVALID') || errorMsg.includes('invalid') || errorMsg.includes('401')) {
          console.log(`   ❌ ${modelName}: Invalid API key`)
          break // Don't try other models if key is invalid
        } else if (errorMsg.includes('not found') || errorMsg.includes('404')) {
          console.log(`   ⚠️  ${modelName}: Model not found, trying next...`)
          continue
        } else {
          console.log(`   ⚠️  ${modelName}: ${errorMsg.substring(0, 80)}`)
          continue
        }
      }
    }
    
    if (success) {
      console.log('\n' + '='.repeat(60))
      console.log('✅ GEMINI API KEY IS WORKING!')
      console.log('='.repeat(60))
      console.log(`   Working model: ${workingModel || 'N/A'}`)
      console.log(`   API Key: ${apiKey.substring(0, 15)}...`)
      console.log('\n✅ Configuration is correct!')
      console.log('   The Gemini API key is properly set and working.')
      if (workingModel && lastError?.message?.includes('quota')) {
        console.log('\n⚠️  Note: You hit the API quota limit, but the key is valid.')
        console.log('   This is normal for free tier. Wait a few minutes and try again.')
      }
      process.exit(0)
    } else {
      console.log('\n' + '='.repeat(60))
      console.log('❌ GEMINI API KEY TEST FAILED')
      console.log('='.repeat(60))
      console.log('   Last error:', lastError?.message || 'Unknown error')
      console.log('\n   Possible issues:')
      console.log('   1. Invalid API key - check your key in backend/.env')
      console.log('   2. API key not activated - activate it in Google AI Studio')
      console.log('   3. Network issues - check your internet connection')
      console.log('\n   Get a new key: https://aistudio.google.com/app/apikey')
      process.exit(1)
    }
  } catch (error) {
    console.log('\n❌ ERROR:', error.message)
    console.log('\n   Stack:', error.stack?.split('\n').slice(0, 3).join('\n'))
    process.exit(1)
  }
}

testGeminiKey()

