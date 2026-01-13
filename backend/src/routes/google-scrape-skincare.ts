/**
 * Backend Route: Google Search-Based Skincare Scraper
 * 
 * GET /api/google-scrape-skincare
 * 
 * Uses Google search to discover legitimate skincare websites
 * and scrapes real products from them.
 */

import { Router, Request, Response } from 'express'
import {
  scrapeSkincareProductsFromGoogle,
  ScrapedProduct,
  LocationInfo,
} from '../utils/google-skincare-scraper'

const router = Router()

router.get('/', async (req: Request, res: Response) => {
  const startTime = Date.now()
  
  try {
    console.log('\n' + '='.repeat(70))
    console.log('🛍️  GOOGLE SEARCH-BASED SKINCARE SCRAPER API')
    console.log('='.repeat(70))
    console.log(`⏰ Started at: ${new Date().toLocaleString()}`)
    
    // Get browser location coordinates (preferred over IP)
    const lat = req.query.lat ? parseFloat(req.query.lat as string) : undefined
    const lng = req.query.lng ? parseFloat(req.query.lng as string) : undefined
    
    if (lat && lng) {
      console.log(`📍 Browser location provided: ${lat}, ${lng}`)
    }
    
    // Get user IP - try multiple sources (fallback if no browser location)
    let userIp: string | undefined = undefined
    
    // Try x-forwarded-for header first
    const forwarded = req.headers['x-forwarded-for']
    if (forwarded) {
      userIp = Array.isArray(forwarded)
        ? forwarded[0]
        : forwarded.split(',')[0].trim()
    }
    
    // Fallback to req.ip
    if (!userIp || userIp === '::1' || userIp === '127.0.0.1' || userIp === 'localhost') {
      userIp = req.ip
    }
    
    // If still localhost, try to get real public IP
    if (!userIp || userIp === '::1' || userIp === '127.0.0.1' || userIp === 'localhost') {
      try {
        const ipResponse = await fetch('https://api.ipify.org?format=json', {
          headers: { 'User-Agent': 'Mozilla/5.0' },
        })
        if (ipResponse.ok) {
          const ipData = await ipResponse.json()
          userIp = ipData.ip
          console.log(`   🌐 Detected public IP: ${userIp}`)
        }
      } catch (e) {
        console.warn('   ⚠️  Could not detect public IP')
      }
    }
    
    console.log(`📍 Request from IP: ${userIp || 'unknown'}`)
    
    // Scrape products with detected IP and/or browser location
    const { products, location } = await scrapeSkincareProductsFromGoogle(userIp, lat, lng)
    
    // Format products for response
    const formattedProducts = products.map((product) => ({
      name: product.name,
      description: product.description,
      price: formatPrice(product.convertedPrice, product.convertedCurrency),
      originalPrice: product.originalPrice,
      originalCurrency: product.originalCurrency,
      convertedPrice: product.convertedPrice,
      currency: product.convertedCurrency,
      imageUrl: product.imageUrl,
      productUrl: product.productUrl,
      retailer: product.retailer,
      scrapedAt: product.scrapedAt,
    }))
    
    const endTime = Date.now()
    const duration = ((endTime - startTime) / 1000).toFixed(2)
    
    console.log(`\n✅ API Response ready`)
    console.log(`📊 Products: ${formattedProducts.length}`)
    console.log(`⏱️  Duration: ${duration}s`)
    console.log('='.repeat(70) + '\n')
    
    res.json({
      success: true,
      location,
      products: formattedProducts,
      total: formattedProducts.length,
      duration: `${duration}s`,
    })
  } catch (error: any) {
    const endTime = Date.now()
    const duration = ((endTime - startTime) / 1000).toFixed(2)
    
    console.error('\n' + '='.repeat(70))
    console.error('❌ SCRAPING FAILED!')
    console.error('='.repeat(70))
    console.error(`Error: ${error.message}`)
    console.error(`⏱️  Duration: ${duration}s`)
    console.error('='.repeat(70) + '\n')
    
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to scrape products',
      products: [],
    })
  }
})

/**
 * Format price with currency symbol
 */
function formatPrice(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 2,
    }).format(amount)
  } catch {
    return `${currency} ${amount.toFixed(2)}`
  }
}

export default router

