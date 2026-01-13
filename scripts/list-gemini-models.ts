/**
 * List available Gemini models
 */
import { GoogleGenerativeAI } from '@google/generative-ai'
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

const genAI = new GoogleGenerativeAI(API_KEY)

async function listModels() {
  try {
    console.log('📋 Fetching available models...')
    const models = await genAI.listModels()
    
    console.log('\n✅ Available Models:')
    console.log('=' .repeat(60))
    
    for (const model of models) {
      console.log(`\n📦 Model: ${model.name}`)
      console.log(`   Display Name: ${model.displayName}`)
      console.log(`   Supported Methods: ${model.supportedGenerationMethods?.join(', ') || 'N/A'}`)
    }
    
    console.log('\n' + '=' .repeat(60))
    console.log('\n💡 Try using the model name without the full path')
    console.log('   Example: Use "gemini-pro" instead of "models/gemini-pro"')
    
  } catch (error: any) {
    console.error('❌ Error listing models:', error.message)
    
    // Try direct API call
    console.log('\n🔄 Trying direct API call...')
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-pro' })
      const result = await model.generateContent('test')
      console.log('✅ Direct call with "gemini-pro" works!')
    } catch (e: any) {
      console.error('❌ Direct call failed:', e.message)
      console.log('\n⚠️  Possible issues:')
      console.log('   1. API key might be invalid')
      console.log('   2. API key might not have access to Gemini API')
      console.log('   3. Check API key at: https://makersuite.google.com/app/apikey')
    }
  }
}

listModels()



