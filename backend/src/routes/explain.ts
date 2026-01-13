import { Router, Request, Response } from 'express'
import { GoogleGenerativeAI } from '@google/generative-ai'
import OpenAI from 'openai'
import dotenv from 'dotenv'
import path from 'path'
import fs from 'fs'

// Load environment variables from root .env.local
// Try multiple possible paths
const possibleRootPaths = [
  process.cwd(), // Current working directory
  path.join(process.cwd(), '..'), // One level up (project root when running from backend/)
  path.join(__dirname, '../../..'), // From dist/routes/
  path.join(__dirname, '../../../..'), // From src/routes/ (dev mode)
]

let envPath = ''
for (const rootPath of possibleRootPaths) {
  const testPath = path.join(rootPath, '.env.local')
  if (fs.existsSync(testPath)) {
    envPath = testPath
    break
  }
}

if (envPath) {
  dotenv.config({ path: envPath })
} else {
  // Fallback: try process.cwd()
  dotenv.config({ path: path.join(process.cwd(), '.env.local') })
}

// Also load from backend/.env if it exists
dotenv.config({ path: path.join(__dirname, '../.env') })

const router = Router()

const genAI = process.env.GOOGLE_GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY)
  : null

const openai = process.env.OPENAI_API_KEY && 
               process.env.OPENAI_API_KEY !== 'your_openai_api_key_here' &&
               process.env.OPENAI_API_KEY.trim() !== ''
  ? new OpenAI({
      apiKey: process.env.OPENAI_API_KEY,
    })
  : null

router.post('/', async (req: Request, res: Response) => {
  try {
    const { analysisData, userQuestion } = req.body

    if (!analysisData) {
      return res.status(400).json({
        error: 'Analysis data is required'
      })
    }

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

    if (genAI) {
      try {
        // Use models available on free tier
        const geminiModels = [
          'gemini-2.5-flash',
          'gemini-2.0-flash',
          'gemini-2.5-pro',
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
    } else if (openai) {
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
      return res.status(500).json({
        error: 'No AI service configured. Please set GOOGLE_GEMINI_API_KEY or OPENAI_API_KEY'
      })
    }

    res.json({
      success: true,
      explanation,
      provider: genAI ? 'gemini' : 'openai',
    })
  } catch (error: any) {
    console.error('AI explanation error:', error)
    res.status(500).json({
      error: 'Failed to generate explanation',
      details: error.message
    })
  }
})

export default router

