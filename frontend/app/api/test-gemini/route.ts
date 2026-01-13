import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

export async function GET(request: NextRequest) {
  try {
    const apiKey = process.env.GOOGLE_GEMINI_API_KEY
    
    if (!apiKey) {
      return NextResponse.json({
        error: 'API key not configured',
        message: 'GOOGLE_GEMINI_API_KEY is not set in .env.local'
      }, { status: 400 })
    }

    const genAI = new GoogleGenerativeAI(apiKey)
    
    // Try multiple Gemini models (same as analyze route)
    // Updated to prioritize Gemini 2.5 models
    const geminiModels = [
      'gemini-2.5-flash',
      'gemini-2.5-pro',
      'gemini-2.0-flash',
      'gemini-2.0-flash-001',
      'gemini-1.5-flash',
      'gemini-1.5-pro',
      'gemini-pro',
    ]
    
    let lastError: any = null
    
    // Try each model until one works
    for (const modelName of geminiModels) {
      try {
        const model = genAI.getGenerativeModel({ model: modelName })
        const result = await model.generateContent('Say "API test successful"')
        const response = await result.response
        const text = response.text()
        
        return NextResponse.json({
          success: true,
          message: 'Gemini API key is valid and working!',
          model: modelName,
          response: text,
          apiKeyPrefix: apiKey.substring(0, 10) + '...',
          hint: 'All models tested successfully'
        })
      } catch (error: any) {
        lastError = error
        // Continue to next model
        continue
      }
    }
    
    // If all models failed, return detailed error
    return NextResponse.json({
      error: 'Gemini API call failed',
      message: lastError?.message || 'All models failed',
      details: lastError?.toString() || 'Unknown error',
      modelsTried: geminiModels,
      apiKeyPrefix: apiKey.substring(0, 10) + '...',
      hint: 'Check if the API key is valid at https://makersuite.google.com/app/apikey or if Generative Language API is enabled in Google Cloud Console'
    }, { status: 500 })
  } catch (error: any) {
    return NextResponse.json({
      error: 'Test failed',
      message: error.message,
      details: error.toString()
    }, { status: 500 })
  }
}

