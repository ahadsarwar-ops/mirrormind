import { NextRequest, NextResponse } from 'next/server'
import { GoogleGenerativeAI } from '@google/generative-ai'

const genAI = process.env.GOOGLE_GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY)
  : null

// Constants
const MAX_IMAGE_SIZE = 10 * 1024 * 1024 // 10MB
const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp']
const API_TIMEOUT = 30000 // 30 seconds
const MAX_RETRIES = 2

/**
 * GET /api/analyze
 * Returns information about the analyze endpoint
 */
export async function GET(request: NextRequest) {
  return NextResponse.json({
    success: true,
    message: 'Analyze API endpoint',
    description: 'This endpoint analyzes skin images using AI',
    method: 'POST',
    required: {
      image: 'File upload (multipart/form-data)',
      imageUrl: 'Optional: URL to image instead of file upload'
    },
    response: {
      success: 'boolean',
      analysis: {
        healthScore: 'number (0-100) - overall skin health score',
        skinType: 'string',
        metrics: {
          symmetry: 'number (0-100)',
          clarity: 'number (0-100)',
          glow: 'number (0-100)',
          hydration: 'number (0-100)',
          texture: 'number (0-100)',
          tone: 'number (0-100)'
        },
        strengths: 'string[]',
        concerns: 'string[]',
        recommendations: 'string[]'
      },
      source: 'string (gemini)'
    },
    note: 'This endpoint requires POST method with image file or imageUrl'
  })
}

export async function POST(request: NextRequest) {
  try {
    console.log('\n' + '='.repeat(60))
    console.log('📸 NEW IMAGE ANALYSIS REQUEST RECEIVED (Frontend API)')
    console.log('='.repeat(60))
    
    const formData = await request.formData()
    const imageFile = formData.get('image') as File
    const imageUrl = formData.get('imageUrl') as string | null
    const description = formData.get('description') as string | null

    if (!imageFile && !imageUrl) {
      return NextResponse.json(
        { error: 'Either image file or imageUrl is required' },
        { status: 400 }
      )
    }
    
    if (imageFile) {
      console.log(`📁 Image file received: ${(imageFile.size / 1024).toFixed(2)} KB`)
    } else if (imageUrl) {
      console.log(`🔗 Image URL received: ${imageUrl.substring(0, 50)}...`)
    }

    // Validate image file if provided
    if (imageFile) {
      // Validate image size
      if (imageFile.size > MAX_IMAGE_SIZE) {
        return NextResponse.json(
          { 
            error: 'Image too large',
            details: `Image size (${(imageFile.size / 1024 / 1024).toFixed(2)}MB) exceeds maximum allowed size (${MAX_IMAGE_SIZE / 1024 / 1024}MB)`
          },
          { status: 400 }
        )
      }

      // Validate image type
      const fileType = imageFile.type || 'image/jpeg'
      if (!ALLOWED_IMAGE_TYPES.includes(fileType.toLowerCase())) {
        return NextResponse.json(
          { 
            error: 'Invalid image format',
            details: `Image type '${fileType}' is not supported. Allowed types: ${ALLOWED_IMAGE_TYPES.join(', ')}`
          },
          { status: 400 }
        )
      }
    }

    // Convert image to base64 for Gemini
    let imageBase64 = ''
    let mimeType = 'image/jpeg'
    
    if (imageFile) {
      try {
        const arrayBuffer = await imageFile.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)
        imageBase64 = buffer.toString('base64')
        mimeType = imageFile.type || 'image/jpeg'
      } catch (conversionError: any) {
        return NextResponse.json(
          { 
            error: 'Failed to process image',
            details: 'Error converting image to base64: ' + conversionError.message
          },
          { status: 400 }
        )
      }
    } else if (imageUrl) {
      // If URL provided, fetch and convert
      try {
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), API_TIMEOUT)
        
        const response = await fetch(imageUrl.startsWith('/') 
          ? `${process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'}${imageUrl}`
          : imageUrl,
          { signal: controller.signal }
        )
        
        clearTimeout(timeoutId)
        
        if (!response.ok) {
          throw new Error(`HTTP ${response.status}: ${response.statusText}`)
        }
        
        const blob = await response.blob()
        
        // Validate blob size
        if (blob.size > MAX_IMAGE_SIZE) {
          return NextResponse.json(
            { 
              error: 'Image too large',
              details: `Image size (${(blob.size / 1024 / 1024).toFixed(2)}MB) exceeds maximum allowed size (${MAX_IMAGE_SIZE / 1024 / 1024}MB)`
            },
            { status: 400 }
          )
        }
        
        // Validate blob type
        if (!ALLOWED_IMAGE_TYPES.includes(blob.type.toLowerCase())) {
          return NextResponse.json(
            { 
              error: 'Invalid image format',
              details: `Image type '${blob.type}' is not supported. Allowed types: ${ALLOWED_IMAGE_TYPES.join(', ')}`
            },
            { status: 400 }
          )
        }
        
        const arrayBuffer = await blob.arrayBuffer()
        const buffer = Buffer.from(arrayBuffer)
        imageBase64 = buffer.toString('base64')
        mimeType = blob.type || 'image/jpeg'
      } catch (fetchError: any) {
        if (fetchError.name === 'AbortError') {
          return NextResponse.json(
            { error: 'Request timeout', details: 'Image fetch timed out after 30 seconds' },
            { status: 408 }
          )
        }
        return NextResponse.json(
          { 
            error: 'Failed to fetch image from URL',
            details: fetchError.message || 'Unknown error occurred'
          },
          { status: 400 }
        )
      }
    }

    // Try Gemini Vision API first (more reliable)
    let analysisResult: any = null
    let analysisSource = ''
    let lastError: any = null // Declare at function scope so it's available outside the if block

    if (genAI) {
      console.log('\n🤖 GOOGLE GEMINI AI - STARTING ANALYSIS')
      console.log('   Status: ✅ Gemini AI is configured and ready')
      console.log('   API Key: ' + (process.env.GOOGLE_GEMINI_API_KEY?.substring(0, 15) || 'N/A') + '...')
      try {
        // Try multiple Gemini models (vision-capable models)
        // Using Gemini 2.5 and 1.5 models from the API
        const geminiModels = [
          'gemini-2.5-flash',       // Gemini 2.5 Flash (latest, vision capable, fast)
          'gemini-2.5-pro',         // Gemini 2.5 Pro (latest, vision capable, more accurate)
          'gemini-2.0-flash',       // Gemini 2.0 Flash (fallback)
          'gemini-1.5-flash',       // Gemini 1.5 Flash (vision capable, fast)
          'gemini-1.5-pro',         // Gemini 1.5 Pro (vision capable, more accurate)
          'gemini-pro',             // Fallback to gemini-pro
        ]
        
        let geminiSuccess = false
        
        for (const modelName of geminiModels) {
          console.log(`\n   🔄 Attempting Gemini model: ${modelName}`)
          let retryCount = 0
          let modelSuccess = false
          
          while (retryCount <= MAX_RETRIES && !modelSuccess) {
            try {
              const model = genAI.getGenerativeModel({ model: modelName })
              
              // Build prompt with optional user description
              let userDescriptionText = ''
              if (description && description.trim()) {
                userDescriptionText = `\n\nUser's Additional Information:\n"${description.trim()}"\n\nPlease consider this information when analyzing the skin and providing recommendations.`
              }
              
              // Build the JSON example with proper string handling
              const descriptionSuffix = description && description.trim() ? ' and user description' : ''
              const concernsSuffix = description && description.trim() ? ' and mentioned in user description' : ''
              const recommendationsSuffix = description && description.trim() ? ' and user\'s additional information' : ''
              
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
  "strengths": ["specific positive observations from the image${descriptionSuffix}"],
  "concerns": ["specific issues visible in the image${concernsSuffix}"],
  "recommendations": ["personalized advice based on actual analysis${recommendationsSuffix}"]
}

Return ONLY valid JSON, no additional text.`

              // Use the correct format for Gemini Vision API
              // For vision models, we need to pass the image as a Part object
              const imagePart = {
                inlineData: {
                  data: imageBase64,
                  mimeType: mimeType,
                },
              }

              // Create timeout promise
              const timeoutPromise = new Promise((_, reject) => {
                setTimeout(() => reject(new Error('API call timeout')), API_TIMEOUT)
              })

              // Try different content formats with timeout
              let result
              try {
                // Method 1: Array format with timeout
                const apiCall = model.generateContent([prompt, imagePart])
                result = await Promise.race([apiCall, timeoutPromise]) as any
              } catch (formatError: any) {
                // Method 2: Object format with parts and timeout
                try {
                  const apiCall = model.generateContent({
                    contents: [{
                      role: 'user',
                      parts: [
                        { text: prompt },
                        imagePart
                      ]
                    }]
                  })
                  result = await Promise.race([apiCall, timeoutPromise]) as any
                } catch (formatError2: any) {
                  throw new Error(`Both API formats failed: ${formatError.message}, ${formatError2.message}`)
                }
              }
              
              const response = await result.response
              let text: string
              try {
                text = await response.text()
              } catch (textError: any) {
                throw new Error(`Failed to read response text: ${textError.message}`)
              }
              
              // Improved JSON extraction - try multiple methods
              analysisResult = extractJSONFromText(text)
              
              // If JSON extraction failed, try text extraction
              if (!analysisResult || !isCompleteAnalysis(analysisResult)) {
                const extracted = extractMetricsFromText(text)
                if (extracted && isCompleteAnalysis(extracted)) {
                  analysisResult = extracted
                }
              }
              
              // Validate that we have complete analysis
              if (analysisResult && isCompleteAnalysis(analysisResult)) {
                analysisSource = 'gemini'
                geminiSuccess = true
                modelSuccess = true
                console.log(`\n   ✅✅✅ GEMINI ${modelName.toUpperCase()} - ANALYSIS SUCCESSFUL! ✅✅✅`)
                console.log(`   📊 Analysis completed successfully`)
                console.log(`   🎯 Model used: ${modelName}`)
                console.log(`   📈 Metrics extracted: ${Object.keys(analysisResult).length} fields`)
                break
              } else {
                throw new Error('Incomplete analysis data from AI')
              }
            } catch (modelError: any) {
              lastError = modelError
              const errorMessage = modelError.message || String(modelError)
              const isQuotaError = errorMessage.includes('429') || errorMessage.includes('quota') || errorMessage.includes('Quota')
              const isModelNotFound = errorMessage.includes('404') || errorMessage.includes('not found')
              const isTimeoutError = errorMessage.includes('timeout') || errorMessage.includes('Timeout')
              
              if (isQuotaError) {
                console.error(`❌ Gemini model ${modelName} - QUOTA EXCEEDED:`, errorMessage)
                // If quota exceeded, don't try other models - they'll all fail
                throw new Error(`API quota exceeded. Please wait or upgrade your plan. Error: ${errorMessage}`)
              } else if (isTimeoutError) {
                console.warn(`⚠️ Gemini model ${modelName} - TIMEOUT (attempt ${retryCount + 1}/${MAX_RETRIES + 1}):`, errorMessage)
                if (retryCount < MAX_RETRIES) {
                  // Exponential backoff retry
                  const delay = Math.pow(2, retryCount) * 1000 // 1s, 2s, 4s
                  await new Promise(resolve => setTimeout(resolve, delay))
                  retryCount++
                  continue
                } else {
                  console.warn(`⚠️ Gemini model ${modelName} failed after ${MAX_RETRIES + 1} attempts, trying next model...`)
                  break // Break retry loop, try next model
                }
              } else if (isModelNotFound) {
                console.warn(`⚠️ Gemini model ${modelName} not found, trying next model...`)
                break // Break retry loop, try next model
              } else {
                console.warn(`⚠️ Gemini model ${modelName} failed (attempt ${retryCount + 1}/${MAX_RETRIES + 1}):`, errorMessage)
                if (retryCount < MAX_RETRIES) {
                  // Exponential backoff retry for transient errors
                  const delay = Math.pow(2, retryCount) * 1000
                  await new Promise(resolve => setTimeout(resolve, delay))
                  retryCount++
                  continue
                } else {
                  break // Break retry loop, try next model
                }
              }
            }
          }
          
          // If this model succeeded, break out of model loop
          if (modelSuccess) {
            break
          }
        }
        
        // Log if all Gemini models failed
        if (!geminiSuccess && lastError) {
          console.log('\n   ❌❌❌ ALL GEMINI MODELS FAILED ❌❌❌')
          console.log('   Status: Gemini AI is NOT working')
          console.error('   Last error:', lastError.message || lastError)
          console.error('   Error details:', {
            name: lastError.name,
            code: lastError.code,
            status: lastError.status,
            message: lastError.message,
          })
        }
        
      } catch (geminiError: any) {
        const errorMessage = geminiError.message || String(geminiError)
        const isQuotaError = errorMessage.includes('429') || errorMessage.includes('quota') || errorMessage.includes('Quota')
        
        console.log(`\n   ❌❌❌ GEMINI AI ERROR ❌❌❌`)
        console.log(`   Status: Gemini AI is NOT working`)
        console.error('   Error:', errorMessage)
        console.error('   Error details:', {
          name: geminiError.name,
          code: geminiError.code,
          status: geminiError.status,
          message: errorMessage,
        })
        
        if (isQuotaError) {
          console.log('   ⚠️  QUOTA EXCEEDED - API limit reached')
        }
        
        // If quota error, throw it so we can return a specific error message
        if (isQuotaError) {
          throw geminiError
        }
      }
    } else {
      console.log('\n   ⚠️⚠️⚠️  GEMINI AI NOT CONFIGURED ⚠️⚠️⚠️')
      console.log('   Status: GOOGLE_GEMINI_API_KEY not found in environment')
      console.log('   Action: Cannot use Gemini AI for analysis')
    }

    // If Gemini fails, return error (Gemini only - no Replicate fallback)
    if (!analysisResult) {
      const geminiConfigured = !!process.env.GOOGLE_GEMINI_API_KEY
      const lastErrorMsg = (lastError?.message || '').toLowerCase()
      const isQuotaError = lastErrorMsg.includes('429') || lastErrorMsg.includes('quota') || lastErrorMsg.includes('exceeded')
      
      console.error('❌ Analysis failed - Gemini API failed or not configured')
      console.error('   Gemini configured:', geminiConfigured)
      if (lastError) {
        console.error('   Last error:', lastError.message)
      }
      
      let errorDetails = 'Gemini API failed. Cannot generate fake data - analysis must come from Gemini AI.'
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
      } else if (!geminiConfigured) {
        troubleshooting = [
          '❌ Gemini API key not configured in .env.local',
          '💡 To fix: Add GOOGLE_GEMINI_API_KEY to .env.local',
          '💡 Get your API key from: https://aistudio.google.com/apikey',
        ]
      } else {
        troubleshooting = [
          '⚠️ Gemini API calls failed. Check server logs for details.',
          '📝 Check server terminal for detailed error messages',
          '💡 Verify your API key is valid at: https://aistudio.google.com/apikey',
          '💡 Try generating a new API key if the current one is invalid',
        ]
      }
      
      troubleshooting.push('⚠️ This app requires real AI analysis from Gemini - no fake data will be generated.')
      
      return NextResponse.json({
        success: false,
        error: isQuotaError ? 'API Quota Exceeded' : 'Failed to analyze image',
        details: errorDetails,
        troubleshooting,
        apiStatus: {
          gemini: geminiConfigured ? (isQuotaError ? 'quota_exceeded' : 'configured_but_failed') : 'not_configured',
        },
        lastError: lastError?.message || null,
      }, { status: isQuotaError ? 429 : 500 })
    }

    // Validate that we have required metrics from AI (don't fake it)
    const requiredMetrics = ['symmetry', 'clarity', 'glow', 'hydration', 'texture', 'tone']
    const missingMetrics = requiredMetrics.filter(key => 
      analysisResult[key] === undefined || analysisResult[key] === null
    )

    if (missingMetrics.length > 0) {
      return NextResponse.json({
        success: false,
        error: 'AI analysis incomplete',
        details: `Missing required metrics: ${missingMetrics.join(', ')}`,
        message: 'AI did not provide complete analysis. Cannot generate fake data - please try again.',
      }, { status: 500 })
    }

    // Validate and normalize scores - use full 0-100 range (REAL DATA)
    const metrics: any = {}
    const metricValues: number[] = []
    
    for (const key of requiredMetrics) {
      const validated = validateScore(analysisResult[key], 0, 100)
      if (validated === null || isNaN(validated)) {
        return NextResponse.json({
          success: false,
          error: 'Invalid AI response',
          details: `Metric '${key}' is invalid or missing`,
          message: 'AI returned invalid data. Cannot proceed without real analysis.',
        }, { status: 500 })
      }
      metrics[key] = validated
      metricValues.push(validated)
    }

    const healthScore = Math.max(0, Math.min(100, Math.round(
      metricValues.reduce((sum, val) => sum + val, 0) / metricValues.length
    )))

    // Require AI to provide skinType - don't guess it
    if (!analysisResult.skinType || typeof analysisResult.skinType !== 'string') {
      return NextResponse.json({
        success: false,
        error: 'AI analysis incomplete',
        details: 'Skin type not provided by AI',
        message: 'AI did not identify skin type. Cannot generate fake data - please try again.',
      }, { status: 500 })
    }

    const skinType = analysisResult.skinType.toLowerCase()

    // Require AI to provide strengths, concerns, recommendations - don't generate fake ones
    if (!Array.isArray(analysisResult.strengths) || analysisResult.strengths.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'AI analysis incomplete',
        details: 'Strengths not provided by AI',
        message: 'AI did not provide strengths analysis. Cannot generate fake data - please try again.',
      }, { status: 500 })
    }

    if (!Array.isArray(analysisResult.concerns)) {
      return NextResponse.json({
        success: false,
        error: 'AI analysis incomplete',
        details: 'Concerns not provided by AI',
        message: 'AI did not provide concerns analysis. Cannot generate fake data - please try again.',
      }, { status: 500 })
    }

    if (!Array.isArray(analysisResult.recommendations) || analysisResult.recommendations.length === 0) {
      return NextResponse.json({
        success: false,
        error: 'AI analysis incomplete',
        details: 'Recommendations not provided by AI',
        message: 'AI did not provide recommendations. Cannot generate fake data - please try again.',
      }, { status: 500 })
    }

    const strengths = analysisResult.strengths
    const concerns = analysisResult.concerns
    const recommendations = analysisResult.recommendations

    console.log('\n' + '='.repeat(60))
    console.log('✅ ANALYSIS COMPLETE - SENDING RESPONSE TO CLIENT')
    console.log(`   Source: ${analysisSource.toUpperCase()}`)
    console.log(`   Health Score: ${healthScore}`)
    console.log(`   Skin Type: ${skinType}`)
    console.log('='.repeat(60) + '\n')

    return NextResponse.json({
      success: true,
      analysis: {
        healthScore, // Changed from beautyScore to healthScore for better user experience
        beautyScore: healthScore, // Keep for backward compatibility
        skinType,
        metrics,
        strengths,
        concerns,
        recommendations,
        description: description || '', // Include user's text description
      },
      source: analysisSource || 'unknown',
    })
  } catch (error: any) {
    console.error('\n' + '='.repeat(60))
    console.error('❌ ANALYSIS ERROR')
    console.error('='.repeat(60))
    console.error('Error:', error.message)
    console.error('='.repeat(60) + '\n')
    return NextResponse.json(
      { error: 'Failed to analyze image', details: error.message },
      { status: 500 }
    )
  }
}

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

/**
 * Improved JSON extraction from text
 * Tries multiple methods to extract valid JSON
 */
function extractJSONFromText(text: string): any {
  // Method 1: Try to find JSON object with balanced braces
  const jsonPatterns = [
    /\{[\s\S]*\}/,  // Simple match
    /\{[\s\S]*?\}(?=\s|$)/,  // Non-greedy match
    /```json\s*(\{[\s\S]*?\})\s*```/i,  // Markdown code block
    /```\s*(\{[\s\S]*?\})\s*```/i,  // Code block without json tag
  ]
  
  for (const pattern of jsonPatterns) {
    const match = text.match(pattern)
    if (match) {
      const jsonStr = match[1] || match[0]
      try {
        const parsed = JSON.parse(jsonStr)
        if (parsed && typeof parsed === 'object') {
          return parsed
        }
      } catch (e) {
        // Try next pattern
        continue
      }
    }
  }
  
  // Method 2: Try to find JSON between specific markers
  const startMarkers = ['{', '```json', '```']
  const endMarkers = ['}', '```']
  
  for (const startMarker of startMarkers) {
    const startIndex = text.indexOf(startMarker)
    if (startIndex !== -1) {
      for (const endMarker of endMarkers) {
        const endIndex = text.lastIndexOf(endMarker, text.length)
        if (endIndex > startIndex) {
          const jsonStr = text.substring(startIndex, endIndex + endMarker.length)
          try {
            const cleaned = jsonStr.replace(/```json/gi, '').replace(/```/g, '').trim()
            const parsed = JSON.parse(cleaned)
            if (parsed && typeof parsed === 'object') {
              return parsed
            }
          } catch (e) {
            continue
          }
        }
      }
    }
  }
  
  return null
}

/**
 * Extract metrics from text using regex patterns
 * This is a fallback when JSON parsing fails
 */
function extractMetricsFromText(text: string): any {
  // Try to extract numbers and keywords from text response
  const result: any = {}
  
  // Extract scores (look for patterns like "symmetry: 85" or "symmetry score: 85")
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
      const value = parseInt(match[1])
      if (!isNaN(value) && value >= 0 && value <= 100) {
        result[key] = value
      }
    }
  }

  // Extract skin type
  const skinTypeMatch = text.match(/(oily|dry|combination|normal|sensitive)/i)
  if (skinTypeMatch) {
    result.skinType = skinTypeMatch[1].toLowerCase()
  }

  // Extract strengths, concerns, recommendations (basic extraction)
  const strengthsMatch = text.match(/strengths?[:\s]*\[([\s\S]*?)\]/i)
  if (strengthsMatch) {
    try {
      const strengthsStr = '[' + strengthsMatch[1] + ']'
      result.strengths = JSON.parse(strengthsStr)
    } catch (e) {
      // Fallback: extract as array of strings
      const items = strengthsMatch[1].split(',').map(s => s.trim().replace(/["']/g, ''))
      result.strengths = items.filter(s => s.length > 0)
    }
  }

  const concernsMatch = text.match(/concerns?[:\s]*\[([\s\S]*?)\]/i)
  if (concernsMatch) {
    try {
      const concernsStr = '[' + concernsMatch[1] + ']'
      result.concerns = JSON.parse(concernsStr)
    } catch (e) {
      const items = concernsMatch[1].split(',').map(s => s.trim().replace(/["']/g, ''))
      result.concerns = items.filter(s => s.length > 0)
    }
  }

  const recommendationsMatch = text.match(/recommendations?[:\s]*\[([\s\S]*?)\]/i)
  if (recommendationsMatch) {
    try {
      const recStr = '[' + recommendationsMatch[1] + ']'
      result.recommendations = JSON.parse(recStr)
    } catch (e) {
      const items = recommendationsMatch[1].split(',').map(s => s.trim().replace(/["']/g, ''))
      result.recommendations = items.filter(s => s.length > 0)
    }
  }

  return result
}

/**
 * Validate that analysis result has all required fields
 */
function isCompleteAnalysis(result: any): boolean {
  if (!result || typeof result !== 'object') {
    return false
  }
  
  // Check required metrics
  const requiredMetrics = ['symmetry', 'clarity', 'glow', 'hydration', 'texture', 'tone']
  for (const metric of requiredMetrics) {
    if (result[metric] === undefined || result[metric] === null) {
      return false
    }
    const value = typeof result[metric] === 'string' ? parseFloat(result[metric]) : result[metric]
    if (isNaN(value) || value < 0 || value > 100) {
      return false
    }
  }
  
  // Check skin type
  if (!result.skinType || typeof result.skinType !== 'string') {
    return false
  }
  
  // Check strengths
  if (!Array.isArray(result.strengths) || result.strengths.length === 0) {
    return false
  }
  
  // Check concerns (can be empty array)
  if (!Array.isArray(result.concerns)) {
    return false
  }
  
  // Check recommendations
  if (!Array.isArray(result.recommendations) || result.recommendations.length === 0) {
    return false
  }
  
  return true
}

// DEPRECATED: These functions generate fake data - NOT USED ANYMORE
// We now require real AI analysis instead of falling back to fake data
// Keeping for reference only - do not use in production
/*
function determineSkinType(metrics: any): string {
  if (metrics.hydration < 70 && metrics.texture > 80) {
    return 'Dry'
  } else if (metrics.hydration > 85 && metrics.texture < 75) {
    return 'Oily'
  } else if (metrics.hydration > 80 && metrics.texture > 80) {
    return 'Normal'
  } else {
    return 'Combination'
  }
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

