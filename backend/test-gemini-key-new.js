/**
 * Test the new Gemini API Key
 */
require('dotenv').config({ path: require('path').resolve(__dirname, '.env') })
require('dotenv').config({ path: require('path').resolve(__dirname, '../.env.local') })

const { GoogleGenerativeAI } = require('@google/generative-ai')

async function testGeminiKey() {
  console.log('\n🔑 Testing Google Gemini API Key')
  console.log('='.repeat(50))
  
  const apiKey = process.env.GOOGLE_GEMINI_API_KEY
  
  if (!apiKey) {
    console.log('❌ ERROR: GOOGLE_GEMINI_API_KEY not found in environment')
    console.log('   Make sure it\'s set in backend/.env or .env.local')
    process.exit(1)
  }
  
  console.log(`\n[*] API Key found`)
  console.log(`    Length: ${apiKey.length} characters`)
  console.log(`    Starts with: ${apiKey.substring(0, 15)}...`)
  
  try {
    const genAI = new GoogleGenerativeAI(apiKey)
    
    // Try gemini-2.5-flash first (newest model)
    const models = [
      'gemini-2.5-flash',
      'gemini-2.0-flash',
      'gemini-2.5-pro',
      'gemini-2.0-flash-001'
    ]
    
    let success = false
    
    for (const modelName of models) {
      try {
        console.log(`\n[*] Testing model: ${modelName}...`)
        const model = genAI.getGenerativeModel({ model: modelName })
        const result = await model.generateContent('Say "API key is working" in one sentence.')
        const response = await result.response
        const text = response.text()
        
        console.log(`✅ Model ${modelName} is working!`)
        console.log(`   Response: ${text}`)
        success = true
        break
      } catch (modelError) {
        const errorMsg = modelError.message || String(modelError)
        if (errorMsg.includes('429') || errorMsg.includes('quota')) {
          console.log(`⚠️  Model ${modelName}: Quota exceeded (key is valid but limit reached)`)
        } else if (errorMsg.includes('API_KEY') || errorMsg.includes('401')) {
          console.log(`❌ Model ${modelName}: Invalid API key`)
        } else {
          console.log(`⚠️  Model ${modelName}: ${errorMsg.substring(0, 100)}`)
        }
      }
    }
    
    if (success) {
      console.log('\n' + '='.repeat(50))
      console.log('✅ Gemini API Key is VALID!')
      console.log('='.repeat(50))
      console.log('\nYour API key is working correctly.')
      console.log('If analysis still fails, check:')
      console.log('1. Quota limits at https://makersuite.google.com/app/apikey')
      console.log('2. Image format is supported')
      console.log('3. Server logs for specific errors')
    } else {
      console.log('\n' + '='.repeat(50))
      console.log('❌ All models failed')
      console.log('='.repeat(50))
      console.log('\nPossible issues:')
      console.log('1. API key is invalid')
      console.log('2. Quota exceeded (wait a few minutes)')
      console.log('3. Network connectivity issues')
    }
  } catch (error) {
    console.error('\n❌ ERROR:', error.message)
    if (error.message.includes('API_KEY')) {
      console.error('   Invalid API key format')
    } else if (error.message.includes('429')) {
      console.error('   Quota exceeded - wait a few minutes')
    } else {
      console.error('   Unknown error:', error)
    }
    process.exit(1)
  }
}

testGeminiKey().catch(console.error)

