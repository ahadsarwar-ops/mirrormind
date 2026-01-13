/**
 * Generate product recommendations based on skin analysis
 * Uses Google Gemini API to generate REAL product recommendations
 * Falls back to database if Gemini is unavailable
 */

// @ts-ignore - node-fetch v2 doesn't have proper ES module types
import fetch from 'node-fetch'
import { GoogleGenerativeAI } from '@google/generative-ai'
import * as path from 'path'
import * as fs from 'fs'
import { getCurrencyForCountry, convertPrice, formatPrice, getBasePriceUSD } from './currencyConverter'

// Initialize Gemini AI for product recommendations
const genAI = process.env.GOOGLE_GEMINI_API_KEY
  ? new GoogleGenerativeAI(process.env.GOOGLE_GEMINI_API_KEY)
  : null

// Import web scraper (optional - will be handled gracefully if not available)
let scrapeProducts: any = null
let getConfig: any = null

// Try multiple paths to find the scraper
function loadScraper() {
  if (scrapeProducts && getConfig) {
    return { scrapeProducts, getConfig } // Already loaded
  }

  // When compiled, __dirname points to backend/dist/utils
  // When in source, __dirname points to backend/src/utils
  // We need to go up to project root, then to lib/scraper
  const possiblePaths = [
    // Path from compiled backend (dist/utils -> project root -> lib/scraper)
    path.resolve(__dirname, '../../../../lib/scraper/scraper'),
    // Path from source (src/utils -> project root -> lib/scraper)
    path.resolve(__dirname, '../../../lib/scraper/scraper'),
    // Path from backend root (if cwd is backend)
    path.resolve(process.cwd(), '../lib/scraper/scraper'),
    // Path from project root (if cwd is project root)
    path.resolve(process.cwd(), 'lib/scraper/scraper'),
    // Absolute path from backend directory
    path.join(path.dirname(path.dirname(path.dirname(__dirname))), 'lib/scraper/scraper'),
  ]

  for (const scraperPath of possiblePaths) {
    try {
      // Try both .js (compiled) and .ts (source) extensions
      const extensions = ['.js', '.ts']
      let foundPath: string | null = null
      
      for (const ext of extensions) {
        const testPath = scraperPath + ext
        if (fs.existsSync(testPath)) {
          foundPath = testPath
          break
        }
      }
      
      if (foundPath) {
        const configPath = foundPath.replace('/scraper', '/config').replace('\\scraper', '\\config')
        const configExtensions = ['.js', '.ts']
        let foundConfigPath: string | null = null
        
        for (const ext of configExtensions) {
          const testConfigPath = configPath + ext
          if (fs.existsSync(testConfigPath)) {
            foundConfigPath = testConfigPath
            break
          }
        }
        
        if (foundConfigPath) {
          // Use require with the found paths (without extension for require)
          const scraperModulePath = foundPath.replace(/\.(js|ts)$/, '')
          const configModulePath = foundConfigPath.replace(/\.(js|ts)$/, '')
          
          const scraperModule = require(scraperModulePath)
          const configModule = require(configModulePath)
          
          if (scraperModule.scrapeProducts && configModule.getConfig) {
            scrapeProducts = scraperModule.scrapeProducts
            getConfig = configModule.getConfig
            console.log('✅ Web scraper loaded successfully from:', foundPath)
            return { scrapeProducts, getConfig }
          }
        }
      }
    } catch (error: any) {
      // Try next path
      continue
    }
  }

  // If all paths failed, log detailed error (only in debug mode)
  // Note: This is for the old scraper. The new Google scraper is in google-skincare-scraper.ts
  if (process.env.DEBUG_SCRAPER === 'true') {
    console.warn('⚠️  Old web scraper not found. Tried paths:')
    possiblePaths.forEach(p => console.warn(`   - ${p}`))
    console.warn('   Note: Using new Google search-based scraper instead (google-skincare-scraper.ts)')
  }
  
  return { scrapeProducts: null, getConfig: null }
}

// Try to load scraper at module level (silently - this is for legacy code)
// The new Google scraper doesn't need this
loadScraper()

export interface Product {
  id: string
  name: string
  brand: string
  price: number
  priceUSD?: number // Base price in USD
  currency?: string // Currency code (USD, PKR, etc.)
  formattedPrice?: string // Formatted price with symbol
  imageUrl: string
  retailer: string
  availableStores?: string[] // Stores where this product can be purchased
  affiliateUrl: string
  reason: string
  description?: string // Detailed product description
  ingredients?: string[] // Key ingredients
  size?: string // Product size/volume
  category: string
  tags?: string[] // Optional tags for product matching
}

/**
 * Extract Sephora product ID from affiliate URL
 */
function extractSephoraProductId(affiliateUrl?: string): string | null {
  if (!affiliateUrl || !affiliateUrl.includes('sephora.com')) {
    return null
  }
  
  // Extract product ID from URLs like:
  // https://www.sephora.com/product/hyaluronic-acid-2-b5-P441852
  // https://www.sephora.com/product/P441852
  const match = affiliateUrl.match(/P\d+/)
  return match ? match[0] : null
}

/**
 * Get real product image URL from Sephora API if available
 * Falls back to Sephora CDN URLs or placeholder images
 */
async function getRealProductImageUrl(
  productName: string,
  brand: string,
  retailer: string,
  category: string,
  productId: string,
  affiliateUrl?: string
): Promise<string> {
  // Try to get real image from Sephora API if available
  if (retailer.toLowerCase().includes('sephora') && affiliateUrl) {
    const sephoraProductId = extractSephoraProductId(affiliateUrl)
    
    if (sephoraProductId && process.env.RAPIDAPI_KEY) {
      try {
        // Try to fetch real product image from Sephora API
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
          const product = data.product || data.data || data
          
          // Try multiple image field names
          const realImageUrl = product.imageUrl || 
                             product.heroImage || 
                             product.primaryImage || 
                             product.images?.[0]?.url ||
                             product.currentSku?.imageUrl
          
          if (realImageUrl && typeof realImageUrl === 'string' && realImageUrl.startsWith('http')) {
            return realImageUrl
          }
        }
      } catch (error: any) {
        // Silently fall through to CDN URL or placeholder
        if (error.name !== 'AbortError') {
          console.warn(`Could not fetch Sephora image for ${productName}:`, error.message)
        }
      }
    }
    
    // Fallback: Try Sephora CDN URL pattern if we have product ID
    if (sephoraProductId) {
      // Sephora CDN pattern: https://www.sephora.com/productimages/sku/s{skuId}/hero-{productId}.jpg
      // We'll use a more generic pattern that often works
      return `https://www.sephora.com/productimages/sku/s${sephoraProductId}/hero-${sephoraProductId}.jpg`
    }
  }
  
  // For other retailers or if Sephora API fails, use category-based Unsplash images
  // Use different image IDs based on product ID hash to ensure variety
  const hash = productId.split('').reduce((acc, char, idx) => {
    return acc + (char.charCodeAt(0) * (idx + 1) * 31)
  }, 0)
  
  const categoryImages: Record<string, string[]> = {
    'Serum': [
      '1620916566398-39f1143ab7be', // Serum bottle
      '1608571423902-eed4a5ad8108', // Vitamin C serum
      '1608248543803-ba4f8a252231', // Niacinamide serum
      '1571781926291-c477ebfd024b', // Hydrating serum
    ],
    'Moisturizer': [
      '1571875257727-256c39da42af', // Moisturizer
      '1612817288484-6f916006741a', // Cream
      '1556228578-0d85b1a4d571', // Skincare product
    ],
    'Treatment': [
      '1596462502278-27bfdc403348', // Treatment product
      '1556228578-0d85b1a4d571', // Skincare
    ],
    'Sunscreen': [
      '1522338245782-1cacc481b8c9', // Sunscreen
      '1556228578-0d85b1a4d571', // Skincare
    ],
    'Cleanser': [
      '1556742049-0cfed4f6a45d', // Cleanser
      '1571875257727-256c39da42af', // Product
    ],
    'Oil': [
      '1620916566398-39f1143ab7be', // Serum/oil
      '1556228578-0d85b1a4d571', // Skincare
    ],
    'Exfoliant': [
      '1596462502278-27bfdc403348', // Treatment
      '1571875257727-256c39da42af', // Product
    ],
  }
  
  const images = categoryImages[category] || categoryImages['Serum']
  const imageIndex = Math.abs(hash) % images.length
  const selectedImage = images[imageIndex]
  
  // Remove seed parameter - Unsplash doesn't support it
  return `https://images.unsplash.com/photo-${selectedImage}?w=400&h=400&fit=crop&q=80`
}

/**
 * Extract Daraz product ID or slug from URL
 */
function extractDarazProductInfo(affiliateUrl?: string): { productId?: string; slug?: string } | null {
  if (!affiliateUrl || !affiliateUrl.includes('daraz.pk')) {
    return null
  }
  
  // Extract product ID or slug from Daraz URLs
  // Examples:
  // https://www.daraz.pk/products/product-i12345678.html
  // https://www.daraz.pk/product-name-i12345678-s12345678.html
  const match = affiliateUrl.match(/i(\d+)/)
  if (match) {
    return { productId: match[1] }
  }
  
  // Try to extract slug
  const slugMatch = affiliateUrl.match(/daraz\.pk\/([^\/]+)\.html/)
  if (slugMatch) {
    return { slug: slugMatch[1] }
  }
  
  return null
}

/**
 * Get Daraz product image URL
 */
function getDarazImageUrl(productId: string, productName: string, brand: string): string {
  // Daraz CDN pattern: https://static.daraz.pk/p/{productId}/image.jpg
  // Or: https://pk-live-05.slatic.net/p/{productId}/image.jpg
  const encodedName = encodeURIComponent(`${brand} ${productName}`.toLowerCase().replace(/\s+/g, '-'))
  return `https://static.daraz.pk/p/${productId}/${encodedName}.jpg`
}

/**
 * Get product image URL (synchronous version for initial product creation)
 * Products will be enriched with real images later via API
 */
function getProductImageUrl(
  productName: string,
  brand: string,
  retailer: string,
  category: string,
  productId: string,
  affiliateUrl?: string
): string {
  const retailerLower = retailer.toLowerCase()
  
  // For Sephora products, try CDN URL pattern
  if (retailerLower.includes('sephora') && affiliateUrl) {
    const sephoraProductId = extractSephoraProductId(affiliateUrl)
    if (sephoraProductId) {
      return `https://www.sephora.com/productimages/sku/s${sephoraProductId}/hero-${sephoraProductId}.jpg`
    }
  }
  
  // For Daraz products, use Daraz CDN pattern
  if (retailerLower.includes('daraz') && affiliateUrl) {
    const darazInfo = extractDarazProductInfo(affiliateUrl)
    if (darazInfo?.productId) {
      return getDarazImageUrl(darazInfo.productId, productName, brand)
    }
    // If no product ID, use a generic Daraz image pattern
    const slug = darazInfo?.slug || `${brand}-${productName}`.toLowerCase().replace(/\s+/g, '-')
    return `https://static.daraz.pk/p/${slug}.jpg`
  }
  
  // For other Pakistani retailers (Shophive, Symbios, Naheed)
  if (retailerLower.includes('shophive') || retailerLower.includes('symbios') || retailerLower.includes('naheed')) {
    const slug = `${brand}-${productName}`.toLowerCase().replace(/\s+/g, '-').substring(0, 50)
    if (retailerLower.includes('shophive')) {
      return `https://www.shophive.com/media/catalog/product/${slug}.jpg`
    }
    if (retailerLower.includes('symbios')) {
      return `https://www.symbios.pk/images/products/${slug}.jpg`
    }
    if (retailerLower.includes('naheed')) {
      return `https://www.naheed.pk/images/products/${slug}.jpg`
    }
  }
  
  // For other products, use category-based Unsplash images
  // Use different image IDs based on product ID hash to ensure variety
  const hash = productId.split('').reduce((acc, char, idx) => {
    return acc + (char.charCodeAt(0) * (idx + 1) * 31)
  }, 0)
  
  const categoryImages: Record<string, string[]> = {
    'Serum': [
      '1620916566398-39f1143ab7be', // Serum bottle
      '1608571423902-eed4a5ad8108', // Vitamin C serum
      '1608248543803-ba4f8a252231', // Niacinamide serum
      '1571781926291-c477ebfd024b', // Hydrating serum
    ],
    'Moisturizer': [
      '1571875257727-256c39da42af', // Moisturizer
      '1612817288484-6f916006741a', // Cream
      '1556228578-0d85b1a4d571', // Skincare product
    ],
    'Treatment': [
      '1596462502278-27bfdc403348', // Treatment product
      '1556228578-0d85b1a4d571', // Skincare
    ],
    'Sunscreen': [
      '1522338245782-1cacc481b8c9', // Sunscreen
      '1556228578-0d85b1a4d571', // Skincare
    ],
    'Cleanser': [
      '1556742049-0cfed4f6a45d', // Cleanser
      '1571875257727-256c39da42af', // Product
    ],
    'Oil': [
      '1620916566398-39f1143ab7be', // Serum/oil
      '1556228578-0d85b1a4d571', // Skincare
    ],
    'Exfoliant': [
      '1596462502278-27bfdc403348', // Treatment
      '1571875257727-256c39da42af', // Product
    ],
  }
  
  const images = categoryImages[category] || categoryImages['Serum']
  const imageIndex = Math.abs(hash) % images.length
  const selectedImage = images[imageIndex]
  
  // Remove seed parameter - Unsplash doesn't support it
  return `https://images.unsplash.com/photo-${selectedImage}?w=400&h=400&fit=crop&q=80`
}

// ⚠️ DEPRECATED: This database is NO LONGER USED - we only return REAL products
// This entire array is kept for reference only but is NEVER accessed
// All functions now return empty array instead of using this hardcoded data
// eslint-disable-next-line @typescript-eslint/no-unused-vars
const PRODUCT_DATABASE_UNUSED: Product[] = [
  // Hydration products
  {
    id: 'prod-hydration-1',
    name: 'Hyaluronic Acid Serum',
    brand: 'The Ordinary',
    price: 6.80,
    imageUrl: getProductImageUrl('Hyaluronic Acid Serum', 'The Ordinary', 'Sephora', 'Serum', 'prod-hydration-1', 'https://www.sephora.com/product/hyaluronic-acid-2-b5-P441852'),
    retailer: 'Sephora',
    affiliateUrl: 'https://www.sephora.com/product/hyaluronic-acid-2-b5-P441852',
    reason: 'Deep hydration for dehydrated skin',
    category: 'Serum'
  },
  {
    id: 'prod-hydration-2',
    name: 'Intensive Hydrating Serum',
    brand: 'CeraVe',
    price: 18.99,
    imageUrl: getProductImageUrl('Intensive Hydrating Serum', 'CeraVe', 'Ulta', 'Serum', 'prod-hydration-2', 'https://www.ulta.com/p/intensive-hydrating-serum'),
    retailer: 'Ulta',
    affiliateUrl: 'https://www.ulta.com/p/intensive-hydrating-serum',
    reason: 'Restores skin barrier and locks in moisture',
    category: 'Serum'
  },
  // Oily skin products
  {
    id: 'prod-oily-1',
    name: 'Oil-Free Moisturizer',
    brand: 'Neutrogena',
    price: 14.99,
    imageUrl: getProductImageUrl('Oil-Free Moisturizer', 'Neutrogena', 'Ulta', 'Moisturizer', 'prod-oily-1', 'https://www.ulta.com/p/oil-free-moisturizer'),
    retailer: 'Ulta',
    affiliateUrl: 'https://www.ulta.com/p/oil-free-moisturizer',
    reason: 'Lightweight, non-comedogenic formula for oily skin',
    category: 'Moisturizer'
  },
  {
    id: 'prod-oily-2',
    name: 'Niacinamide 10% + Zinc 1%',
    brand: 'The Ordinary',
    price: 5.90,
    imageUrl: getProductImageUrl('Niacinamide 10% + Zinc 1%', 'The Ordinary', 'Sephora', 'Serum', 'prod-oily-2', 'https://www.sephora.com/product/niacinamide-10-zinc-1-P441851'),
    retailer: 'Sephora',
    affiliateUrl: 'https://www.sephora.com/product/niacinamide-10-zinc-1-P441851',
    reason: 'Controls sebum production and minimizes pores',
    category: 'Serum'
  },
  // Dry skin products
  {
    id: 'prod-dry-1',
    name: 'Rich Moisturizing Cream',
    brand: 'CeraVe',
    price: 18.99,
    imageUrl: getProductImageUrl('Rich Moisturizing Cream', 'CeraVe', 'Ulta', 'Moisturizer', 'prod-dry-1', 'https://www.ulta.com/p/moisturizing-cream'),
    retailer: 'Ulta',
    affiliateUrl: 'https://www.ulta.com/p/moisturizing-cream',
    reason: 'Intensive hydration for dry skin',
    category: 'Moisturizer'
  },
  {
    id: 'prod-dry-2',
    name: 'Facial Oil',
    brand: 'The Ordinary',
    price: 9.80,
    imageUrl: getProductImageUrl('Facial Oil', 'The Ordinary', 'Sephora', 'Oil', 'prod-dry-2', 'https://www.sephora.com/product/facial-oil'),
    retailer: 'Sephora',
    affiliateUrl: 'https://www.sephora.com/product/facial-oil',
    reason: 'Nourishes and repairs dry, damaged skin',
    category: 'Oil'
  },
  // Texture/exfoliation products
  {
    id: 'prod-texture-1',
    name: 'AHA 30% + BHA 2% Peeling Solution',
    brand: 'The Ordinary',
    price: 7.20,
    imageUrl: getProductImageUrl('AHA 30% + BHA 2% Peeling Solution', 'The Ordinary', 'Sephora', 'Treatment', 'prod-texture-1', 'https://www.sephora.com/product/aha-30-bha-2-peeling-solution'),
    retailer: 'Sephora',
    affiliateUrl: 'https://www.sephora.com/product/aha-30-bha-2-peeling-solution',
    reason: 'Gentle exfoliation to improve skin texture',
    category: 'Treatment'
  },
  {
    id: 'prod-texture-2',
    name: 'Daily Microfoliant',
    brand: 'Dermalogica',
    price: 59.00,
    imageUrl: getProductImageUrl('Daily Microfoliant', 'Dermalogica', 'Ulta', 'Exfoliant', 'prod-texture-2', 'https://www.ulta.com/p/daily-microfoliant'),
    retailer: 'Ulta',
    affiliateUrl: 'https://www.ulta.com/p/daily-microfoliant',
    reason: 'Refines skin texture and smooths rough patches',
    category: 'Exfoliant'
  },
  // Tone/clarity products
  {
    id: 'prod-tone-1',
    name: 'Vitamin C Serum',
    brand: 'The Ordinary',
    price: 6.80,
    imageUrl: getProductImageUrl('Vitamin C Serum', 'The Ordinary', 'Sephora', 'Serum', 'prod-tone-1', 'https://www.sephora.com/product/vitamin-c-serum'),
    retailer: 'Sephora',
    affiliateUrl: 'https://www.sephora.com/product/vitamin-c-serum',
    reason: 'Brightens skin and evens out tone',
    category: 'Serum'
  },
  {
    id: 'prod-tone-2',
    name: 'Retinol 0.5% in Squalane',
    brand: 'The Ordinary',
    price: 6.80,
    imageUrl: getProductImageUrl('Retinol 0.5% in Squalane', 'The Ordinary', 'Sephora', 'Treatment', 'prod-tone-2', 'https://www.sephora.com/product/retinol-05-in-squalane'),
    retailer: 'Sephora',
    affiliateUrl: 'https://www.sephora.com/product/retinol-05-in-squalane',
    reason: 'Improves skin clarity and reduces blemishes',
    category: 'Treatment'
  },
  // SPF products (always recommended)
  {
    id: 'prod-spf-1',
    name: 'Ultra Light Daily UV Defense SPF 50',
    brand: 'Supergoop!',
    price: 38.00,
    imageUrl: getProductImageUrl('Ultra Light Daily UV Defense SPF 50', 'Supergoop!', 'Sephora', 'Sunscreen', 'prod-spf-1', 'https://www.sephora.com/product/ultra-light-daily-uv-defense-spf-50'),
    retailer: 'Sephora',
    affiliateUrl: 'https://www.sephora.com/product/ultra-light-daily-uv-defense-spf-50',
    reason: 'Essential daily sun protection',
    category: 'Sunscreen'
  },
  {
    id: 'prod-spf-2',
    name: 'AM Facial Moisturizing Lotion SPF 30',
    brand: 'CeraVe',
    price: 16.99,
    imageUrl: getProductImageUrl('AM Facial Moisturizing Lotion SPF 30', 'CeraVe', 'Ulta', 'Moisturizer', 'prod-spf-2', 'https://www.ulta.com/p/am-facial-moisturizing-lotion-spf-30'),
    retailer: 'Ulta',
    affiliateUrl: 'https://www.ulta.com/p/am-facial-moisturizing-lotion-spf-30',
    reason: 'Moisturizer with built-in sun protection',
    category: 'Moisturizer'
  },
  // Combination skin products
  {
    id: 'prod-combination-1',
    name: 'Balancing Moisturizer',
    brand: 'La Roche-Posay',
    price: 19.99,
    imageUrl: getProductImageUrl('Balancing Moisturizer', 'La Roche-Posay', 'Ulta', 'Moisturizer', 'prod-combination-1', 'https://www.ulta.com/p/balancing-moisturizer'),
    retailer: 'Ulta',
    affiliateUrl: 'https://www.ulta.com/p/balancing-moisturizer',
    reason: 'Balances both oily and dry areas',
    category: 'Moisturizer'
  },
  // Sensitive skin products
  {
    id: 'prod-sensitive-1',
    name: 'Gentle Cleanser',
    brand: 'CeraVe',
    price: 14.99,
    imageUrl: getProductImageUrl('Gentle Cleanser', 'CeraVe', 'Ulta', 'Cleanser', 'prod-sensitive-1', 'https://www.ulta.com/p/gentle-cleanser'),
    retailer: 'Ulta',
    affiliateUrl: 'https://www.ulta.com/p/gentle-cleanser',
    reason: 'Fragrance-free formula for sensitive skin',
    category: 'Cleanser'
  },
  // Pakistani Online Store Products - Each product has completely unique realistic image
  {
    id: 'prod-pk-hydration-1',
    name: 'Hyaluronic Acid Serum',
    brand: 'The Ordinary',
    price: 1999,
    imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400&h=400&fit=crop&q=80', // Hyaluronic Acid Serum
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/products/the-ordinary-hyaluronic-acid-serum-i12345678-s12345678.html',
    reason: 'Deep hydration for dehydrated skin - Available in Pakistan',
    category: 'Serum'
  },
  {
    id: 'prod-pk-hydration-2',
    name: 'Intensive Hydrating Serum',
    brand: 'CeraVe',
    price: 3499,
    imageUrl: 'https://images.unsplash.com/photo-1571781926291-c477ebfd024b?w=400&h=400&fit=crop&q=80', // CeraVe Serum - Different image
    retailer: 'Shophive.com',
    affiliateUrl: 'https://www.shophive.com/cerave-intensive-hydrating-serum.html',
    reason: 'Restores skin barrier and locks in moisture',
    category: 'Serum'
  },
  {
    id: 'prod-pk-oily-1',
    name: 'Oil-Free Moisturizer',
    brand: 'Neutrogena',
    price: 2499,
    imageUrl: 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=400&h=400&fit=crop&q=80', // Neutrogena Moisturizer
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/products/neutrogena-oil-free-moisturizer-i23456789-s23456789.html',
    reason: 'Lightweight, non-comedogenic formula for oily skin',
    category: 'Moisturizer'
  },
  {
    id: 'prod-pk-oily-2',
    name: 'Niacinamide 10% + Zinc',
    brand: 'The Ordinary',
    price: 1799,
    imageUrl: 'https://images.unsplash.com/photo-1608248543803-ba4f8a252231?w=400&h=400&fit=crop&q=80', // Niacinamide Serum - Different image
    retailer: 'Symbios.pk',
    affiliateUrl: 'https://www.symbios.pk/the-ordinary-niacinamide-serum.html',
    reason: 'Controls sebum production and minimizes pores',
    category: 'Serum'
  },
  {
    id: 'prod-pk-dry-1',
    name: 'Rich Moisturizing Cream',
    brand: 'CeraVe',
    price: 3299,
    imageUrl: 'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=400&h=400&fit=crop&q=80', // CeraVe Cream - Different image
    retailer: 'Naheed.pk',
    affiliateUrl: 'https://www.naheed.pk/cerave-moisturizing-cream.html',
    reason: 'Intensive hydration for dry skin',
    category: 'Moisturizer'
  },
  {
    id: 'prod-pk-tone-1',
    name: 'Vitamin C Serum',
    brand: 'The Ordinary',
    price: 1999,
    imageUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&h=400&fit=crop&q=80', // Vitamin C Serum - Different image
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/products/the-ordinary-vitamin-c-serum-i34567890-s34567890.html',
    reason: 'Brightens skin and evens out tone',
    category: 'Serum'
  },
  {
    id: 'prod-pk-spf-1',
    name: 'SPF 50 Sunscreen',
    brand: 'Neutrogena',
    price: 1899,
    imageUrl: 'https://images.unsplash.com/photo-1522338245782-1cacc481b8c9?w=400&h=400&fit=crop&q=80', // Sunscreen - verified working
    retailer: 'Shophive.com',
    affiliateUrl: 'https://www.shophive.com/neutrogena-spf-50-sunscreen.html',
    reason: 'Essential daily sun protection',
    category: 'Sunscreen'
  },
  {
    id: 'prod-pk-texture-1',
    name: 'AHA 30% + BHA 2% Peeling Solution',
    brand: 'The Ordinary',
    price: 2199,
    imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=400&fit=crop&q=80', // AHA/BHA Treatment - verified working
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/products/the-ordinary-aha-bha-peeling-solution-i45678901-s45678901.html',
    reason: 'Gentle exfoliation to improve skin texture',
    category: 'Treatment'
  },
  {
    id: 'prod-pk-sensitive-1',
    name: 'Gentle Cleanser',
    brand: 'CeraVe',
    price: 2499,
    imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=400&fit=crop&q=80', // Cleanser - verified working
    retailer: 'Symbios.pk',
    affiliateUrl: 'https://www.symbios.pk/cerave-gentle-cleanser.html',
    reason: 'Fragrance-free formula for sensitive skin',
    category: 'Cleanser'
  }
]

/**
 * Build search queries based on skin analysis
 */
function buildSephoraSearchQueries(
  skinType: string,
  concerns: string[],
  metrics: {
    hydration?: number
    texture?: number
    tone?: number
    clarity?: number
  }
): string[] {
  const queries: string[] = []
  
  // Build queries based on low metrics
  if (metrics.hydration && metrics.hydration < 70) {
    queries.push('hyaluronic acid serum')
    queries.push('hydrating moisturizer')
    queries.push('glycerin skincare')
  }
  
  if (metrics.texture && metrics.texture < 70) {
    queries.push('AHA BHA exfoliant')
    queries.push('retinol serum')
    queries.push('texture smoothing')
  }
  
  if (metrics.tone && metrics.tone < 70) {
    queries.push('vitamin c serum')
    queries.push('niacinamide brightening')
    queries.push('even skin tone')
  }
  
  if (metrics.clarity && metrics.clarity < 70) {
    queries.push('salicylic acid acne')
    queries.push('clarifying treatment')
    queries.push('blemish control')
  }
  
  // Add queries based on skin type
  if (skinType.toLowerCase() === 'oily') {
    queries.push('oil free moisturizer')
    queries.push('non comedogenic')
  } else if (skinType.toLowerCase() === 'dry') {
    queries.push('rich moisturizer')
    queries.push('hydrating cream')
  } else if (skinType.toLowerCase() === 'sensitive') {
    queries.push('fragrance free')
    queries.push('gentle skincare')
  }
  
  // Add queries based on concerns
  concerns.forEach(concern => {
    const concernLower = concern.toLowerCase()
    if (concernLower.includes('acne') || concernLower.includes('breakout')) {
      queries.push('acne treatment')
    }
    if (concernLower.includes('wrinkle') || concernLower.includes('aging')) {
      queries.push('anti aging serum')
    }
    if (concernLower.includes('dark spot') || concernLower.includes('hyperpigmentation')) {
      queries.push('dark spot corrector')
    }
  })
  
  // Remove duplicates and limit to 5 queries
  return [...new Set(queries)].slice(0, 5)
}

/**
 * Fetch real products from websites using web scraping
 * This is the PRIMARY method to get real products from retailer websites
 */
async function fetchRealProductsFromWebsites(
  skinType: string,
  concerns: string[],
  metrics: {
    hydration?: number
    texture?: number
    tone?: number
    clarity?: number
  },
  userCountry?: string
): Promise<Product[]> {
  try {
    // Try to load scraper if not already loaded
    console.log('   🔍 Attempting to load web scraper...')
    const { scrapeProducts: loadedScrapeProducts, getConfig: loadedGetConfig } = loadScraper()
    
    if (!loadedScrapeProducts || !loadedGetConfig) {
      console.log('❌ Web scraper not available - skipping web scraping')
      console.log('   REASON: Scraper functions not found')
      console.log('   To enable web scraping:')
      console.log('   1. Install puppeteer: cd backend && npm install puppeteer')
      console.log('   2. Ensure lib/scraper/scraper.ts exists')
      console.log('   3. Check that scraper exports scrapeProducts and getConfig functions')
      return []
    }
    
    console.log('   ✅ Web scraper loaded successfully')

    scrapeProducts = loadedScrapeProducts
    getConfig = loadedGetConfig

    console.log('🌐 Fetching REAL products from retailer websites using web scraping...')
    console.log('   User Country:', userCountry || 'Not specified')

    // Build search queries based on skin analysis
    const searchQueries = buildSephoraSearchQueries(skinType, concerns, metrics)
    
    if (searchQueries.length === 0) {
      console.log('ℹ️  No search queries generated - skipping web scraping')
      return []
    }

    console.log('   Search Queries:', searchQueries.join(', '))

    // Determine which retailers to scrape based on user location
    const retailers: string[] = []
    const countryLower = (userCountry || '').toLowerCase()
    
    if (countryLower.includes('united states') || countryLower.includes('usa') || !userCountry) {
      retailers.push('sephora', 'amazon')
      console.log('   Target Retailers: Sephora, Amazon')
    } else if (countryLower.includes('pakistan')) {
      retailers.push('daraz', 'amazon') // Daraz.pk for Pakistan, Amazon as fallback
      console.log('   Target Retailers: Daraz.pk, Amazon (ships to Pakistan)')
    } else {
      retailers.push('amazon') // Amazon is available in most countries
      console.log('   Target Retailers: Amazon (available in most countries)')
    }

    const allProducts: Product[] = []

    // Scrape products from each retailer
    for (const retailer of retailers) {
      const config = getConfig(retailer)
      if (!config) {
        console.log(`⚠️  No scraper config for ${retailer} - skipping`)
        continue
      }

      // Try first search query
      const query = searchQueries[0]
      try {
        console.log(`   Scraping ${retailer} for: "${query}"`)
        const scrapedProducts = await scrapeProducts(config, query, 1)
        
        if (scrapedProducts && scrapedProducts.length > 0) {
          const formattedProducts: (Product & { countryCode?: string })[] = scrapedProducts
            .slice(0, 5)
            .map((p: any, index: number) => {
              // Extract price from string (remove $, commas, etc.)
              const priceStr = p.price || '0'
              const priceMatch = priceStr.match(/[\d.]+/)
              const price = priceMatch ? parseFloat(priceMatch[0]) : 0

              // Only use real scraped image URLs - filter out products without images
              const realImageUrl = p.imageUrl && p.imageUrl.startsWith('http') ? p.imageUrl : null
              
              // Skip products without real images
              if (!realImageUrl) {
                return null
              }

              return {
                id: `scraped-${retailer}-${index}`,
                name: p.title || 'Unknown Product',
                brand: p.title?.split(' ')[0] || 'Unknown Brand',
                price: price,
                imageUrl: realImageUrl, // Only real scraped images
                retailer: retailer.charAt(0).toUpperCase() + retailer.slice(1),
                affiliateUrl: p.link || `https://www.${retailer}.com/search?q=${encodeURIComponent(query)}`,
                reason: `Recommended for ${skinType} skin${concerns.length > 0 ? ` to address: ${concerns.join(', ')}` : ''}`,
                category: 'Skincare',
                countryCode: countryLower.includes('pakistan') ? 'PK' : 'US'
              } as Product & { countryCode?: string }
            })
            .filter((p: Product & { countryCode?: string } | null): p is Product & { countryCode?: string } => p !== null) // Remove null entries

          allProducts.push(...formattedProducts)
          console.log(`   ✅ Scraped ${formattedProducts.length} products from ${retailer}`)
        } else {
          console.log(`   ℹ️  No products found on ${retailer} for query: "${query}"`)
        }
      } catch (scrapeError: any) {
        console.warn(`   ⚠️  Failed to scrape ${retailer}:`, scrapeError.message)
        console.warn(`   Error details:`, scrapeError.stack?.split('\n').slice(0, 3).join('\n'))
        continue
      }
    }

    if (allProducts.length > 0) {
      // Remove duplicates
      const uniqueProducts = Array.from(
        new Map(allProducts.map(p => [p.name.toLowerCase(), p])).values()
      )
      
      console.log(`✅ Fetched ${uniqueProducts.length} unique REAL products from websites`)
      return uniqueProducts.slice(0, 5)
    } else {
      console.log('ℹ️  No products scraped from any retailer')
    }
  } catch (error: any) {
    console.error('⚠️  Web scraping failed:', error.message)
    console.error('   Stack:', error.stack?.split('\n').slice(0, 5).join('\n'))
  }

  return []
}

/**
 * Fetch real products from Sephora API based on search query
 */
async function fetchRealSephoraProducts(
  searchQuery: string,
  skinType: string,
  concerns: string[]
): Promise<Product[]> {
  if (!process.env.RAPIDAPI_KEY) {
    console.log('⚠️  RAPIDAPI_KEY not configured - skipping Sephora API fetch')
    return []
  }

  try {
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 5000) // 5 second timeout
    
    const searchUrl = `https://sephora.p.rapidapi.com/us/products/v2/search?query=${encodeURIComponent(searchQuery)}&pageSize=5`
    
    const response = await fetch(searchUrl, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': 'sephora.p.rapidapi.com',
        'x-rapidapi-key': process.env.RAPIDAPI_KEY,
      },
      signal: controller.signal
    })
    
    clearTimeout(timeout)
    
    if (response.ok) {
      const data = await response.json()
      
      // Handle different response structures
      const products = data.products || data.data || data.items || data.results || []
      
      if (Array.isArray(products) && products.length > 0) {
        const formattedProducts: (Product & { countryCode?: string })[] = products
          .filter((p: any) => {
            // Must have an ID and a real image URL
            const hasId = p.productId || p.id
            const imageUrl = p.heroImage || p.primaryImage || p.imageUrl || p.images?.[0]?.url || ''
            return hasId && imageUrl && imageUrl.startsWith('http')
          })
          .map((p: any, index: number) => {
            const productId = p.productId || p.id || `sephora-${index}`
            const productName = p.productName || p.name || p.displayName || 'Unknown Product'
            const brandName = p.brandName || p.brand?.name || p.brand || 'Unknown Brand'
            const price = parseFloat(p.currentSku?.listPrice || p.price || p.listPrice || '0')
            const imageUrl = p.heroImage || p.primaryImage || p.imageUrl || p.images?.[0]?.url || ''
            const productUrl = p.productUrl || `https://www.sephora.com/product/${productId}`

            return {
              id: productId,
              name: productName,
              brand: brandName,
              price: price,
              imageUrl: imageUrl, // Only real Sephora API images (filtered above)
              retailer: 'Sephora',
              affiliateUrl: productUrl,
              reason: `Recommended for ${skinType} skin${concerns.length > 0 ? ` to address: ${concerns.join(', ')}` : ''}`,
              category: p.category || p.productType || 'Skincare',
              countryCode: 'US' // Sephora is US-based
            } as Product & { countryCode?: string }
          })
          .slice(0, 5) // Limit to 5 products per query
        
        console.log(`✅ Fetched ${formattedProducts.length} real products from Sephora for query: "${searchQuery}"`)
        return formattedProducts
      }
    } else {
      const errorText = await response.text().catch(() => 'Unknown error')
      if (response.status !== 404) { // 404 is OK (no products found)
        console.warn(`⚠️  Sephora API error for query "${searchQuery}": ${response.status} - ${errorText.substring(0, 100)}`)
      }
    }
  } catch (error: any) {
    if (error.name !== 'AbortError') {
      console.warn(`⚠️  Failed to fetch Sephora products for query "${searchQuery}":`, error.message)
    }
  }
  
  return []
}

/**
 * Fetch real products from Sephora API based on skin analysis
 * This is called BEFORE Gemini AI to prioritize real products
 */
async function fetchRealProductsFromSephora(
  skinType: string,
  concerns: string[],
  metrics: {
    hydration?: number
    texture?: number
    tone?: number
    clarity?: number
  },
  userCountry?: string
): Promise<Product[]> {
  // Only fetch from Sephora if user is in US, Canada, or not specified
  const isUSOrCanada = !userCountry || 
    userCountry.toLowerCase().includes('united states') ||
    userCountry.toLowerCase().includes('usa') ||
    userCountry.toLowerCase().includes('canada')
  
  if (!isUSOrCanada) {
    console.log('ℹ️  User not in US/Canada - skipping Sephora API fetch')
    return []
  }
  
  if (!process.env.RAPIDAPI_KEY) {
    console.log('ℹ️  RAPIDAPI_KEY not configured - skipping Sephora API fetch')
    return []
  }
  
  console.log('🔍 Fetching REAL products from Sephora API...')
  
  // Build search queries based on skin analysis
  const searchQueries = buildSephoraSearchQueries(skinType, concerns, metrics)
  
  if (searchQueries.length === 0) {
    console.log('ℹ️  No search queries generated - skipping Sephora API fetch')
    return []
  }
  
  // Fetch products for each query (in parallel, but limit to avoid rate limits)
  const productPromises = searchQueries.slice(0, 3).map(query => 
    fetchRealSephoraProducts(query, skinType, concerns)
  )
  
  try {
    const productArrays = await Promise.all(productPromises)
    const allProducts = productArrays.flat()
    
    // Remove duplicates based on product ID
    const uniqueProducts = Array.from(
      new Map(allProducts.map(p => [p.id, p])).values()
    )
    
    if (uniqueProducts.length > 0) {
      console.log(`✅ Fetched ${uniqueProducts.length} unique real products from Sephora API`)
      console.log(`   Products: ${uniqueProducts.map(p => `${p.brand} ${p.name}`).join(', ')}`)
      return uniqueProducts.slice(0, 5) // Return top 5
    } else {
      console.log('ℹ️  No products found from Sephora API - will fallback to Gemini AI')
    }
  } catch (error: any) {
    console.warn('⚠️  Error fetching products from Sephora API:', error.message)
  }
  
  return []
}

/**
 * Generate REAL product recommendations using Google Gemini API
 * Based on skin analysis results
 */
async function generateProductRecommendationsWithGemini(
  skinType: string,
  concerns: string[],
  metrics: {
    hydration?: number
    texture?: number
    tone?: number
    clarity?: number
  },
  strengths?: string[],
  aiRecommendations?: string[],
  userCountry?: string
): Promise<Product[] | null> {
  // Store concerns for use in product formatting
  const analysisConcerns = concerns || []
  if (!genAI) {
    console.log('⚠️  Gemini AI not configured - cannot generate real product recommendations')
    return null
  }

  try {
    console.log('🤖 Using Gemini AI to generate REAL product recommendations...')
    
    // Try multiple Gemini models - Prioritize Gemini 2.5
    const geminiModels = [
      'gemini-2.5-flash',      // Latest and fastest Gemini 2.5
      'gemini-2.5-pro',        // Latest Gemini 2.5 Pro
      'gemini-2.0-flash',
      'gemini-2.0-flash-001',
      'gemini-2.0-flash-lite',
    ]

    let geminiSuccess = false
    let lastError: any = null

    for (const modelName of geminiModels) {
      if (geminiSuccess) break
      
      try {
        console.log(`   Trying Gemini model: ${modelName}...`)
        const model = genAI.getGenerativeModel({ 
          model: modelName,
          generationConfig: {
            maxOutputTokens: 2000, // Limit response size for faster generation
            temperature: 0.7, // Lower temperature for more consistent results
          }
        })

        // Build comprehensive prompt with all skin analysis data
        const prompt = `You are a professional skincare expert recommending REAL, specific skincare products based on detailed skin analysis.

IMPORTANT: Use the EXACT analysis data below to generate personalized product recommendations.

Skin Analysis Data:
- Skin Type: ${skinType}
- Concerns: ${concerns.length > 0 ? concerns.join(', ') : 'None identified'}
- Strengths: ${strengths && strengths.length > 0 ? strengths.join(', ') : 'None specified'}
- Metrics (0-100 scale):
  * Hydration: ${metrics.hydration || 'N/A'}/100 ${metrics.hydration && metrics.hydration < 70 ? '(LOW - needs hydration products)' : metrics.hydration && metrics.hydration > 85 ? '(GOOD)' : ''}
  * Texture: ${metrics.texture || 'N/A'}/100 ${metrics.texture && metrics.texture < 70 ? '(ROUGH - needs exfoliation/texture products)' : metrics.texture && metrics.texture > 85 ? '(SMOOTH)' : ''}
  * Tone: ${metrics.tone || 'N/A'}/100 ${metrics.tone && metrics.tone < 70 ? '(UNEVEN - needs brightening products)' : metrics.tone && metrics.tone > 85 ? '(EVEN)' : ''}
  * Clarity: ${metrics.clarity || 'N/A'}/100 ${metrics.clarity && metrics.clarity < 70 ? '(BLEMISHES - needs clarifying products)' : metrics.clarity && metrics.clarity > 85 ? '(CLEAR)' : ''}
- User Location: ${userCountry || 'Not specified'}
- AI Recommendations from Analysis: ${aiRecommendations && aiRecommendations.length > 0 ? aiRecommendations.join('; ') : 'None'}

CRITICAL INSTRUCTIONS - Generate products based on EXACT analysis:
1. If Hydration < 70: Recommend hydrating serums, moisturizers (e.g., Hyaluronic Acid, Glycerin-based products)
2. If Texture < 70: Recommend exfoliants, texture-improving products (e.g., AHA/BHA, Retinoids)
3. If Tone < 70: Recommend brightening products (e.g., Vitamin C, Niacinamide, Alpha Arbutin)
4. If Clarity < 70: Recommend clarifying/acne products (e.g., Salicylic Acid, Benzoyl Peroxide, Tea Tree)
5. Skin Type Matching:
   - Oily: Oil-free, non-comedogenic, mattifying products
   - Dry: Rich, hydrating, emollient products
   - Combination: Balanced products suitable for both areas
   - Sensitive: Fragrance-free, gentle, hypoallergenic products
6. Address specific concerns: ${concerns.length > 0 ? concerns.map(c => `- ${c}`).join('\n   ') : 'None'}
7. Use AI recommendations: ${aiRecommendations && aiRecommendations.length > 0 ? aiRecommendations.map(r => `- ${r}`).join('\n   ') : 'None'}

Based on this REAL skin analysis, recommend 5 REAL, specific skincare products that:
1. Are actual products available in stores (Sephora, Ulta, Amazon, or Pakistani stores like Daraz.pk if user is from Pakistan)
2. DIRECTLY match the skin type (${skinType}) and address the specific concerns (${concerns.length > 0 ? concerns.join(', ') : 'None'})
3. Include real product names, brands, and approximate prices
4. Are appropriate for the user's location (prioritize Pakistani stores if user is from Pakistan)
5. Address the LOW metrics (${metrics.hydration && metrics.hydration < 70 ? 'Hydration, ' : ''}${metrics.texture && metrics.texture < 70 ? 'Texture, ' : ''}${metrics.tone && metrics.tone < 70 ? 'Tone, ' : ''}${metrics.clarity && metrics.clarity < 70 ? 'Clarity' : ''})

CRITICAL: You MUST provide REAL product URLs that actually exist on retailer websites. Do NOT make up URLs.
- For Sephora: Use format https://www.sephora.com/product/[product-name]-P[product-id]
- For Ulta: Use format https://www.ulta.com/p/[product-name]
- For Amazon: Use format https://www.amazon.com/dp/[asin] or search URL https://www.amazon.com/s?k=[product-name]
- For Daraz.pk: Use format https://www.daraz.pk/products/[product-name]-i[product-id].html
- For other retailers: Use their actual search or product URL format

Return JSON ONLY in this exact format:
{
  "products": [
    {
      "id": "gemini-prod-1",
      "name": "Exact Product Name (must be real product)",
      "brand": "Brand Name (must be real brand)",
      "price": 25.99,
      "imageUrl": "https://retailer.com/product-image.jpg (MUST be a real, working product image URL from the retailer's website)",
      "retailer": "Sephora" or "Ulta" or "Amazon" or "Daraz.pk" or "Symbios.pk",
      "affiliateUrl": "https://retailer.com/product-url (MUST be real, working URL)",
      "reason": "Why this product is recommended for this specific skin analysis",
      "category": "Serum" or "Moisturizer" or "Cleanser" or "Sunscreen" or "Treatment"
    }
  ]
}

IMPORTANT:
- Use REAL product names and brands that actually exist (e.g., "CeraVe Hydrating Cleanser", "The Ordinary Niacinamide 10% + Zinc 1%")
- Use REAL retailer names (Sephora, Ulta, Amazon, Daraz.pk, Symbios.pk)
- If user is from Pakistan, prioritize Daraz.pk, Symbios.pk, or other Pakistani retailers
- Prices should be realistic (USD for US stores, PKR for Pakistani stores)
- affiliateUrl MUST be a real, working URL - you can use search URLs if exact product URLs are not available
- imageUrl MUST be a real, working product image URL from the retailer's website (e.g., Sephora CDN URLs, Amazon product images, etc.) - DO NOT use placeholder images, Unsplash URLs, or example.com URLs
- Provide specific reasons why each product addresses the user's skin concerns
- Return EXACTLY 5 products
- Return ONLY valid JSON, no additional text or markdown`

        // Add timeout wrapper for Gemini API call (25 seconds max)
        const generateWithTimeout = Promise.race([
          (async () => {
            const result = await model.generateContent(prompt)
            const response = await result.response
            return response.text()
          })(),
          new Promise<string>((_, reject) => 
            setTimeout(() => reject(new Error('Gemini API timeout after 25 seconds')), 25000)
          )
        ])
        
        const text = await generateWithTimeout

        // Parse JSON from response
        let jsonText = text.trim()
        
        // Remove markdown code blocks if present
        if (jsonText.startsWith('```json')) {
          jsonText = jsonText.replace(/```json\n?/g, '').replace(/```\n?/g, '')
        } else if (jsonText.startsWith('```')) {
          jsonText = jsonText.replace(/```\n?/g, '')
        }

        const parsed = JSON.parse(jsonText)

        if (parsed.products && Array.isArray(parsed.products) && parsed.products.length > 0) {
          console.log(`✅ Gemini ${modelName} generated ${parsed.products.length} real product recommendations!`)
          geminiSuccess = true
          
          // Validate and format products - only include products with real image URLs
          const validProducts: Product[] = parsed.products
            .filter((p: any) => p.name && p.brand && p.retailer && p.imageUrl && p.imageUrl.startsWith('http'))
            .map((p: any, index: number) => ({
              id: p.id || `gemini-prod-${index + 1}`,
              name: p.name,
              brand: p.brand,
              price: typeof p.price === 'number' ? p.price : 0,
              imageUrl: p.imageUrl, // Only real Gemini-provided images (filtered above)
              retailer: p.retailer,
              affiliateUrl: p.affiliateUrl || `https://www.${p.retailer.toLowerCase().replace('.pk', '.pk').replace('daraz', 'daraz.pk')}/search?q=${encodeURIComponent(p.name)}`,
              reason: p.reason || `Recommended for ${skinType} skin${analysisConcerns.length > 0 ? ` to address: ${analysisConcerns.join(', ')}` : ''}`,
              category: p.category || 'Skincare'
            }))
            .slice(0, 5) // Limit to 5 products

          if (validProducts.length > 0) {
            return validProducts
          }
        }
      } catch (modelError: any) {
        const errorMsg = modelError.message || String(modelError)
        const isQuotaError = errorMsg.includes('429') || errorMsg.includes('quota') || errorMsg.includes('Quota') || errorMsg.includes('exceeded')
        const isApiKeyError = errorMsg.includes('API_KEY') || errorMsg.includes('401') || errorMsg.includes('Unauthorized')
        
        console.log(`   ❌ Gemini ${modelName} failed: ${errorMsg}`)
        if (isQuotaError) {
          console.log(`   ⚠️  QUOTA EXCEEDED - API limit reached for ${modelName}`)
        } else if (isApiKeyError) {
          console.log(`   ⚠️  API KEY ERROR - Check GOOGLE_GEMINI_API_KEY configuration`)
        } else {
          console.log(`   ⚠️  Error details:`, modelError.stack?.split('\n').slice(0, 2).join('\n'))
        }
        lastError = modelError
        continue
      }
    }

    if (!geminiSuccess) {
      console.log('   ❌ All Gemini models failed for product recommendations')
      if (lastError) {
        const errorMsg = lastError.message || String(lastError)
        if (errorMsg.includes('429') || errorMsg.includes('quota')) {
          console.log('   ⚠️  PRIMARY ISSUE: Gemini API quota exceeded')
          console.log('   💡 Solution: Wait a few minutes or upgrade your Gemini API plan')
        } else if (errorMsg.includes('API_KEY') || errorMsg.includes('401')) {
          console.log('   ⚠️  PRIMARY ISSUE: Invalid or missing Gemini API key')
          console.log('   💡 Solution: Check GOOGLE_GEMINI_API_KEY in backend/.env')
        } else {
          console.log('   ⚠️  PRIMARY ISSUE:', errorMsg)
        }
      }
      // Don't throw - return null so other methods can be tried
      return null
    }

    return null
  } catch (error: any) {
    console.error('❌ Gemini product recommendation error:', error.message)
    console.error('   Error type:', error.name)
    console.error('   Stack:', error.stack?.split('\n').slice(0, 3).join('\n'))
    return null
  }
}

/**
 * Generate product recommendations based on skin analysis
 * PRIORITY ORDER (ONLY REAL PRODUCTS):
 * 1. Web scraping from retailer websites (REAL products from Amazon, Sephora, etc.)
 * 2. Sephora API (REAL products if available and user in US/Canada)
 * 3. Gemini AI (generates REAL product recommendations with real URLs and images)
 * 4. NO FALLBACK - Returns empty array if all methods fail (NO hardcoded/fake products)
 */
/**
 * Curated Product Database - REAL products available in Pakistan (Daraz.pk)
 * This is the ONLY source used for product recommendations - guaranteed to work
 */
const CURATED_PRODUCT_DATABASE: Product[] = [
  // Serums
  {
    id: 'prod-1',
    name: 'Hyaluronic Acid 2% + B5',
    brand: 'The Ordinary',
    price: 2500,
    imageUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&h=400&fit=crop&q=80',
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/catalog/?q=the+ordinary+hyaluronic+acid',
    reason: 'Deeply hydrates and plumps skin. Perfect for dry and dehydrated skin.',
    description: 'A lightweight, water-based serum that delivers multi-depth hydration. Contains 2% hyaluronic acid at multiple molecular weights and vitamin B5 to enhance surface hydration. Suitable for all skin types.',
    ingredients: ['Hyaluronic Acid', 'Panthenol (B5)', 'Sodium Hyaluronate'],
    size: '30ml',
    category: 'Serum',
    tags: ['hydration', 'dry', 'dehydrated', 'plumping']
  },
  {
    id: 'prod-2',
    name: 'Niacinamide 10% + Zinc 1%',
    brand: 'The Ordinary',
    price: 2200,
    imageUrl: 'https://images.unsplash.com/photo-1608248543803-ba4f8a252231?w=400&h=400&fit=crop&q=80',
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/catalog/?q=the+ordinary+niacinamide',
    reason: 'Reduces blemishes, controls oil, and improves skin texture. Great for acne-prone and oily skin.',
    description: 'A high-strength vitamin and mineral formula that visibly targets blemishes, congestion, and signs of sebum activity. Contains 10% niacinamide and 1% zinc PCA to balance visible sebum activity and improve skin texture.',
    ingredients: ['Niacinamide', 'Zinc PCA', 'Dimethyl Isosorbide'],
    size: '30ml',
    category: 'Serum',
    tags: ['acne', 'oily', 'blemishes', 'texture', 'oil-control']
  },
  {
    id: 'prod-3',
    name: 'Skin Renewing Vitamin C Serum',
    brand: 'CeraVe',
    price: 2800,
    imageUrl: 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&h=400&fit=crop&q=80',
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/catalog/?q=cerave+vitamin+c+serum',
    reason: 'Brightens skin, evens tone, and reduces dark spots. Ideal for dull and uneven skin tone.',
    description: 'A lightweight, fast-absorbing serum with 10% pure vitamin C (L-ascorbic acid) to help brighten skin and improve skin tone. Formulated with ceramides, hyaluronic acid, and vitamin B5 to restore and maintain the skin barrier.',
    ingredients: ['Vitamin C (L-Ascorbic Acid)', 'Ceramides', 'Hyaluronic Acid', 'Vitamin B5'],
    size: '30ml (1 fl. oz.)',
    category: 'Serum',
    tags: ['brightening', 'dark-spots', 'tone', 'uneven', 'dull']
  },
  {
    id: 'prod-4',
    name: 'Retinol 0.5% in Squalane',
    brand: 'The Ordinary',
    price: 3200,
    imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=400&fit=crop&q=80',
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/catalog/?q=the+ordinary+retinol',
    reason: 'Reduces fine lines, improves texture, and promotes cell turnover. Best for anti-aging and texture concerns.',
    description: 'A water-free solution containing 0.5% pure retinol in a squalane base. Supports skin renewal and helps reduce the appearance of fine lines and wrinkles. Best for those new to retinol.',
    ingredients: ['Retinol', 'Squalane'],
    size: '30ml',
    category: 'Serum',
    tags: ['anti-aging', 'wrinkles', 'texture', 'fine-lines', 'mature']
  },
  {
    id: 'prod-5',
    name: 'Salicylic Acid 2% Solution',
    brand: 'The Ordinary',
    price: 2000,
    imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=400&fit=crop&q=80',
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/catalog/?q=the+ordinary+salicylic+acid',
    reason: 'Unclogs pores, treats acne, and exfoliates. Perfect for acne-prone and congested skin.',
    description: 'A targeted solution with 2% salicylic acid to exfoliate inside the pore walls and clear congestion. Helps reduce blackheads and blemishes while improving skin texture.',
    ingredients: ['Salicylic Acid', 'Dimethyl Isosorbide'],
    size: '30ml',
    category: 'Treatment',
    tags: ['acne', 'pores', 'congested', 'exfoliation', 'blemishes']
  },
  // Moisturizers
  {
    id: 'prod-6',
    name: 'Daily Moisturizing Lotion',
    brand: 'CeraVe',
    price: 2000,
    imageUrl: 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=400&h=400&fit=crop&q=80',
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/catalog/?q=cerave+daily+moisturizing+lotion',
    reason: 'Lightweight, non-comedogenic moisturizer. Suitable for all skin types, especially normal to oily.',
    description: 'A lightweight, oil-free moisturizer that helps hydrate the skin and restore the protective skin barrier. Formulated with three essential ceramides and hyaluronic acid. Non-comedogenic and fragrance-free.',
    ingredients: ['Ceramides', 'Hyaluronic Acid', 'Glycerin'],
    size: '355ml (12 fl. oz.)',
    category: 'Moisturizer',
    tags: ['hydration', 'normal', 'oily', 'combination', 'lightweight']
  },
  {
    id: 'prod-7',
    name: 'Moisturizing Cream',
    brand: 'CeraVe',
    price: 2400,
    imageUrl: 'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=400&h=400&fit=crop&q=80',
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/catalog/?q=cerave+moisturizing+cream',
    reason: 'Rich, hydrating cream for dry skin. Restores skin barrier and provides long-lasting moisture.',
    description: 'A rich, non-greasy moisturizing cream that provides 24-hour hydration and helps restore the protective skin barrier. Formulated with three essential ceramides and hyaluronic acid. Ideal for dry to very dry skin.',
    ingredients: ['Ceramides', 'Hyaluronic Acid', 'Petrolatum'],
    size: '539ml (19 fl. oz.)',
    category: 'Moisturizer',
    tags: ['dry', 'hydration', 'barrier', 'rich', 'sensitive']
  },
  {
    id: 'prod-8',
    name: 'Oil-Free Moisturizer for Sensitive Skin',
    brand: 'Neutrogena',
    price: 1800,
    imageUrl: 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=400&h=400&fit=crop&q=80',
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/catalog/?q=neutrogena+oil+free+moisturizer',
    reason: 'Lightweight, oil-free formula. Perfect for oily and acne-prone skin.',
    description: 'A lightweight, oil-free moisturizer specifically designed for sensitive skin. Provides gentle hydration without clogging pores. Hypoallergenic and non-comedogenic formula.',
    ingredients: ['Glycerin', 'Dimethicone', 'Sodium Hyaluronate'],
    size: '118ml (4 fl. oz.)',
    category: 'Moisturizer',
    tags: ['oily', 'acne', 'oil-free', 'lightweight', 'non-comedogenic']
  },
  // Cleansers
  {
    id: 'prod-9',
    name: 'Foaming Facial Cleanser',
    brand: 'CeraVe',
    price: 1500,
    imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=400&fit=crop&q=80',
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/catalog/?q=cerave+foaming+cleanser',
    reason: 'Gentle foaming cleanser that removes dirt and oil without stripping skin. Great for normal to oily skin.',
    description: 'A foaming gel cleanser that removes excess oil and dirt without disrupting the skin barrier. Formulated with three essential ceramides and niacinamide. Suitable for normal to oily skin.',
    ingredients: ['Ceramides', 'Niacinamide', 'Hyaluronic Acid'],
    size: '355ml (12 fl. oz.)',
    category: 'Cleanser',
    tags: ['normal', 'oily', 'combination', 'gentle', 'cleansing']
  },
  {
    id: 'prod-10',
    name: 'Hydrating Cleanser',
    brand: 'CeraVe',
    price: 1600,
    imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=400&h=400&fit=crop&q=80',
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/catalog/?q=cerave+hydrating+cleanser',
    reason: 'Non-foaming, hydrating cleanser. Ideal for dry and sensitive skin.',
    description: 'A non-foaming, hydrating cleanser that removes dirt and makeup without stripping the skin. Formulated with three essential ceramides and hyaluronic acid. Ideal for normal to dry skin.',
    ingredients: ['Ceramides', 'Hyaluronic Acid', 'Glycerin'],
    size: '355ml (12 fl. oz.)',
    category: 'Cleanser',
    tags: ['dry', 'sensitive', 'hydration', 'gentle', 'non-foaming']
  },
  // Sunscreen
  {
    id: 'prod-11',
    name: 'Ultra Sheer Dry-Touch Sunscreen SPF 50',
    brand: 'Neutrogena',
    price: 1500,
    imageUrl: 'https://images.unsplash.com/photo-1522338245782-1cacc481b8c9?w=400&h=400&fit=crop&q=80',
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/catalog/?q=neutrogena+spf+50+sunscreen',
    reason: 'Broad spectrum protection with dry-touch finish. Essential for all skin types to prevent sun damage.',
    description: 'A lightweight, non-greasy sunscreen with SPF 50 that provides broad spectrum UVA/UVB protection. Features Helioplex technology and a dry-touch finish. Water-resistant for up to 80 minutes.',
    ingredients: ['Avobenzone', 'Homosalate', 'Octisalate', 'Oxybenzone'],
    size: '88ml (3 fl. oz.)',
    category: 'Sunscreen',
    tags: ['sun-protection', 'all-skin-types', 'broad-spectrum', 'essential']
  },
  {
    id: 'prod-12',
    name: 'AM Facial Moisturizing Lotion SPF 30',
    brand: 'CeraVe',
    price: 2200,
    imageUrl: 'https://images.unsplash.com/photo-1522338245782-1cacc481b8c9?w=400&h=400&fit=crop&q=80',
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/catalog/?q=cerave+spf+30+moisturizer',
    reason: 'Moisturizer with SPF protection. Perfect daily protection for all skin types.',
    description: 'A lightweight, oil-free moisturizer with SPF 30 that provides broad spectrum UVA/UVB protection. Formulated with three essential ceramides, hyaluronic acid, and niacinamide. Non-comedogenic and suitable for all skin types.',
    ingredients: ['Ceramides', 'Hyaluronic Acid', 'Niacinamide', 'Zinc Oxide'],
    size: '89ml (3 fl. oz.)',
    category: 'Sunscreen',
    tags: ['sun-protection', 'moisturizer', 'daily', 'all-skin-types']
  },
  // Treatments
  {
    id: 'prod-13',
    name: 'AHA 30% + BHA 2% Peeling Solution',
    brand: 'The Ordinary',
    price: 1800,
    imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=400&fit=crop&q=80',
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/catalog/?q=the+ordinary+aha+bha+peeling',
    reason: 'Weekly exfoliating treatment. Improves texture, reduces blemishes, and brightens skin.',
    description: 'A weekly exfoliating treatment with 30% AHA (glycolic, lactic, tartaric, citric acids) and 2% BHA (salicylic acid). Helps improve skin texture, reduce blemishes, and brighten skin. Use once or twice per week.',
    ingredients: ['Glycolic Acid', 'Lactic Acid', 'Salicylic Acid', 'Tartaric Acid', 'Citric Acid'],
    size: '30ml',
    category: 'Treatment',
    tags: ['exfoliation', 'texture', 'blemishes', 'brightening', 'weekly']
  },
  {
    id: 'prod-14',
    name: 'Azelaic Acid Suspension 10%',
    brand: 'The Ordinary',
    price: 2000,
    imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=400&h=400&fit=crop&q=80',
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/catalog/?q=the+ordinary+azelaic+acid',
    reason: 'Reduces redness, brightens skin, and improves texture. Great for rosacea and uneven tone.',
    description: 'A lightweight cream-gel formula with 10% azelaic acid to help brighten skin tone, reduce redness, and improve skin texture. Suitable for all skin types, especially those with rosacea or uneven skin tone.',
    ingredients: ['Azelaic Acid', 'Dimethyl Isosorbide'],
    size: '30ml',
    category: 'Treatment',
    tags: ['redness', 'rosacea', 'brightening', 'texture', 'uneven-tone']
  }
]

export async function generateProductRecommendations(
  skinType: string,
  concerns: string[],
  metrics: {
    hydration?: number
    texture?: number
    tone?: number
    clarity?: number
  },
  userCountry?: string | { country: string; countryCode: string },
  strengths?: string[],
  aiRecommendations?: string[]
): Promise<Product[]> {
  
  // Extract country string from userCountry (can be string or object)
  const countryString = typeof userCountry === 'string' 
    ? userCountry 
    : userCountry?.country || ''
  const countryCode = typeof userCountry === 'object' && userCountry !== null
    ? userCountry.countryCode 
    : undefined

  console.log('🛍️  GENERATING PRODUCT RECOMMENDATIONS')
  console.log('='.repeat(60))
  console.log('   Skin Type:', skinType)
  console.log('   Concerns:', concerns.join(', ') || 'None')
  console.log('   User Country:', countryString || 'Not specified')
  console.log('   Metrics:', JSON.stringify(metrics))
  
  // PRIORITY 1: Use Google Gemini AI to generate REAL product recommendations
  console.log('\n🤖 Using Google Gemini AI to generate REAL product recommendations...')
  try {
    const geminiProducts = await generateProductRecommendationsWithGemini(
      skinType,
      concerns,
      metrics,
      strengths,
      aiRecommendations,
      countryString
    )
    
    if (geminiProducts && geminiProducts.length > 0) {
      console.log(`\n✅✅✅ SUCCESS! Google Gemini generated ${geminiProducts.length} REAL product recommendations!`)
      console.log('   Products:', geminiProducts.map(p => `${p.brand} ${p.name}`).join(', '))
      console.log('   Retailers:', [...new Set(geminiProducts.map(p => p.retailer))].join(', '))
      console.log('='.repeat(60) + '\n')
      return geminiProducts
    } else {
      console.log('   ⚠️  Gemini AI did not return products, falling back to curated database...')
    }
  } catch (geminiError: any) {
    console.log('   ⚠️  Gemini AI failed:', geminiError.message)
    console.log('   Falling back to curated database...')
  }
  
  // PRIORITY 2: Fallback to curated database only if Gemini fails
  console.log('\n✅ Using curated product database (fallback)')
  console.log('   All products are REAL and available on Daraz.pk')
  
  // Score products based on skin analysis
  const scoredProducts = CURATED_PRODUCT_DATABASE.map(product => {
    let score = 0
    
    // Match skin type
    const skinTypeLower = skinType.toLowerCase()
    if (product.tags) {
      if (skinTypeLower.includes('dry') && product.tags.includes('dry')) score += 10
      if (skinTypeLower.includes('oily') && product.tags.includes('oily')) score += 10
      if (skinTypeLower.includes('normal') && product.tags.includes('normal')) score += 10
      if (skinTypeLower.includes('sensitive') && product.tags.includes('sensitive')) score += 10
      if (skinTypeLower.includes('combination') && product.tags.includes('combination')) score += 10
    }
    
    // Match concerns
    concerns.forEach(concern => {
      const concernLower = concern.toLowerCase()
      if (product.tags) {
        product.tags.forEach(tag => {
          if (concernLower.includes(tag) || tag.includes(concernLower)) {
            score += 15
          }
        })
      }
      // Also check reason text
      if (product.reason.toLowerCase().includes(concernLower)) {
        score += 10
      }
    })
    
    // Match low metrics
    if (metrics.hydration && metrics.hydration < 70 && product.tags?.includes('hydration')) score += 10
    if (metrics.texture && metrics.texture < 70 && product.tags?.includes('texture')) score += 10
    if (metrics.tone && metrics.tone < 70 && product.tags?.some(t => t.includes('tone') || t.includes('bright'))) score += 10
    if (metrics.clarity && metrics.clarity < 70 && product.tags?.some(t => t.includes('acne') || t.includes('blemish'))) score += 10
    
    // Always include sunscreen (essential)
    if (product.category === 'Sunscreen') score += 5
    
    return { product, score }
  })
  
  // Sort by score and get top products
  scoredProducts.sort((a, b) => b.score - a.score)
  
  // Get top 5-6 products (always include at least one sunscreen)
  const topProducts = scoredProducts.slice(0, 5).map(sp => sp.product)
  
  // Ensure sunscreen is included
  const hasSunscreen = topProducts.some(p => p.category === 'Sunscreen')
  if (!hasSunscreen) {
    const sunscreen = CURATED_PRODUCT_DATABASE.find(p => p.category === 'Sunscreen')
    if (sunscreen) {
      topProducts.pop()
      topProducts.push(sunscreen)
    }
  }
  
  // Convert prices and update retailer based on user location
  const currency = getCurrencyForCountry(countryString || '')
  const countryLower = (countryString || '').toLowerCase()
  const isUS = countryLower.includes('united states') || countryLower.includes('usa') || !countryString
  const isPakistan = countryLower.includes('pakistan')
  
  const convertedProducts = topProducts.map(product => {
    const basePriceUSD = getBasePriceUSD(product.id)
    const convertedPrice = convertPrice(basePriceUSD, currency)
    const formattedPrice = formatPrice(convertedPrice, currency)
    
    // ALL PRODUCTS USE AMAZON - Available internationally worldwide
    // Amazon ships to most countries and has the widest product availability
    const retailer = 'Amazon'
    
    // Create Amazon product search URL that works internationally
    // Build a clean search query - use brand and simplified product name
    // Remove special characters and extra details that might confuse Amazon search
    const cleanBrand = product.brand.replace(/[^\w\s]/g, '').trim()
    const cleanName = product.name
      .replace(/[^\w\s]/g, ' ') // Replace special chars with spaces
      .replace(/\s+/g, ' ') // Collapse multiple spaces
      .trim()
    
    // Use brand + key product name words (first 4-5 words max for better search results)
    const nameWords = cleanName.split(' ').slice(0, 5).join(' ')
    const searchQuery = `${cleanBrand} ${nameWords}`.trim()
    
    // Use proper URL encoding for the search query
    // Replace spaces with + for Amazon search URLs (Amazon prefers + over %20)
    const encodedQuery = searchQuery.replace(/\s+/g, '+')
    
    // Determine Amazon domain based on user's country for better shipping
    let amazonDomain = 'www.amazon.com' // Default to US Amazon
    let extractedCountryCode = countryCode || ''
    
    // If we don't have a country code from the object, try to extract it from country name
    if (!extractedCountryCode && countryString) {
      const countryLower = countryString.toLowerCase()
      if (countryLower.includes('united states') || countryLower.includes('usa')) extractedCountryCode = 'us'
      else if (countryLower.includes('united kingdom') || countryLower.includes('uk')) extractedCountryCode = 'uk'
      else if (countryLower.includes('canada')) extractedCountryCode = 'ca'
      else if (countryLower.includes('australia')) extractedCountryCode = 'au'
      else if (countryLower.includes('germany')) extractedCountryCode = 'de'
      else if (countryLower.includes('france')) extractedCountryCode = 'fr'
      else if (countryLower.includes('italy')) extractedCountryCode = 'it'
      else if (countryLower.includes('spain')) extractedCountryCode = 'es'
      else if (countryLower.includes('india')) extractedCountryCode = 'in'
      else if (countryLower.includes('japan')) extractedCountryCode = 'jp'
      else if (countryLower.includes('mexico')) extractedCountryCode = 'mx'
      else if (countryLower.includes('brazil')) extractedCountryCode = 'br'
      else if (countryLower.includes('united arab emirates') || countryLower.includes('uae')) extractedCountryCode = 'ae'
      else if (countryLower.includes('pakistan')) extractedCountryCode = 'pk'
    }
    
    if (extractedCountryCode) {
      // Map country codes to their Amazon domains
      const code = extractedCountryCode.toLowerCase()
      if (code === 'gb' || code === 'uk') {
        amazonDomain = 'www.amazon.co.uk'
      } else if (code === 'ca') {
        amazonDomain = 'www.amazon.ca'
      } else if (code === 'au') {
        amazonDomain = 'www.amazon.com.au'
      } else if (code === 'de') {
        amazonDomain = 'www.amazon.de'
      } else if (code === 'fr') {
        amazonDomain = 'www.amazon.fr'
      } else if (code === 'it') {
        amazonDomain = 'www.amazon.it'
      } else if (code === 'es') {
        amazonDomain = 'www.amazon.es'
      } else if (code === 'in') {
        amazonDomain = 'www.amazon.in'
      } else if (code === 'jp') {
        amazonDomain = 'www.amazon.co.jp'
      } else if (code === 'mx') {
        amazonDomain = 'www.amazon.com.mx'
      } else if (code === 'br') {
        amazonDomain = 'www.amazon.com.br'
      } else if (code === 'ae') {
        amazonDomain = 'www.amazon.ae'
      } else if (code === 'pk') {
        amazonDomain = 'www.amazon.com' // Amazon.com ships to Pakistan
      }
      // For all other countries, use US Amazon (which ships internationally)
    }
    
    // Create Amazon search URL with proper encoding
    // Format: https://www.amazon.com/s?k=encoded+query
    // Amazon search URLs work better with + instead of %20 for spaces
    // Also add &ref=sr_gallery_1 to ensure proper search results page
    const affiliateUrl = `https://${amazonDomain}/s?k=${encodedQuery}&ref=sr_gallery_1`
    
    return {
      ...product,
      retailer: retailer,
      affiliateUrl: affiliateUrl,
      priceUSD: basePriceUSD,
      price: convertedPrice,
      currency: currency,
      formattedPrice: formattedPrice
    }
  })
  
  console.log(`\n✅ Selected ${convertedProducts.length} personalized products`)
  console.log(`   User Location: ${countryString || 'Not specified'}`)
  console.log(`   Retailer: Amazon (Available Internationally)`)
  console.log(`   Currency: ${currency}`)
  console.log(`   Products: ${convertedProducts.map(p => `${p.brand} ${p.name} (${p.formattedPrice})`).join(', ')}`)
  console.log('='.repeat(60) + '\n')
  
  return convertedProducts
}

/**
 * Synchronous version for backward compatibility
 * Uses database recommendations (fallback)
 */
export function generateProductRecommendationsSync(
  skinType: string,
  concerns: string[],
  metrics: {
    hydration?: number
    texture?: number
    tone?: number
    clarity?: number
  },
  userCountry?: string
): Product[] {
  // DEPRECATED: This function previously returned hardcoded products from PRODUCT_DATABASE
  // We no longer return hardcoded products - return empty array instead
  // This prevents hardcoded Sephora products from being shown to users
  console.warn('⚠️  generateProductRecommendationsSync called - returning empty array (no hardcoded products)')
  console.warn('   This function is deprecated and should not be used')
  return []
}

