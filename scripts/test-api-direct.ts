/**
 * Test Google Gemini API key with direct REST API call
 */
import dotenv from 'dotenv'
import path from 'path'

const rootPath = path.join(__dirname, '../')
const envPath = path.join(rootPath, '.env.local')
dotenv.config({ path: envPath })

const API_KEY = process.env.GOOGLE_GEMINI_API_KEY

if (!API_KEY) {
  console.error('❌ GOOGLE_GEMINI_API_KEY not found')
  process.exit(1)
}

console.log('🔑 API Key:', API_KEY.substring(0, 15) + '...')
console.log('')

async function testDirectAPI() {
  try {
    // Try v1 API endpoint
    console.log('📡 Testing v1 API endpoint...')
    const v1Url = `https://generativelanguage.googleapis.com/v1/models?key=${API_KEY}`
    const v1Response = await fetch(v1Url)
    const v1Data = await v1Response.json()
    
    if (v1Response.ok && v1Data.models) {
      console.log('✅ v1 API works!')
      console.log('\n📋 Available Models:')
      v1Data.models.slice(0, 10).forEach((model: any) => {
        console.log(`   - ${model.name}`)
      })
      if (v1Data.models.length > 10) {
        console.log(`   ... and ${v1Data.models.length - 10} more`)
      }
      return
    }
    
    // Try v1beta
    console.log('\n📡 Testing v1beta API endpoint...')
    const v1betaUrl = `https://generativelanguage.googleapis.com/v1beta/models?key=${API_KEY}`
    const v1betaResponse = await fetch(v1betaUrl)
    const v1betaData = await v1betaResponse.json()
    
    if (v1betaResponse.ok && v1betaData.models) {
      console.log('✅ v1beta API works!')
      console.log('\n📋 Available Models:')
      v1betaData.models.slice(0, 10).forEach((model: any) => {
        console.log(`   - ${model.name}`)
      })
      if (v1betaData.models.length > 10) {
        console.log(`   ... and ${v1betaData.models.length - 10} more`)
      }
      return
    }
    
    // If both fail, show error
    console.error('❌ Both API endpoints failed')
    console.error('v1 Response:', v1Data)
    console.error('v1beta Response:', v1betaData)
    
  } catch (error: any) {
    console.error('❌ Error:', error.message)
    console.error('\n⚠️  Possible issues:')
    console.error('   1. API key might be invalid')
    console.error('   2. Gemini API might not be enabled')
    console.error('   3. Network/connectivity issue')
    console.error('\n💡 Check your API key at: https://aistudio.google.com/app/apikey')
  }
}

testDirectAPI()



