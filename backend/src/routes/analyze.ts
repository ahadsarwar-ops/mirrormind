import { Router, Request, Response } from 'express'
import multer from 'multer'
import { GoogleGenerativeAI } from '@google/generative-ai'
import Replicate from 'replicate'
import dotenv from 'dotenv'
import path from 'path'
import fs from 'fs'
// Product recommendations removed - only return skin analysis
// Products should be fetched separately from /api/products/recommended endpoint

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
    console.log(`   📁 Found .env.local at: ${envPath}`)
    break
  }
}

if (envPath) {
  dotenv.config({ path: envPath })
} else {
  // Fallback: try process.cwd()
  const fallbackPath = path.join(process.cwd(), '.env.local')
  dotenv.config({ path: fallbackPath })
  console.log(`   ⚠️  Using fallback path: ${fallbackPath}`)
}

// Also load from backend/.env if it exists
dotenv.config({ path: path.join(__dirname, '../.env') })

const router = Router()

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
})

const genAI = process.env.GOOGLE_GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY)
  : null

if (!genAI) {
  console.log('⚠️  Gemini AI not configured - GOOGLE_GEMINI_API_KEY not found')
} else {
  const keyPrefix = process.env.GOOGLE_GEMINI_API_KEY?.substring(0, 15) || ''
  console.log(`✅ Gemini AI initialized with key: ${keyPrefix}...`)
}

const replicate = process.env.REPLICATE_API_TOKEN
  ? new Replicate({
      auth: process.env.REPLICATE_API_TOKEN,
    })
  : null

// Helper functions - Real data validation (no manipulation)
function validateScore(value: any, min: number, max: number): number | null {
  if (typeof value === 'number' && !isNaN(value)) {
    return Math.max(min, Math.min(max, Math.round(value)))
  }
  if (typeof value === 'string') {
    const num = parseFloat(value)
    if (!isNaN(num)) {
      return Math.max(min, Math.min(max, Math.round(num)))
    }
  }
  return null // Return null if invalid - don't fake it
}

function extractMetricsFromText(text: string): any {
  const result: any = {}
  const scorePatterns = {
    symmetry: /symmetry[:\s]+(\d+)/i,
    clarity: /clarity[:\s]+(\d+)/i,
    glow: /glow[:\s]+(\d+)/i,
    hydration: /hydration[:\s]+(\d+)/i,
    texture: /texture[:\s]+(\d+)/i,
    tone: /tone[:\s]+(\d+)/i,
  }
  for (const [key, pattern] of Object.entries(scorePatterns)) {
    const match = text.match(pattern)
    if (match) {
      result[key] = parseInt(match[1])
    }
  }
  const skinTypeMatch = text.match(/(oily|dry|combination|normal)/i)
  if (skinTypeMatch) {
    result.skinType = skinTypeMatch[1].toLowerCase()
  }
  return result
}

// DEPRECATED: These functions generate fake data - NOT USED ANYMORE
// We now require real AI analysis instead of falling back to fake data
// Keeping for reference only - do not use in production
/*
function determineSkinType(metrics: any): string {
  if (metrics.hydration < 70 && metrics.texture > 80) return 'Dry'
  if (metrics.hydration > 85 && metrics.texture < 75) return 'Oily'
  if (metrics.hydration > 80 && metrics.texture > 80) return 'Normal'
  return 'Combination'
}

function generateStrengths(metrics: any): string[] {
  const strengths: string[] = []
  if (metrics.symmetry > 85) strengths.push('Excellent facial symmetry')
  if (metrics.clarity > 85) strengths.push('Clear and even skin tone')
  if (metrics.glow > 85) strengths.push('Healthy natural glow')
  if (metrics.hydration > 80) strengths.push('Good hydration levels')
  if (metrics.texture > 85) strengths.push('Smooth skin texture')
  if (strengths.length === 0) strengths.push('Overall healthy skin appearance')
  return strengths
}

function generateConcerns(metrics: any): string[] {
  const concerns: string[] = []
  if (metrics.hydration < 75) concerns.push('Slight dehydration')
  if (metrics.texture < 80) concerns.push('Minor texture irregularities')
  if (metrics.tone < 80) concerns.push('Uneven skin tone')
  if (metrics.clarity < 80) concerns.push('Some visible imperfections')
  return concerns
}

function generateRecommendations(metrics: any, skinType: string): string[] {
  const recommendations: string[] = []
  if (metrics.hydration < 75) {
    recommendations.push('Use a hydrating serum with hyaluronic acid')
  }
  if (metrics.texture < 80) {
    recommendations.push('Consider gentle exfoliation 2-3 times per week')
  }
  if (skinType === 'Oily') {
    recommendations.push('Use oil-free moisturizer and non-comedogenic products')
  } else if (skinType === 'Dry') {
    recommendations.push('Apply a rich moisturizer morning and night')
  }
  recommendations.push('Use SPF 30+ daily to protect your skin')
  return recommendations
}
*/

router.post('/', upload.single('image'), async (req: Request, res: Response) => {
  let lastError: any = null
  try {
    console.log('\n' + '='.repeat(60))
    console.log('📸 NEW IMAGE ANALYSIS REQUEST RECEIVED')
    console.log('='.repeat(60))
    
    const imageFile = req.file
    const imageUrl = req.body.imageUrl
    const description = req.body.description || null

    if (!imageFile && !imageUrl) {
      return res.status(400).json({
        error: 'Either image file or imageUrl is required'
      })
    }
    
    if (imageFile) {
      console.log(`📁 Image file received: ${(imageFile.size / 1024).toFixed(2)} KB`)
    } else if (imageUrl) {
      console.log(`🔗 Image URL received: ${imageUrl.substring(0, 50)}...`)
    }
    
    // Log description if provided
    if (description && description.trim()) {
      console.log('📝 User provided text description:', description.trim().substring(0, 50) + '...')
    }

    // Convert image to base64
    let imageBase64 = ''
    let mimeType = 'image/jpeg'
    
    if (imageFile) {
      imageBase64 = imageFile.buffer.toString('base64')
      mimeType = imageFile.mimetype || 'image/jpeg'
    } else if (imageUrl) {
      try {
        // If imageUrl starts with /uploads/, it's served by the backend
        // Otherwise, if it starts with /, try frontend URL, else use as-is
        let fetchUrl = imageUrl
        if (imageUrl.startsWith('/uploads/')) {
          // Backend serves uploads at /uploads/, so use backend URL
          const backendUrl = process.env.BACKEND_URL || `http://localhost:${process.env.BACKEND_PORT || 3001}`
          fetchUrl = `${backendUrl}${imageUrl}`
        } else if (imageUrl.startsWith('/')) {
          // Other paths starting with / might be from frontend
          fetchUrl = `${process.env.FRONTEND_URL || 'http://localhost:3000'}${imageUrl}`
        }
        const response = await fetch(fetchUrl)
        const blob = await response.blob()
        const arrayBuffer = await blob.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)
        imageBase64 = buffer.toString('base64')
        mimeType = blob.type || 'image/jpeg'
      } catch (fetchError) {
        return res.status(400).json({
          error: 'Failed to fetch image from URL'
        })
      }
    }

    // Try Gemini Vision API first
    let analysisResult: any = null
    let analysisSource = ''

    if (genAI) {
      console.log('\n🤖 GOOGLE GEMINI AI - STARTING ANALYSIS')
      console.log('   Status: ✅ Gemini AI is configured and ready')
      console.log('   API Key: ' + (process.env.GOOGLE_GEMINI_API_KEY?.substring(0, 15) || 'N/A') + '...')
      try {
        // Try multiple Gemini models - use correct model names from the API
        const geminiModels = [
          'gemini-2.5-flash',       // Latest Gemini 2.5 Flash (vision capable)
          'gemini-2.5-pro',         // Latest Gemini 2.5 Pro (vision capable)
          'gemini-2.0-flash',       // Gemini 2.0 Flash (vision capable)
          'gemini-flash-latest',    // Latest flash model
          'gemini-pro-latest',      // Latest pro model
        ]
        
        let geminiSuccess = false
        let lastError: any = null
        
        for (const modelName of geminiModels) {
          console.log(`\n   🔄 Attempting Gemini model: ${modelName}`)
          try {
            const model = genAI.getGenerativeModel({ model: modelName })
            
            // Build prompt with optional user description
            let userDescriptionText = ''
            if (description && description.trim()) {
              userDescriptionText = `\n\nUser's Additional Information:\n"${description.trim()}"\n\nPlease consider this information when analyzing the skin and providing recommendations.`
            }
            
            const prompt = `You are a professional dermatologist analyzing facial skin health. Analyze this image carefully and provide accurate, honest assessment.${userDescriptionText}

Be honest and accurate. Use the full 0-100 range. If skin has issues, score lower. If skin is excellent, score higher.

Return JSON ONLY:
{
  "symmetry": 0-100 (facial symmetry score - be honest),
  "clarity": 0-100 (skin clarity, blemishes, spots - lower if issues visible),
  "glow": 0-100 (natural radiance and health appearance),
  "hydration": 0-100 (moisture level appearance - lower if dry/dehydrated),
  "texture": 0-100 (smoothness, roughness - lower if rough),
  "tone": 0-100 (evenness of skin color - lower if uneven),
  "skinType": "oily|dry|combination|normal|sensitive",
  "strengths": ["specific positive observations from the image"],
  "concerns": ["specific issues visible in the image"],
  "recommendations": ["personalized advice based on actual analysis"]
}

Return ONLY valid JSON, no additional text.`

            const imagePart = {
              inlineData: {
                data: imageBase64,
                mimeType: mimeType,
              },
            }

            let result
            try {
              result = await model.generateContent([prompt, imagePart])
            } catch (formatError: any) {
              result = await model.generateContent({
                contents: [{
                  role: 'user',
                  parts: [
                    { text: prompt },
                    imagePart
                  ]
                }]
              })
            }

            const response = await result.response
            const text = response.text()
            
            const jsonMatch = text.match(/\{[\s\S]*\}/)
            if (jsonMatch) {
              try {
                analysisResult = JSON.parse(jsonMatch[0])
                analysisSource = 'gemini'
                geminiSuccess = true
                console.log(`\n   ✅✅✅ GEMINI ${modelName.toUpperCase()} - ANALYSIS SUCCESSFUL! ✅✅✅`)
                console.log(`   📊 Analysis completed successfully`)
                console.log(`   🎯 Model used: ${modelName}`)
                console.log(`   📈 Metrics extracted: ${Object.keys(analysisResult).length} fields`)
                break
              } catch (parseError: any) {
                analysisResult = extractMetricsFromText(text)
                if (analysisResult && Object.keys(analysisResult).length > 0) {
                  analysisSource = 'gemini'
                  geminiSuccess = true
                  break
                }
              }
            } else {
              analysisResult = extractMetricsFromText(text)
              if (analysisResult && Object.keys(analysisResult).length > 0) {
                analysisSource = 'gemini'
                geminiSuccess = true
                break
              }
            }
          } catch (modelError: any) {
            lastError = modelError
            const errorMessage = modelError.message || String(modelError)
            const isQuotaError = errorMessage.includes('429') || errorMessage.includes('quota') || errorMessage.includes('Quota')
            const isModelNotFound = errorMessage.includes('404') || errorMessage.includes('not found')
            
            if (isQuotaError) {
              console.error(`   ❌ Gemini model ${modelName} - QUOTA EXCEEDED:`, errorMessage)
              // If quota exceeded, don't try other models - they'll all fail
              throw new Error(`API quota exceeded: ${errorMessage}`)
            } else if (isModelNotFound) {
              console.warn(`   ⚠️ Gemini model ${modelName} not found, trying next model...`)
            } else {
              console.warn(`   ⚠️ Gemini model ${modelName} failed:`, errorMessage)
            }
            // Continue to next model only if not quota error
            continue
          }
        }
        
        if (!geminiSuccess) {
          console.log('\n   ❌❌❌ ALL GEMINI MODELS FAILED ❌❌❌')
          console.log('   Status: Gemini AI is NOT working')
          const errorMsg = lastError?.message || 'All Gemini models failed'
          const isQuotaError = errorMsg.includes('429') || errorMsg.includes('quota') || errorMsg.includes('Quota') || errorMsg.includes('exceeded')
          if (isQuotaError) {
            console.log('   ⚠️  Reason: API QUOTA EXCEEDED')
            throw new Error(`API quota exceeded: ${errorMsg}`)
          }
          console.log(`   ⚠️  Reason: ${errorMsg}`)
          throw new Error(errorMsg)
        }
      } catch (geminiError: any) {
        const errorMsg = geminiError.message || String(geminiError)
        const isQuotaError = errorMsg.includes('429') || errorMsg.includes('quota') || errorMsg.includes('Quota') || errorMsg.includes('exceeded')
        console.log(`\n   ❌❌❌ GEMINI AI ERROR ❌❌❌`)
        console.log(`   Status: Gemini AI is NOT working`)
        console.log(`   Error: ${errorMsg}`)
        if (isQuotaError) {
          console.log('   ⚠️  QUOTA EXCEEDED - API limit reached')
          // Re-throw quota errors so they're handled properly
          throw geminiError
        }
        // Silent fail for other errors, continue to Replicate fallback
      }
    } else {
      console.log('\n   ⚠️⚠️⚠️  GEMINI AI NOT CONFIGURED ⚠️⚠️⚠️')
      console.log('   Status: GOOGLE_GEMINI_API_KEY not found in environment')
      console.log('   Action: Cannot use Gemini AI for analysis')
    }

    // Fallback to Replicate
    if (!analysisResult && replicate && process.env.REPLICATE_API_TOKEN) {
      try {
        const modelOptions = [
          "llava-hf/llava-1.5-7b-hf",
          "yorickvp/llava-13b",
          "lucataco/llava-v1.6-mistral-7b",
        ]
        
        let output: any = null
        
        for (const model of modelOptions) {
          try {
            output = await replicate.run(model as any, {
              input: {
                image: `data:${mimeType};base64,${imageBase64}`,
                prompt: "You are a professional dermatologist. Analyze this facial skin image honestly. Use full 0-100 range. Return JSON: { \"symmetry\": 0-100, \"clarity\": 0-100, \"glow\": 0-100, \"hydration\": 0-100, \"texture\": 0-100, \"tone\": 0-100, \"skinType\": \"oily|dry|combination|normal|sensitive\", \"strengths\": [\"specific observations\"], \"concerns\": [\"specific issues\"], \"recommendations\": [\"personalized advice\"] }",
              }
            })
            break
          } catch (modelError: any) {
            continue
          }
        }
        
        if (output) {
          const outputText = typeof output === 'string' ? output : Array.isArray(output) ? output.join(' ') : JSON.stringify(output)
          const jsonMatch = outputText.match(/\{[\s\S]*\}/)
          if (jsonMatch) {
            analysisResult = JSON.parse(jsonMatch[0])
            analysisSource = 'replicate'
          }
        }
      } catch (replicateError: any) {
        // Silent fail
      }
    }

    if (!analysisResult) {
      // Check if it's a quota error
      const lastErrorMsg = (lastError?.message || '').toLowerCase()
      const isQuotaError = lastErrorMsg.includes('429') || lastErrorMsg.includes('quota') || lastErrorMsg.includes('exceeded')
      
      let errorDetails = 'Both Gemini and Replicate APIs failed. Cannot generate fake data - analysis must come from AI.'
      let troubleshooting: string[] = []
      
      if (isQuotaError) {
        errorDetails = 'API quota exceeded. Your free tier quota has been reached. Please wait or upgrade your plan.'
        troubleshooting = [
          '❌ API Quota Exceeded - You have reached your free tier limit',
          '⏰ Wait 30-60 minutes for quota to reset, or',
          '💳 Upgrade your Google Cloud plan for higher limits',
          '🔗 Check quota: https://ai.dev/usage?tab=rate-limit',
          '📚 Learn more: https://ai.google.dev/gemini-api/docs/rate-limits',
        ]
      } else {
        troubleshooting = [
          genAI ? '⚠️ Gemini API calls failed. Check server logs.' : '❌ Gemini API key not configured.',
          replicate ? '⚠️ Replicate API calls failed.' : '❌ Replicate API token not configured.',
          '📝 Check server terminal for detailed error messages',
        ]
      }
      
      troubleshooting.push('⚠️ This app requires real AI analysis - no fake data will be generated.')
      
      return res.status(isQuotaError ? 429 : 500).json({
        error: isQuotaError ? 'API Quota Exceeded' : 'Failed to analyze image',
        details: errorDetails,
        troubleshooting,
        lastError: lastError?.message || null,
      })
    }

    // Validate that we have required metrics from AI (don't fake it)
    const requiredMetrics = ['symmetry', 'clarity', 'glow', 'hydration', 'texture', 'tone']
    const missingMetrics = requiredMetrics.filter(key => 
      analysisResult[key] === undefined || analysisResult[key] === null
    )

    if (missingMetrics.length > 0) {
      return res.status(500).json({
        error: 'AI analysis incomplete',
        details: `Missing required metrics: ${missingMetrics.join(', ')}`,
        message: 'AI did not provide complete analysis. Cannot generate fake data - please try again.',
      })
    }

    // Validate and normalize scores - use full 0-100 range (REAL DATA)
    const metrics: any = {}
    const metricValues: number[] = []
    
    for (const key of requiredMetrics) {
      const validated = validateScore(analysisResult[key], 0, 100)
      if (validated === null) {
        return res.status(500).json({
          error: 'Invalid AI response',
          details: `Metric '${key}' is invalid or missing`,
          message: 'AI returned invalid data. Cannot proceed without real analysis.',
        })
      }
      metrics[key] = validated
      metricValues.push(validated)
    }

    const beautyScore = Math.max(0, Math.min(100, Math.round(
      metricValues.reduce((sum, val) => sum + val, 0) / metricValues.length
    )))

    // Require AI to provide skinType - don't guess it
    if (!analysisResult.skinType || typeof analysisResult.skinType !== 'string') {
      return res.status(500).json({
        error: 'AI analysis incomplete',
        details: 'Skin type not provided by AI',
        message: 'AI did not identify skin type. Cannot generate fake data - please try again.',
      })
    }

    const skinType = analysisResult.skinType.toLowerCase()

    // Require AI to provide strengths, concerns, recommendations - don't generate fake ones
    if (!Array.isArray(analysisResult.strengths) || analysisResult.strengths.length === 0) {
      return res.status(500).json({
        error: 'AI analysis incomplete',
        details: 'Strengths not provided by AI',
        message: 'AI did not provide strengths analysis. Cannot generate fake data - please try again.',
      })
    }

    if (!Array.isArray(analysisResult.concerns)) {
      return res.status(500).json({
        error: 'AI analysis incomplete',
        details: 'Concerns not provided by AI',
        message: 'AI did not provide concerns analysis. Cannot generate fake data - please try again.',
      })
    }

    if (!Array.isArray(analysisResult.recommendations) || analysisResult.recommendations.length === 0) {
      return res.status(500).json({
        error: 'AI analysis incomplete',
        details: 'Recommendations not provided by AI',
        message: 'AI did not provide recommendations. Cannot generate fake data - please try again.',
      })
    }

    const strengths = analysisResult.strengths
    const concerns = analysisResult.concerns
    const recommendations = analysisResult.recommendations

    // Return only skin analysis - no product recommendations
    // Products should be fetched separately from /api/products/recommended endpoint
    console.log('\n' + '='.repeat(60))
    console.log('✅ ANALYSIS COMPLETE - SENDING RESPONSE TO CLIENT')
    console.log(`   Source: ${analysisSource.toUpperCase()}`)
    console.log(`   Beauty Score: ${beautyScore}`)
    console.log(`   Skin Type: ${skinType}`)
    console.log('='.repeat(60) + '\n')
    
    res.json({
      success: true,
      analysis: {
        beautyScore,
        skinType,
        metrics,
        strengths,
        concerns,
        recommendations,
      },
      source: analysisSource || 'unknown',
    })
  } catch (error: any) {
    console.error('\n' + '='.repeat(60))
    console.error('❌ ANALYSIS ERROR')
    console.error('='.repeat(60))
    console.error('Error:', error.message)
    console.error('='.repeat(60) + '\n')
    res.status(500).json({
      error: 'Failed to analyze image',
      details: error.message
    })
  }
})

export default router

