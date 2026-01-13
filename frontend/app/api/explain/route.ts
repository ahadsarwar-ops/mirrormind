import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

// Initialize Gemini
const genAI = process.env.GOOGLE_GEMINI_API_KEY 
  ? new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY)
  : null

// Lazy load OpenAI only when needed (prevents webpack bundling issues)
async function getOpenAI() {
  if (!process.env.OPENAI_API_KEY || 
      process.env.OPENAI_API_KEY === 'your_openai_api_key_here' ||
      process.env.OPENAI_API_KEY.trim() === '') {
    return null
  }
  
  try {
    const { default: OpenAI } = await import('openai')
    return new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })
  } catch (error) {
    console.warn('⚠️ OpenAI SDK not available:', error)
    return null
  }
}

export async function POST(request: NextRequest) {
  try {
    const { analysisData, userQuestion } = await request.json()

    if (!analysisData) {
      return NextResponse.json(
        { error: 'Analysis data is required' },
        { status: 400 }
      )
    }

    // Generate explanation using Gemini 2.5 (preferred) or GPT-4 (fallback)
    const prompt = userQuestion 
      ? `Based on this skin analysis: ${JSON.stringify(analysisData)}, answer the user's question: "${userQuestion}". Provide a helpful, personalized response.`
      : `Based on this skin analysis data: ${JSON.stringify(analysisData)}, generate a comprehensive, user-friendly explanation of the results. Include:
        1. What the beauty score means
        2. Explanation of each metric (symmetry, clarity, glow, hydration, texture, tone)
        3. What the skin type means and how to care for it
        4. Why these strengths are important
        5. How to address the concerns
        6. Why these recommendations are suggested
        Make it conversational, encouraging, and easy to understand.`

    let explanation = ''

    // Try Gemini first
    if (genAI) {
      try {
        // Use Gemini 2.5 and 1.5 models
        const geminiModels = [
          'gemini-2.5-flash',       // Gemini 2.5 Flash (latest, fast)
          'gemini-2.5-pro',         // Gemini 2.5 Pro (latest, more accurate)
          'gemini-2.0-flash',       // Gemini 2.0 Flash (fallback)
          'gemini-1.5-flash',       // Gemini 1.5 Flash (fast, free tier)
          'gemini-1.5-pro',         // Gemini 1.5 Pro (more accurate)
          'gemini-pro',             // Fallback to gemini-pro
        ]
        
        let geminiSuccess = false
        let lastError: any = null
        
        for (const modelName of geminiModels) {
          try {
            const model = genAI.getGenerativeModel({ model: modelName })
            const result = await model.generateContent(prompt)
            const response = await result.response
            explanation = response.text()
            geminiSuccess = true
            break
          } catch (modelError: any) {
            lastError = modelError
            // If quota exceeded, wait and retry once
            if (modelError.status === 429 && modelError.message?.includes('quota')) {
              const retryDelay = modelError.errorDetails?.find((d: any) => d['@type'] === 'type.googleapis.com/google.rpc.RetryInfo')?.retryDelay
              if (retryDelay) {
                const delayMs = parseInt(retryDelay.replace('s', '')) * 1000 || 30000
                await new Promise(resolve => setTimeout(resolve, delayMs))
                // Retry once
                try {
                  const model = genAI.getGenerativeModel({ model: modelName })
                  const result = await model.generateContent(prompt)
                  const response = await result.response
                  explanation = response.text()
                  geminiSuccess = true
                  break
                } catch (retryError) {
                  continue
                }
              }
            }
            continue
          }
        }
        
        if (!geminiSuccess && lastError?.status === 429) {
          throw new Error('Gemini API quota exceeded. Please wait a few minutes and try again.')
        }
        
        if (!geminiSuccess) {
          throw lastError || new Error('All Gemini models failed')
        }
      } catch (geminiError: any) {
        // Fall back to OpenAI if Gemini fails and OpenAI is configured
        const openai = await getOpenAI()
        if (openai && geminiError.status !== 429) {
          try {
            const completion = await openai.chat.completions.create({
              model: "gpt-4",
              messages: [
                {
                  role: "system",
                  content: "You are a friendly, knowledgeable skincare expert. Provide clear, personalized advice based on skin analysis data."
                },
                {
                  role: "user",
                  content: prompt
                }
              ],
              temperature: 0.7,
              max_tokens: 1000,
            })
            explanation = completion.choices[0]?.message?.content || 'Unable to generate explanation.'
          } catch (openaiError: any) {
            throw new Error(`Both AI services failed. Gemini: ${geminiError.message || 'Unknown error'}. OpenAI: ${openaiError.message || 'Invalid API key'}`)
          }
        } else {
          throw geminiError
        }
      }
    } else {
      // Try OpenAI as fallback if Gemini is not configured
      const openai = await getOpenAI()
      if (openai) {
        try {
          const completion = await openai.chat.completions.create({
            model: "gpt-4",
            messages: [
              {
                role: "system",
                content: "You are a friendly, knowledgeable skincare expert. Provide clear, personalized advice based on skin analysis data."
              },
              {
                role: "user",
                content: prompt
              }
            ],
            temperature: 0.7,
            max_tokens: 1000,
          })
          explanation = completion.choices[0]?.message?.content || 'Unable to generate explanation.'
        } catch (openaiError: any) {
          throw new Error(`OpenAI API error: ${openaiError.message || 'Invalid API key'}`)
        }
      } else {
        return NextResponse.json(
          { error: 'No AI service configured. Please set GOOGLE_GEMINI_API_KEY or OPENAI_API_KEY' },
          { status: 500 }
        )
      }
    }

    return NextResponse.json({
      success: true,
      explanation,
      provider: genAI ? 'gemini' : 'openai',
    })
  } catch (error: any) {
    console.error('AI explanation error:', error)
    return NextResponse.json(
      { error: 'Failed to generate explanation', details: error.message },
      { status: 500 }
    )
  }
}

