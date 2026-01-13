import { Router, Request, Response } from 'express'
import connectDB from '../utils/mongodb'
import { User, Analysis } from '../utils/models'
import { findNearestStoreFromRequest } from '../utils/storeFinder'
import { generateProductRecommendations, Product } from '../utils/productRecommendations'
// @ts-ignore - node-fetch v2 doesn't have proper ES module types
import fetch from 'node-fetch'

/**
 * Enrich product with real image from Sephora API if available
 */
async function enrichProductImage(product: Product): Promise<Product> {
  // Only enrich Sephora products
  if (!product.retailer.toLowerCase().includes('sephora') || !product.affiliateUrl) {
    return product
  }
  
  // Extract Sephora product ID
  const sephoraProductIdMatch = product.affiliateUrl.match(/P\d+/)
  if (!sephoraProductIdMatch || !process.env.RAPIDAPI_KEY) {
    return product
  }
  
  const sephoraProductId = sephoraProductIdMatch[0]
  
  try {
    // Fetch real product image from Sephora API
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 2000) // 2 second timeout
    
    const response = await fetch(
      `https://sephora.p.rapidapi.com/us/products/v2/detail?productId=${sephoraProductId}`,
      {
        headers: {
          'x-rapidapi-host': 'sephora.p.rapidapi.com',
          'x-rapidapi-key': process.env.RAPIDAPI_KEY,
        },
        signal: controller.signal
      }
    )
    
    clearTimeout(timeout)
    
    if (response.ok) {
      const data = await response.json()
      const sephoraProduct = data.product || data.data || data
      
      // Try multiple image field names
      const realImageUrl = sephoraProduct.imageUrl || 
                         sephoraProduct.heroImage || 
                         sephoraProduct.primaryImage || 
                         sephoraProduct.images?.[0]?.url ||
                         sephoraProduct.currentSku?.imageUrl
      
      if (realImageUrl && typeof realImageUrl === 'string' && realImageUrl.startsWith('http')) {
        return {
          ...product,
          imageUrl: realImageUrl
        }
      }
    }
  } catch (error: any) {
    // Silently fall through - use existing image
    if (error.name !== 'AbortError') {
      console.warn(`Could not enrich image for ${product.name}:`, error.message)
    }
  }
  
  return product
}

/**
 * Validate and fix product image URLs with fallbacks
 * Ensures all products have valid, working image URLs
 */
async function validateAndFixImageUrl(product: Product): Promise<Product> {
  // If image URL is already valid, return as-is
  if (product.imageUrl && product.imageUrl.startsWith('http')) {
    // Validate URL format
    try {
      new URL(product.imageUrl)
      return product
    } catch {
      // Invalid URL format, use fallback
    }
  }
  
  // Generate fallback image based on category
  // Using direct Unsplash image URLs (source.unsplash.com is deprecated)
  const categoryImages: Record<string, string> = {
    'Serum': 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&h=400&fit=crop&q=80',
    'Moisturizer': 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=400&h=400&fit=crop&q=80',
    'Cleanser': 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=400&fit=crop&q=80',
    'Sunscreen': 'https://images.unsplash.com/photo-1522338245782-1cacc481b8c9?w=400&h=400&fit=crop&q=80',
    'Treatment': 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=400&fit=crop&q=80',
    'Oil': 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=400&fit=crop&q=80',
    'Exfoliant': 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=400&fit=crop&q=80',
  }
  
  const fallbackImage = categoryImages[product.category] || categoryImages['Serum']
  
  return {
    ...product,
    imageUrl: fallbackImage
  }
}

const router = Router()

/**
 * GET /api/products/recommended
 * Get recommended skincare products based on user's IP address and optionally their skin analysis
 * 
 * Query params:
 * - userEmail (optional): If provided, will personalize recommendations based on user's skin analysis
 */
router.get('/recommended', async (req: Request, res: Response) => {
  // Set a timeout for the entire request (30 seconds max)
  const requestTimeout = setTimeout(() => {
    if (!res.headersSent) {
      console.error('❌ Product recommendation request timed out after 30 seconds')
      res.status(200).json({
        success: false,
        products: [],
        personalized: false,
        message: 'Product generation timed out. This may be due to AI service delays. Please try again.',
        diagnostic: {
          timeout: true,
          suggestion: 'The request took too long. This could be due to Gemini AI quota limits or slow response times.'
        }
      })
    }
  }, 30000) // 30 second timeout

  try {
    console.log(`\n🛍️  Product Recommendations Request`)
    console.log(`   User Email: ${req.query.userEmail || req.headers['x-user-email'] || 'Not provided'}`)
    console.log(`   Request IP: ${req.ip || req.headers['x-forwarded-for'] || 'Unknown'}`)
    
    // Connect to database with error handling
    try {
      await connectDB()
      console.log('✅ Database connected')
    } catch (dbError: any) {
      clearTimeout(requestTimeout)
      console.error('❌ Database connection failed:', dbError.message)
      return res.status(503).json({
        success: false,
        error: 'Database connection failed',
        message: 'Unable to connect to database. Please try again later.',
        details: process.env.NODE_ENV === 'development' ? dbError.message : undefined
      })
    }

    const userEmail = req.query.userEmail as string || req.headers['x-user-email'] as string

    let products: Product[] = []
    let storeInfo = null
    let storeRetailer: string | null = null

    // Find nearest store based on user's IP address
    try {
      storeInfo = await findNearestStoreFromRequest(req)
      
      // Get retailer from store data (no hardcoded extraction)
      // The store object should have retailer field, but we'll get it from the store finder response
      // For now, we'll need to update storeFinder to return retailer in the response
      if (storeInfo?.nearestStore) {
        // Try to get retailer from store data if available
        storeRetailer = (storeInfo.nearestStore as any).retailer || null
      }
    } catch (storeError) {
      console.warn('Failed to find nearest store:', storeError)
      // Continue without store info
    }

    // If user email is provided, try to personalize recommendations
    if (userEmail) {
      try {
        const user = await User.findOne({ email: userEmail })
        
        if (user) {
          // Get user's most recent skin analysis
          const recentAnalysis = await Analysis.findOne({ userId: user._id })
            .sort({ createdAt: -1 })
            .lean()

          if (recentAnalysis) {
            // Parse analysis data
            const safeParse = (value: any, defaultValue: any = {}) => {
              if (!value) return defaultValue
              if (typeof value === 'object') return value
              try {
                return JSON.parse(value)
              } catch (e) {
                return defaultValue
              }
            }

            // Type assertion for lean() query result
            const analysis = recentAnalysis as any
            const metrics = safeParse(analysis.metrics, {})
            const concerns = safeParse(analysis.concerns, [])
            const skinType = analysis.skinType || 'normal'
            const strengths = safeParse(analysis.strengths, [])
            const aiRecommendations = safeParse(analysis.recommendations, [])

            // Get user's country and country code from store info for Amazon domain selection
            const userCountry = storeInfo?.userLocation?.country || ''
            const userCountryCode = storeInfo?.userLocation?.countryCode || ''
            // Pass both country name and code as an object
            const userLocation = userCountry ? { country: userCountry, countryCode: userCountryCode } : undefined

            // Generate REAL personalized product recommendations using Gemini AI
            // Pass userLocation object if available, otherwise pass userCountry string
            products = await generateProductRecommendations(
              skinType, 
              concerns, 
              metrics, 
              userLocation as any || (userCountry || undefined),
              strengths,
              aiRecommendations
            )
          } else {
            // User exists but no analysis - provide general recommendations
            const userCountry = storeInfo?.userLocation?.country || ''
            const userCountryCode = storeInfo?.userLocation?.countryCode || ''
            const userLocation = userCountry ? { country: userCountry, countryCode: userCountryCode } : undefined
            products = await generateProductRecommendations('normal', [], {
              hydration: 75,
              texture: 75,
              tone: 75,
              clarity: 75
            }, userLocation || (userCountry || undefined))
          }
        } else {
          // User not found - provide general recommendations
          const userCountry = storeInfo?.userLocation?.country || ''
          const userCountryCode = storeInfo?.userLocation?.countryCode || ''
          const userLocation = userCountry ? { country: userCountry, countryCode: userCountryCode } : undefined
          products = await generateProductRecommendations('normal', [], {
            hydration: 75,
            texture: 75,
            tone: 75,
            clarity: 75
          }, userLocation || (userCountry || undefined))
        }
      } catch (userError) {
        console.warn('Failed to get user-specific recommendations:', userError)
        // Fallback to general recommendations
        const userCountry = storeInfo?.userLocation?.country || ''
        const userCountryCode = storeInfo?.userLocation?.countryCode || ''
        const userLocation = userCountry ? { country: userCountry, countryCode: userCountryCode } : undefined
        products = await generateProductRecommendations('normal', [], {
          hydration: 75,
          texture: 75,
          tone: 75,
          clarity: 75
        }, userLocation || (userCountry || undefined))
      }
    } else {
      // No user email - provide general skincare recommendations
      const userCountry = storeInfo?.userLocation?.country || ''
      const userCountryCode = storeInfo?.userLocation?.countryCode || ''
      const userLocation = userCountry ? { country: userCountry, countryCode: userCountryCode } : undefined
      products = await generateProductRecommendations('normal', [], {
        hydration: 75,
        texture: 75,
        tone: 75,
        clarity: 75
      }, userLocation || (userCountry || undefined))
    }

    // CRITICAL: Products are already filtered by location in generateProductRecommendations
    // The products returned already have the correct retailer (Sephora for US, Daraz.pk for Pakistan, etc.)
    // So we just need to verify they match the store retailer, but don't filter them out if they don't
    // because the store retailer is determined by location, and products are also determined by location
    if (storeRetailer && products.length > 0) {
      console.log(`\n🏪 Verifying products for store: ${storeRetailer}`)
      console.log(`   Store location: ${storeInfo?.nearestStore?.city}, ${storeInfo?.nearestStore?.country}`)
      console.log(`   Product retailers: ${Array.from(new Set(products.map(p => p.retailer))).join(', ')}`)
      
      // Products are already location-matched, so they should match the store
      // But if they don't match exactly, that's okay - the store is location-based
      const matchingProducts = products.filter((product: Product) => {
        const productRetailer = product.retailer?.toLowerCase() || ''
        const storeRetailerLower = storeRetailer?.toLowerCase() || ''
        
        // Flexible matching: product retailer should match store retailer
        const retailerMatch = 
          productRetailer === storeRetailerLower ||
          productRetailer.includes(storeRetailerLower) ||
          storeRetailerLower.includes(productRetailer) ||
          // Handle variations like "daraz.pk" vs "daraz"
          (productRetailer.replace('.pk', '').replace('.com', '') === storeRetailerLower.replace('.pk', '').replace('.com', ''))
        
        return retailerMatch
      })
      
      if (matchingProducts.length > 0) {
        console.log(`   ✅ Found ${matchingProducts.length} products matching store retailer`)
        products = matchingProducts
      } else {
        // Products don't match store retailer, but that's okay - products are location-based
        // The store retailer might be different from product retailer (e.g., store is Sephora but products are Amazon)
        // In this case, we keep the products because they're already location-matched
        console.log(`   ⚠️  Products don't match store retailer, but keeping them (location-based matching)`)
        console.log(`   Store: ${storeRetailer}, Products: ${Array.from(new Set(products.map(p => p.retailer))).join(', ')}`)
      }
    }
    
    // Limit to top 5 products
    if (products.length > 5) {
      products = products.slice(0, 5)
    }

    // Enrich products with real images from Sephora API (limit to first 5 to avoid rate limits)
    const productsToEnrich = products.slice(0, 5)
    const enrichedProducts = await Promise.all(
      productsToEnrich.map(async (p) => {
        const enriched = await enrichProductImage(p)
        return await validateAndFixImageUrl(enriched)
      })
    )
    
    // Validate and fix images for remaining products
    const remainingProducts = await Promise.all(
      products.slice(5).map(p => validateAndFixImageUrl(p))
    )
    
    // Combine enriched products with remaining products
    let allProducts = [
      ...enrichedProducts,
      ...remainingProducts
    ]

    // CRITICAL FIX: Ensure we always have products (use curated database as final fallback)
    if (!allProducts || allProducts.length === 0) {
      console.warn('⚠️ No products from generateProductRecommendations, using curated database fallback')
      
      // Generate basic recommendations as fallback
      const userCountry = storeInfo?.userLocation?.country || ''
      const userCountryCode = storeInfo?.userLocation?.countryCode || ''
      const userLocation = userCountry ? { country: userCountry, countryCode: userCountryCode } : undefined
      
      const fallbackProducts = await generateProductRecommendations('normal', [], {
        hydration: 75,
        texture: 75,
        tone: 75,
        clarity: 75
      }, userLocation as any || (userCountry || undefined))
      
      if (fallbackProducts && fallbackProducts.length > 0) {
        allProducts = await Promise.all(
          fallbackProducts.slice(0, 5).map(p => validateAndFixImageUrl(p))
        )
        console.log(`✅ Using ${allProducts.length} fallback products from curated database`)
      }
    }

    // Only return success: true if we actually have products
    const hasProducts = allProducts && allProducts.length > 0
    
    // Clear timeout since we're responding successfully
    clearTimeout(requestTimeout)
    
    res.json({
      success: hasProducts,
      products: allProducts.map(p => ({
        id: p.id,
        name: p.name,
        brand: p.brand,
        price: p.price,
        priceUSD: (p as any).priceUSD,
        currency: (p as any).currency,
        formattedPrice: (p as any).formattedPrice,
        imageUrl: p.imageUrl,
        retailer: p.retailer,
        affiliateUrl: p.affiliateUrl,
        reason: p.reason,
        description: (p as any).description,
        ingredients: (p as any).ingredients,
        size: (p as any).size,
        category: p.category
      })),
      nearestStore: storeInfo ? {
        userLocation: storeInfo.userLocation,
        store: {
          name: 'Amazon',
          address: 'Online Store',
          city: 'Worldwide',
          country: storeInfo.userLocation?.country || 'International',
          countryCode: storeInfo.userLocation?.countryCode || '',
          latitude: storeInfo.nearestStore.latitude,
          longitude: storeInfo.nearestStore.longitude,
          imageUrl: 'https://images.unsplash.com/photo-1607082349566-187342175e2f?w=800&h=600&fit=crop&q=80',
          distanceKm: 0,
          distanceMiles: 0,
          retailer: 'Amazon',
          emoji: '📦',
          isOnline: true,
          websiteUrl: (() => {
            const code = (storeInfo.userLocation?.countryCode || '').toLowerCase()
            const amazonUrls: Record<string, string> = {
              'uk': 'https://www.amazon.co.uk', 'gb': 'https://www.amazon.co.uk',
              'ca': 'https://www.amazon.ca', 'au': 'https://www.amazon.com.au',
              'de': 'https://www.amazon.de', 'fr': 'https://www.amazon.fr',
              'it': 'https://www.amazon.it', 'es': 'https://www.amazon.es',
              'in': 'https://www.amazon.in', 'jp': 'https://www.amazon.co.jp',
              'mx': 'https://www.amazon.com.mx', 'br': 'https://www.amazon.com.br',
              'ae': 'https://www.amazon.ae'
            }
            return amazonUrls[code] || 'https://www.amazon.com'
          })()
        }
      } : null,
      storeRetailer: storeRetailer,
      personalized: !!userEmail && hasProducts,
      message: hasProducts
        ? (userEmail 
          ? 'Personalized product recommendations available on Amazon (International)'
          : 'Product recommendations available on Amazon (International)')
        : 'No product recommendations available at this time. Please try again later.',
      // Add diagnostic info when no products
      ...(hasProducts ? {} : {
        diagnostic: {
          webScraping: 'Failed or not configured',
          sephoraAPI: 'Not configured or unavailable',
          geminiAI: 'Quota exceeded or not configured',
          suggestion: 'Check backend logs for specific error messages. Run: http://localhost:3001/api/diagnose-products'
        }
      })
    })
  } catch (error: any) {
    // Clear timeout on error
    clearTimeout(requestTimeout)
    
    console.error('❌ Error getting recommended products:', error)
    console.error('❌ Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack?.split('\n').slice(0, 5).join('\n')
    })
    
    // Provide more specific error messages
    let errorMessage = 'Failed to get recommended products'
    let statusCode = 200 // Return 200 with success: false instead of 500
    
    if (error.message?.includes('MongoDB') || error.message?.includes('database')) {
      errorMessage = 'Database connection error'
      statusCode = 503
    } else if (error.message?.includes('Gemini') || error.message?.includes('quota')) {
      errorMessage = 'AI service temporarily unavailable'
      statusCode = 503
    } else if (error.message?.includes('timeout')) {
      errorMessage = 'Request timeout - service is slow'
      statusCode = 504
    }
    
    res.status(statusCode).json({
      success: false,
      error: errorMessage,
      message: error.message || 'Unknown error occurred',
      details: process.env.NODE_ENV === 'development' ? error.message : undefined
    })
  }
})

/**
 * GET /api/products/recommended/:skinType
 * Get recommended products for a specific skin type
 * 
 * Params:
 * - skinType: oily, dry, combination, normal, sensitive
 */
router.get('/recommended/:skinType', async (req: Request, res: Response) => {
  try {
    const skinType = req.params.skinType.toLowerCase()
    const validSkinTypes = ['oily', 'dry', 'combination', 'normal', 'sensitive']
    
    if (!validSkinTypes.includes(skinType)) {
      return res.status(400).json({
        success: false,
        error: 'Invalid skin type',
        details: `Skin type must be one of: ${validSkinTypes.join(', ')}`
      })
    }

    // Find nearest store
    let storeInfo = null
    try {
      storeInfo = await findNearestStoreFromRequest(req)
    } catch (storeError) {
      console.warn('Failed to find nearest store:', storeError)
    }

    // Generate recommendations for the specified skin type using Gemini AI
    const products = await generateProductRecommendations(skinType, [], {
      hydration: 75,
      texture: 75,
      tone: 75,
      clarity: 75
    })

    // Enrich products with real images from Sephora API (limit to first 5 to avoid rate limits)
    const productsToEnrich = products.slice(0, 5)
    const enrichedProducts = await Promise.all(
      productsToEnrich.map(p => enrichProductImage(p))
    )
    
    // Combine enriched products with remaining products
    const allProducts = [
      ...enrichedProducts,
      ...products.slice(5)
    ]

    res.json({
      success: true,
      products: allProducts.map(p => ({
        id: p.id,
        name: p.name,
        brand: p.brand,
        price: p.price,
        imageUrl: p.imageUrl,
        retailer: p.retailer,
        affiliateUrl: p.affiliateUrl,
        reason: p.reason,
        category: p.category
      })),
      nearestStore: storeInfo ? {
        userLocation: storeInfo.userLocation,
        store: storeInfo.nearestStore
      } : null,
      skinType: skinType,
      message: `Product recommendations for ${skinType} skin type`
    })
  } catch (error: any) {
    console.error('Error getting products by skin type:', error)
    res.status(500).json({
      success: false,
      error: 'Failed to get recommended products',
      details: error.message || 'Unknown error occurred'
    })
  }
})

export default router

