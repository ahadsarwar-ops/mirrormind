// Test Gemini API Key
// This script tests if your Gemini API key is working

const { GoogleGenerativeAI } = require('@google/generative-ai');
const path = require('path');
const fs = require('fs');

async function testGeminiAPI() {
  // Load .env.local
  const envFile = path.join(__dirname, '.env.local');
  if (!fs.existsSync(envFile)) {
    console.error('❌ .env.local not found!');
    process.exit(1);
  }

  const envContent = fs.readFileSync(envFile, 'utf8');
  const match = envContent.match(/^GOOGLE_GEMINI_API_KEY=(.+)$/m);
  if (!match) {
    console.error('❌ GOOGLE_GEMINI_API_KEY not found in .env.local');
    process.exit(1);
  }

  const apiKey = match[1].trim().replace(/["']/g, ''); // Remove quotes if present

  console.log('========================================');
  console.log('Testing Google Gemini API Key');
  console.log('========================================');
  console.log('');
  console.log('[*] API Key found');
  console.log('    Length:', apiKey.length, 'characters');
  console.log('    Starts with:', apiKey.substring(0, 15) + '...');
  console.log('');

  if (apiKey.length < 20) {
    console.log('⚠️  WARNING: API key seems too short');
    console.log('');
  }

  console.log('[*] Testing API connection...');
  console.log('');

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    
    // Try to get a model list (this tests the API key)
    // Updated to use correct model names from the API
    const models = [
      'gemini-2.5-flash',       // Latest Gemini 2.5 Flash (vision capable)
      'gemini-2.5-pro',         // Latest Gemini 2.5 Pro (vision capable)
      'gemini-2.0-flash',       // Gemini 2.0 Flash (vision capable)
      'gemini-flash-latest',    // Latest flash model
      'gemini-pro-latest',      // Latest pro model
    ];
    
    let success = false;
    let lastError = null;
    
    for (const modelName of models) {
      try {
        console.log(`[*] Trying model: ${modelName}...`);
        const model = genAI.getGenerativeModel({ model: modelName });
        
        // Try a simple text generation to test the key
        const result = await model.generateContent('Say "API key is working" if you can read this.');
        const response = await result.response;
        const text = response.text();
        
        console.log(`✅ Model ${modelName} is working!`);
        console.log(`   Response: ${text.substring(0, 100)}...`);
        console.log('');
        success = true;
        break;
      } catch (modelError) {
        lastError = modelError;
        const errorMsg = modelError.message || String(modelError);
        const isQuotaError = errorMsg.includes('429') || errorMsg.includes('quota') || errorMsg.includes('Quota');
        const isModelNotFound = errorMsg.includes('404') || errorMsg.includes('not found');
        
        if (isQuotaError) {
          console.log(`   ⚠️  Model ${modelName} - QUOTA EXCEEDED: ${errorMsg.substring(0, 200)}...`);
          console.log('   💡 This means your API key is VALID but quota limit reached.');
          console.log('   ⏰ Wait 30-60 minutes for quota to reset, or upgrade your plan.');
          console.log('');
        } else if (isModelNotFound) {
          console.log(`   ⚠️  Model ${modelName} not found, trying next model...`);
        } else {
          console.log(`   ❌ Model ${modelName} failed: ${errorMsg.substring(0, 200)}`);
        }
        continue;
      }
    }
    
    if (success) {
      console.log('========================================');
      console.log('✅ Gemini API Key is VALID!');
      console.log('========================================');
      console.log('');
      console.log('Your API key is working correctly.');
      console.log('If analysis still fails, check:');
      console.log('1. Image format is supported');
      console.log('2. Image size is reasonable');
      console.log('3. Server logs for specific errors');
      console.log('');
      process.exit(0);
    } else {
      console.log('');
      console.log('========================================');
      console.log('❌ All Gemini Models Failed');
      console.log('========================================');
      console.log('');
      console.log('Last error:', lastError?.message || 'Unknown error');
      console.log('');
      console.log('Possible issues:');
      console.log('1. Invalid API key');
      console.log('2. API quota exceeded');
      console.log('3. Network connectivity issues');
      console.log('4. API service temporarily unavailable');
      console.log('');
      console.log('To fix:');
      console.log('1. Verify key at: https://aistudio.google.com/apikey');
      console.log('2. Generate a new key if needed');
      console.log('3. Check your Google Cloud quota');
      console.log('');
      process.exit(1);
    }
  } catch (error) {
    console.log('');
    console.log('========================================');
    console.log('❌ Gemini API Test Failed');
    console.log('========================================');
    console.log('');
    console.error('Error:', error.message);
    console.error('Error name:', error.name);
    console.error('Error code:', error.code);
    console.log('');
    console.log('Possible causes:');
    if (error.message?.includes('API_KEY')) {
      console.log('• Invalid API key format');
    } else if (error.message?.includes('quota') || error.message?.includes('429')) {
      console.log('• API quota exceeded');
    } else if (error.message?.includes('401') || error.message?.includes('unauthorized')) {
      console.log('• Invalid or expired API key');
    } else {
      console.log('• Network or connectivity issue');
    }
    console.log('');
    process.exit(1);
  }
}

testGeminiAPI().catch(error => {
  console.error('Test runner error:', error);
  process.exit(1);
});
