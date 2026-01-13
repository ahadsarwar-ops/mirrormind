import { NextRequest, NextResponse } from 'next/server'
import * as path from 'path'

// Backend API URL - change this if your backend runs on a different port
const BACKEND_URL = process.env.BACKEND_URL || process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001'

/**
 * Scrape skincare products from multiple retailers
 * Tries to use backend API first, falls back to direct scraping if backend is unavailable
 */
export async function GET(request: NextRequest) {
  try {
    console.log('🔄 Frontend API: Attempting to scrape products...')
    
    // Try backend first
    try {
      const backendUrl = `${BACKEND_URL}/api/scrape-skincare`
      const forwarded = request.headers.get('x-forwarded-for')
      const ip = forwarded ? forwarded.split(',')[0] : request.headers.get('x-real-ip') || ''
      
      console.log('   Trying backend API:', backendUrl)
      
      const backendResponse = await fetch(backendUrl, {
        method: 'GET',
        headers: {
          'x-forwarded-for': ip,
          'x-real-ip': ip,
          'user-agent': request.headers.get('user-agent') || '',
        },
        signal: AbortSignal.timeout(5000), // 5 second timeout
      })
      
      if (backendResponse.ok) {
        const data = await backendResponse.json()
        console.log('✅ Frontend API: Received response from backend')
        console.log(`   Products: ${data.products?.length || 0}`)
        return NextResponse.json(data)
      }
    } catch (backendError: any) {
      console.log('⚠️  Backend API unavailable, trying direct scraping...')
      console.log('   Error:', backendError.message)
    }
    
    // Fallback: Direct scraping using the scraper script
    console.log('🌐 Using direct web scraping...')
    
    // Import scraper functions
    let scrapeProducts: any = null
    let sephoraConfig: any = null
    let amazonConfig: any = null
    let darazConfig: any = null
    
    try {
      const scraperModule = await import('../../../lib/scraper/scraper')
      const configModule = await import('../../../lib/scraper/config')
      scrapeProducts = scraperModule.scrapeProducts
      sephoraConfig = configModule.sephoraConfig
      amazonConfig = configModule.amazonConfig
      darazConfig = configModule.darazConfig
    } catch (importError: any) {
      throw new Error(`Failed to load scraper modules: ${importError.message}. Make sure Puppeteer is installed in backend.`)
    }
    
    // Detect location
    const forwarded = request.headers.get('x-forwarded-for')
    const ip = forwarded ? forwarded.split(',')[0] : request.headers.get('x-real-ip') || ''
    
    let location = { country: 'Pakistan', currency: 'PKR' }
    try {
      if (ip) {
        const locationResponse = await fetch(`https://ipapi.co/${ip}/json/`)
        const locationData = await locationResponse.json()
        if (locationData.country_code && locationData.currency) {
          location = {
            country: locationData.country_name || locationData.country_code,
            currency: locationData.currency
          }
        }
      }
    } catch (locationError) {
      console.log('⚠️  Location detection failed, using default: Pakistan (PKR)')
    }
    
    // Get exchange rates
    const exchangeRates: Record<string, number> = {}
    const currencies = ['USD', 'GBP', 'EUR']
    for (const currency of currencies) {
      try {
        const rateResponse = await fetch(`https://api.exchangerate-api.com/v4/latest/${currency}`)
        const rateData = await rateResponse.json()
        exchangeRates[currency] = rateData.rates[location.currency] || 278.0
      } catch (error) {
        exchangeRates[currency] = 278.0 // Fallback
      }
    }
    
    // Scrape products
    const allProducts: any[] = []
    
    // Import all retailer configs
    const { 
      sephoraConfig, 
      amazonConfig, 
      darazConfig,
      iherbConfig,
      bootsConfig,
      lookfantasticConfig,
      dermstoreConfig,
      ultaConfig
    } = await import('../../../lib/scraper/config')
    
    // Determine retailers based on location
    const countryLower = location.country.toLowerCase()
    let retailers: Array<{ name: string; config: any; queries: string[] }> = []
    
    if (countryLower.includes('united states') || countryLower.includes('usa')) {
      retailers = [
        { name: 'sephora', config: sephoraConfig, queries: ['cleanser', 'moisturizer', 'serum'] },
        { name: 'ulta', config: ultaConfig, queries: ['skincare', 'face cream', 'serum'] },
        { name: 'dermstore', config: dermstoreConfig, queries: ['cleanser', 'moisturizer', 'toner'] },
        { name: 'amazon', config: amazonConfig, queries: ['skincare serum', 'face moisturizer'] },
        { name: 'iherb', config: iherbConfig, queries: ['skincare', 'face cream', 'serum'] }
      ]
    } else if (countryLower.includes('united kingdom') || countryLower.includes('uk')) {
      retailers = [
        { name: 'boots', config: bootsConfig, queries: ['skincare', 'face cream', 'cleanser'] },
        { name: 'lookfantastic', config: lookfantasticConfig, queries: ['skincare', 'serum', 'moisturizer'] },
        { name: 'amazon', config: amazonConfig, queries: ['skincare serum', 'face moisturizer'] },
        { name: 'iherb', config: iherbConfig, queries: ['skincare', 'face cream'] }
      ]
    } else if (countryLower.includes('pakistan') || countryLower.includes('india')) {
      retailers = [
        { name: 'daraz', config: darazConfig, queries: ['skincare', 'face cream', 'serum'] },
        { name: 'amazon', config: amazonConfig, queries: ['skincare serum', 'face moisturizer'] },
        { name: 'iherb', config: iherbConfig, queries: ['skincare', 'face cream'] }
      ]
    } else {
      // International/default retailers
      retailers = [
        { name: 'amazon', config: amazonConfig, queries: ['skincare serum', 'face moisturizer', 'cleanser'] },
        { name: 'iherb', config: iherbConfig, queries: ['skincare', 'face cream', 'serum'] },
        { name: 'lookfantastic', config: lookfantasticConfig, queries: ['skincare', 'serum', 'moisturizer'] },
        { name: 'dermstore', config: dermstoreConfig, queries: ['cleanser', 'moisturizer', 'toner'] }
      ]
    }
    
    for (const retailer of retailers) {
      if (allProducts.length >= 10) break
      
      try {
        const query = retailer.queries[Math.floor(Math.random() * retailer.queries.length)]
        const scrapedProducts = await scrapeProducts(retailer.config, query, 1)
        
        for (const scraped of scrapedProducts.slice(0, 4)) {
          if (allProducts.length >= 10) break
          
          const priceStr = scraped.price || '0'
          const priceMatch = priceStr.match(/[\d,]+\.?\d*/)
          const originalPrice = priceMatch ? parseFloat(priceMatch[0].replace(/,/g, '')) : 0
          
          if (originalPrice === 0) continue
          
          const originalCurrency = priceStr.includes('$') ? 'USD' : 
                                   priceStr.includes('£') ? 'GBP' : 
                                   priceStr.includes('€') ? 'EUR' : 
                                   priceStr.includes('Rs') || priceStr.includes('PKR') ? 'PKR' : 'USD'
          
          const rate = exchangeRates[originalCurrency] || 1
          const convertedPrice = originalCurrency === location.currency ? originalPrice : originalPrice * rate
          
          const formattedPrice = new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: location.currency,
            minimumFractionDigits: 2
          }).format(convertedPrice)
          
          allProducts.push({
            name: scraped.title,
            description: `${scraped.title} - Available at ${scraped.retailer}`,
            price: formattedPrice,
            originalPrice: convertedPrice,
            currency: location.currency,
            imageUrl: scraped.imageUrl || '',
            productUrl: scraped.link.startsWith('http') ? scraped.link : `${retailer.config.baseUrl}${scraped.link}`,
            retailer: scraped.retailer
          })
        }
      } catch (error: any) {
        console.error(`❌ Error scraping ${retailer.name}:`, error.message)
        continue
      }
    }
    
    console.log(`✅ Scraped ${allProducts.length} products directly`)
    
    return NextResponse.json({
      success: true,
      location,
      products: allProducts.slice(0, 10),
      total: Math.min(allProducts.length, 10)
    })

  } catch (error: any) {
    console.error('❌ Frontend API error:', error)
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to scrape products',
        message: 'Make sure Puppeteer is installed: cd backend && npm install puppeteer',
        products: [],
      },
      { status: 500 }
    )
  }
}
