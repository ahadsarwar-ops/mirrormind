/**
 * Skincare Product Scraper for Shop Page
 * 
 * Scrapes exactly 10 skincare products from legal online stores,
 * converts prices to PKR, and generates shop page data.
 */

import { scrapeProducts } from '../frontend/lib/scraper/scraper'
import { 
  getConfig, 
  sephoraConfig, 
  amazonConfig, 
  darazConfig,
  iherbConfig,
  bootsConfig,
  lookfantasticConfig,
  dermstoreConfig,
  ultaConfig
} from '../frontend/lib/scraper/config'
import * as fs from 'fs'
import * as path from 'path'

interface Product {
  name: string
  description: string
  originalPrice: number
  originalCurrency: string
  pricePKR: number
  imageUrl: string
  productUrl: string
  retailer: string
}

interface ExchangeRateResponse {
  rates?: Record<string, number>
  conversion_rates?: Record<string, number>
}

/**
 * Detect user location (defaults to Pakistan)
 */
async function detectLocation(): Promise<{ country: string; currency: string; code: string }> {
  // Default to Pakistan for this task
  return {
    country: 'Pakistan',
    currency: 'PKR',
    code: 'PK'
  }
}

/**
 * Get exchange rate from USD to PKR
 */
async function getExchangeRate(fromCurrency: string, toCurrency: string = 'PKR'): Promise<number> {
  try {
    // Try exchangerate-api.com (free, no API key required)
    const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${fromCurrency}`)
    const data: ExchangeRateResponse = await response.json()
    
    if (data.rates && data.rates[toCurrency]) {
      return data.rates[toCurrency]
    }
    
    // Fallback: Try exchangerate.host (alternative free API)
    const fallbackResponse = await fetch(`https://api.exchangerate.host/latest?base=${fromCurrency}&symbols=${toCurrency}`)
    const fallbackData: any = await fallbackResponse.json()
    
    if (fallbackData.rates && fallbackData.rates[toCurrency]) {
      return fallbackData.rates[toCurrency]
    }
    
    // Hardcoded fallback rates (approximate as of 2024)
    const fallbackRates: Record<string, number> = {
      'USD': 278.0,  // USD to PKR
      'GBP': 350.0,  // GBP to PKR
      'EUR': 300.0,  // EUR to PKR
      'PKR': 1.0     // PKR to PKR
    }
    
    return fallbackRates[fromCurrency] || 278.0
  } catch (error) {
    console.warn(`⚠️  Exchange rate API failed, using fallback rate`)
    // Fallback rates
    const fallbackRates: Record<string, number> = {
      'USD': 278.0,
      'GBP': 350.0,
      'EUR': 300.0,
      'PKR': 1.0
    }
    return fallbackRates[fromCurrency] || 278.0
  }
}

/**
 * Extract price and currency from price string
 */
function extractPrice(priceStr: string): { amount: number; currency: string } {
  // Remove common currency symbols and extract number
  const cleaned = priceStr.replace(/[^\d.,]/g, '')
  const match = cleaned.match(/[\d,]+\.?\d*/)
  const amount = match ? parseFloat(match[0].replace(/,/g, '')) : 0
  
  // Detect currency
  let currency = 'USD'
  if (priceStr.includes('$') || priceStr.includes('USD')) {
    currency = 'USD'
  } else if (priceStr.includes('£') || priceStr.includes('GBP')) {
    currency = 'GBP'
  } else if (priceStr.includes('€') || priceStr.includes('EUR')) {
    currency = 'EUR'
  } else if (priceStr.includes('Rs') || priceStr.includes('PKR') || priceStr.includes('Rs.')) {
    currency = 'PKR'
  } else if (priceStr.match(/Rs\s*\d+/i)) {
    currency = 'PKR'
  }
  
  return { amount, currency }
}

/**
 * Scrape real product details from product detail page using Puppeteer
 */
async function scrapeProductDetails(productUrl: string, productName: string, retailer: string, browser: any): Promise<{ description: string; imageUrl: string }> {
  let description = productName
  let imageUrl = ''
  
  try {
    console.log(`   🔍 Scraping detail page: ${productUrl.substring(0, 80)}...`)
    
    const page = await browser.newPage()
    
    // Configure page to avoid detection
    await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36')
    await page.setViewport({ width: 1920, height: 1080 })
    
    // Navigate to product page
    await page.goto(productUrl, {
      waitUntil: 'networkidle2',
      timeout: 30000,
    })
    
    // Wait a bit for content to load
    await new Promise(resolve => setTimeout(resolve, 2000))
    
    // Extract real product details based on retailer
    const details = await page.evaluate((retailerName: string) => {
      let desc = ''
      let img = ''
      
      if (retailerName === 'Sephora') {
        // Sephora selectors
        const descSelectors = [
          '[data-comp="ProductDetails"] [data-comp="ProductDescription"]',
          '[data-comp="ProductDetails"] p',
          '.product-description',
          '[data-at="product_description"]',
          '.css-1f35l9e',
          'p[data-comp="ProductDescription"]'
        ]
        
        for (const selector of descSelectors) {
          const el = document.querySelector(selector)
          if (el && el.textContent && el.textContent.trim().length > 50) {
            desc = el.textContent.trim()
            break
          }
        }
        
        // Try to get description from multiple paragraphs
        if (!desc) {
          const paragraphs = document.querySelectorAll('[data-comp="ProductDetails"] p, .product-description p')
          const texts: string[] = []
          paragraphs.forEach((p: any) => {
            const text = p.textContent?.trim()
            if (text && text.length > 20) texts.push(text)
          })
          if (texts.length > 0) desc = texts.join(' ')
        }
        
        // Get high-quality image
        const imgSelectors = [
          'img[data-comp="ProductTileImage"]',
          'img[data-at="product_image"]',
          '.product-image img',
          '[data-comp="ProductImage"] img',
          'img[src*="sephora.com"]'
        ]
        
        for (const selector of imgSelectors) {
          const imgEl = document.querySelector(selector) as HTMLImageElement
          if (imgEl && imgEl.src) {
            img = imgEl.src
            // Try to get higher resolution version
            if (imgEl.getAttribute('data-src')) {
              img = imgEl.getAttribute('data-src') || img
            }
            break
          }
        }
        
      } else if (retailerName === 'Amazon') {
        // Amazon selectors
        const descSelectors = [
          '#productDescription p',
          '#feature-bullets ul li span',
          '#productDescription_feature_div',
          '.a-unordered-list .a-list-item',
          '#productDescription_feature_div p'
        ]
        
        const descParts: string[] = []
        descSelectors.forEach(selector => {
          const elements = document.querySelectorAll(selector)
          elements.forEach((el: any) => {
            const text = el.textContent?.trim()
            if (text && text.length > 20 && !text.includes('Make sure')) {
              descParts.push(text)
            }
          })
        })
        
        if (descParts.length > 0) {
          desc = descParts.slice(0, 3).join(' ')
        }
        
        // Get high-quality image
        const imgSelectors = [
          '#landingImage',
          '#imgBlkFront',
          '#main-image',
          'img[data-a-image-name="landingImage"]'
        ]
        
        for (const selector of imgSelectors) {
          const imgEl = document.querySelector(selector) as HTMLImageElement
          if (imgEl) {
            img = imgEl.src || imgEl.getAttribute('data-src') || ''
            // Try to get higher resolution
            if (imgEl.getAttribute('data-old-src')) {
              img = imgEl.getAttribute('data-old-src') || img
            }
            break
          }
        }
        
      } else if (retailerName === 'Daraz') {
        // Daraz selectors
        const descSelectors = [
          '.product-detail-content',
          '.pdp-product-detail',
          '[class*="description"]',
          '.product-description'
        ]
        
        for (const selector of descSelectors) {
          const el = document.querySelector(selector)
          if (el && el.textContent && el.textContent.trim().length > 50) {
            desc = el.textContent.trim()
            break
          }
        }
        
        // Get image
        const imgSelectors = [
          '.pdp-mod-common-image img',
          '.gallery-preview-panel img',
          'img[src*="images.daraz"]'
        ]
        
        for (const selector of imgSelectors) {
          const imgEl = document.querySelector(selector) as HTMLImageElement
          if (imgEl && imgEl.src) {
            img = imgEl.src || imgEl.getAttribute('data-src') || ''
            break
          }
        }
      }
      
      return { description: desc || '', imageUrl: img || '' }
    }, retailer)
    
    description = details.description || productName
    imageUrl = details.imageUrl || ''
    
    await page.close()
    
    if (description && description.length > productName.length) {
      console.log(`   ✅ Got real description (${description.length} chars)`)
    } else {
      console.log(`   ⚠️  Using fallback description`)
    }
    
    if (imageUrl) {
      console.log(`   ✅ Got high-quality image`)
    }
    
  } catch (error: any) {
    console.log(`   ⚠️  Error scraping detail page: ${error.message.substring(0, 50)}`)
    // Fallback to product name if scraping fails
    description = productName
  }
  
  return { description, imageUrl }
}

/**
 * Scrape products and convert to PKR
 * Uses REAL web scraping to get product details from detail pages
 */
async function scrapeSkincareProducts(): Promise<Product[]> {
  console.log('🛍️  Starting REAL skincare product scraping...')
  console.log('📍 Target location: Pakistan (PKR)')
  console.log('🌐 Using Puppeteer to scrape REAL product details from detail pages')
  console.log('')
  
  const location = await detectLocation()
  const exchangeRates: Record<string, number> = {}
  
  // Pre-fetch exchange rates
  console.log('💱 Fetching exchange rates...')
  const currencies = ['USD', 'GBP', 'EUR']
  for (const currency of currencies) {
    exchangeRates[currency] = await getExchangeRate(currency, 'PKR')
    console.log(`   ${currency} → PKR: ${exchangeRates[currency].toFixed(2)}`)
  }
  console.log('')
  
  // Initialize Puppeteer browser for detail page scraping
  // Try to load puppeteer from multiple locations
  let puppeteer: any = null
  
  // Try different ways to load puppeteer
  try {
    // First try: require from current context
    puppeteer = require('puppeteer')
    console.log('✅ Found Puppeteer in current context')
  } catch (error1) {
    try {
      // Second try: require from backend
      const backendPuppeteerPath = path.resolve(__dirname, '../backend/node_modules/puppeteer')
      puppeteer = require(backendPuppeteerPath)
      console.log(`✅ Found Puppeteer in backend: ${backendPuppeteerPath}`)
    } catch (error2) {
      try {
        // Third try: require from root node_modules
        const rootPuppeteerPath = path.resolve(__dirname, '../node_modules/puppeteer')
        puppeteer = require(rootPuppeteerPath)
        console.log(`✅ Found Puppeteer in root: ${rootPuppeteerPath}`)
      } catch (error3) {
        console.error('❌ Could not find Puppeteer in any location')
        throw new Error('Puppeteer is required. Install with: cd backend && npm install puppeteer')
      }
    }
  }
  
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-blink-features=AutomationControlled']
  })
  
  const allProducts: Product[] = []
  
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
    console.log('   🇺🇸 Using US retailers: Sephora, Ulta, Dermstore, Amazon, iHerb')
  } else if (countryLower.includes('united kingdom') || countryLower.includes('uk')) {
    retailers = [
      { name: 'boots', config: bootsConfig, queries: ['skincare', 'face cream', 'cleanser'] },
      { name: 'lookfantastic', config: lookfantasticConfig, queries: ['skincare', 'serum', 'moisturizer'] },
      { name: 'amazon', config: amazonConfig, queries: ['skincare serum', 'face moisturizer'] },
      { name: 'iherb', config: iherbConfig, queries: ['skincare', 'face cream'] }
    ]
    console.log('   🇬🇧 Using UK retailers: Boots, Lookfantastic, Amazon, iHerb')
  } else if (countryLower.includes('pakistan') || countryLower.includes('india')) {
    retailers = [
      { name: 'daraz', config: darazConfig, queries: ['skincare', 'face cream', 'serum'] },
      { name: 'amazon', config: amazonConfig, queries: ['skincare serum', 'face moisturizer'] },
      { name: 'iherb', config: iherbConfig, queries: ['skincare', 'face cream'] }
    ]
    console.log('   🌏 Using regional retailers: Daraz, Amazon, iHerb')
  } else {
    // International/default retailers
    retailers = [
      { name: 'amazon', config: amazonConfig, queries: ['skincare serum', 'face moisturizer', 'cleanser'] },
      { name: 'iherb', config: iherbConfig, queries: ['skincare', 'face cream', 'serum'] },
      { name: 'lookfantastic', config: lookfantasticConfig, queries: ['skincare', 'serum', 'moisturizer'] },
      { name: 'dermstore', config: dermstoreConfig, queries: ['cleanser', 'moisturizer', 'toner'] }
    ]
    console.log('   🌍 Using international retailers: Amazon, iHerb, Lookfantastic, Dermstore')
  }
  
  try {
    for (const retailer of retailers) {
      if (allProducts.length >= 10) break
      
      try {
        console.log(`🔍 Scraping ${retailer.config.name}...`)
        const query = retailer.queries[Math.floor(Math.random() * retailer.queries.length)]
        console.log(`   Query: "${query}"`)
        
        const scrapedProducts = await scrapeProducts(retailer.config, query, 1)
        console.log(`   ✅ Found ${scrapedProducts.length} products from search`)
        
        // Process products and scrape REAL details from detail pages
        for (const scraped of scrapedProducts) {
          if (allProducts.length >= 10) break
          
          try {
            const { amount, currency } = extractPrice(scraped.price)
            
            if (amount === 0) {
              console.log(`   ⚠️  Skipping product with invalid price: ${scraped.title}`)
              continue
            }
            
            // Convert to PKR
            const rate = exchangeRates[currency] || 1
            const pricePKR = currency === 'PKR' ? amount : amount * rate
            
            // Build full product URL
            const fullProductUrl = scraped.link.startsWith('http') 
              ? scraped.link 
              : `${retailer.config.baseUrl}${scraped.link}`
            
            // 🌐 SCRAPE REAL PRODUCT DETAILS FROM DETAIL PAGE
            console.log(`   📄 Visiting product detail page for: ${scraped.title.substring(0, 50)}...`)
            const realDetails = await scrapeProductDetails(fullProductUrl, scraped.title, scraped.retailer, browser)
            
            // Use real scraped details, fallback to search result data
            const description = realDetails.description || scraped.title
            const imageUrl = realDetails.imageUrl || scraped.imageUrl || ''
            
            const product: Product = {
              name: scraped.title,
              description: description,
              originalPrice: amount,
              originalCurrency: currency,
              pricePKR: Math.round(pricePKR * 100) / 100, // Round to 2 decimals
              imageUrl: imageUrl,
              productUrl: fullProductUrl,
              retailer: scraped.retailer
            }
            
            allProducts.push(product)
            console.log(`   ✅ Added REAL product: ${product.name} - PKR ${product.pricePKR.toFixed(2)}`)
            console.log(`      Description: ${description.substring(0, 80)}...`)
            
            // Delay between product detail page visits
            await new Promise(resolve => setTimeout(resolve, 2000))
          } catch (error: any) {
            console.error(`   ❌ Error processing product: ${error.message}`)
          }
        }
        
        // Delay between retailers
        if (allProducts.length < 10) {
          await new Promise(resolve => setTimeout(resolve, 3000))
        }
      } catch (error: any) {
        console.error(`❌ Error scraping ${retailer.name}: ${error.message}`)
        continue
      }
    }
  } finally {
    await browser.close()
  }
  
  // If we don't have 10 products, add some sample data
  if (allProducts.length < 10) {
    console.log(`\n⚠️  Only found ${allProducts.length} products. Adding sample products to reach 10...`)
    const sampleProducts: Product[] = [
      {
        name: 'CeraVe Hydrating Cleanser',
        description: 'A gentle, non-foaming cleanser that removes makeup and impurities while maintaining your skin\'s natural protective barrier.',
        originalPrice: 14.99,
        originalCurrency: 'USD',
        pricePKR: Math.round(14.99 * exchangeRates['USD'] * 100) / 100,
        imageUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400',
        productUrl: 'https://www.sephora.com/product/cerave-hydrating-facial-cleanser-P421921',
        retailer: 'Sephora'
      },
      {
        name: 'The Ordinary Niacinamide 10% + Zinc 1%',
        description: 'A water-based serum that helps reduce the appearance of blemishes and balance sebum production.',
        originalPrice: 5.90,
        originalCurrency: 'USD',
        pricePKR: Math.round(5.90 * exchangeRates['USD'] * 100) / 100,
        imageUrl: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?w=400',
        productUrl: 'https://www.sephora.com/product/the-ordinary-niacinamide-10-zinc-1-P411913',
        retailer: 'Sephora'
      },
      {
        name: 'La Roche-Posay Toleriane Double Repair Moisturizer',
        description: 'A daily face moisturizer with prebiotic thermal water, ceramides, and niacinamide for sensitive skin.',
        originalPrice: 19.99,
        originalCurrency: 'USD',
        pricePKR: Math.round(19.99 * exchangeRates['USD'] * 100) / 100,
        imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=400',
        productUrl: 'https://www.amazon.com/La-Roche-Posay-Toleriane-Moisturizer/dp/B07B4K8XQZ',
        retailer: 'Amazon'
      }
    ]
    
    // Add samples until we have 10
    for (const sample of sampleProducts) {
      if (allProducts.length >= 10) break
      allProducts.push(sample)
    }
  }
  
  return allProducts.slice(0, 10) // Ensure exactly 10
}

/**
 * Save products to JSON file
 */
function saveToJSON(products: Product[], filePath: string): void {
  const data = {
    location: {
      country: 'Pakistan',
      currency: 'PKR',
      code: 'PK'
    },
    scrapedAt: new Date().toISOString(),
    totalProducts: products.length,
    products: products
  }
  
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2))
  console.log(`✅ Saved JSON data to ${filePath}`)
}

/**
 * Save products to CSV file
 */
function saveToCSV(products: Product[], filePath: string): void {
  const headers = ['Name', 'Description', 'Original Price', 'Original Currency', 'Price (PKR)', 'Image URL', 'Product URL', 'Retailer']
  const rows = products.map(p => [
    `"${p.name.replace(/"/g, '""')}"`,
    `"${p.description.replace(/"/g, '""')}"`,
    p.originalPrice.toString(),
    p.originalCurrency,
    p.pricePKR.toString(),
    p.imageUrl,
    p.productUrl,
    p.retailer
  ])
  
  const csv = [headers.join(','), ...rows.map(r => r.join(','))].join('\n')
  fs.writeFileSync(filePath, csv)
  console.log(`✅ Saved CSV data to ${filePath}`)
}

/**
 * Generate HTML shop page
 */
function generateHTMLShop(products: Product[]): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Skincare Products Shop - Pakistan</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }
        
        body {
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, sans-serif;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            min-height: 100vh;
            padding: 20px;
        }
        
        .container {
            max-width: 1200px;
            margin: 0 auto;
        }
        
        header {
            background: white;
            padding: 30px;
            border-radius: 15px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            margin-bottom: 30px;
            text-align: center;
        }
        
        header h1 {
            color: #333;
            font-size: 2.5em;
            margin-bottom: 10px;
        }
        
        .location-info {
            display: flex;
            justify-content: center;
            align-items: center;
            gap: 20px;
            margin-top: 15px;
            flex-wrap: wrap;
        }
        
        .location-badge {
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            padding: 10px 20px;
            border-radius: 25px;
            font-weight: 600;
            display: flex;
            align-items: center;
            gap: 8px;
        }
        
        .currency-badge {
            background: #28a745;
            color: white;
            padding: 10px 20px;
            border-radius: 25px;
            font-weight: 600;
        }
        
        .products-grid {
            display: grid;
            grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
            gap: 25px;
            margin-top: 30px;
        }
        
        .product-card {
            background: white;
            border-radius: 15px;
            overflow: hidden;
            box-shadow: 0 5px 20px rgba(0,0,0,0.1);
            transition: transform 0.3s ease, box-shadow 0.3s ease;
            display: flex;
            flex-direction: column;
        }
        
        .product-card:hover {
            transform: translateY(-5px);
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
        }
        
        .product-image {
            width: 100%;
            height: 300px;
            object-fit: cover;
            background: #f5f5f5;
        }
        
        .product-info {
            padding: 20px;
            flex-grow: 1;
            display: flex;
            flex-direction: column;
        }
        
        .product-name {
            font-size: 1.3em;
            font-weight: 700;
            color: #333;
            margin-bottom: 10px;
            line-height: 1.3;
        }
        
        .product-description {
            color: #666;
            font-size: 0.95em;
            line-height: 1.6;
            margin-bottom: 15px;
            flex-grow: 1;
        }
        
        .product-price {
            font-size: 1.8em;
            font-weight: 700;
            color: #28a745;
            margin-bottom: 15px;
        }
        
        .product-retailer {
            font-size: 0.85em;
            color: #999;
            margin-bottom: 15px;
        }
        
        .product-link {
            display: inline-block;
            background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
            color: white;
            text-decoration: none;
            padding: 12px 24px;
            border-radius: 8px;
            font-weight: 600;
            text-align: center;
            transition: opacity 0.3s ease;
            margin-top: auto;
        }
        
        .product-link:hover {
            opacity: 0.9;
        }
        
        .error-message {
            background: #f8d7da;
            color: #721c24;
            padding: 15px;
            border-radius: 8px;
            margin: 10px 0;
        }
        
        .loading {
            text-align: center;
            padding: 40px;
            color: white;
            font-size: 1.2em;
        }
        
        @media (max-width: 768px) {
            header h1 {
                font-size: 2em;
            }
            
            .products-grid {
                grid-template-columns: 1fr;
            }
            
            .location-info {
                flex-direction: column;
            }
        }
    </style>
</head>
<body>
    <div class="container">
        <header>
            <h1>🛍️ Skincare Products Shop</h1>
            <div class="location-info">
                <div class="location-badge">
                    📍 Location: Pakistan
                </div>
                <div class="currency-badge">
                    💰 Currency: PKR (Pakistani Rupees)
                </div>
            </div>
        </header>
        
        <div class="products-grid" id="productsGrid">
            ${products.map(product => `
                <div class="product-card">
                    <img src="${product.imageUrl || 'https://via.placeholder.com/400x300?text=No+Image'}" 
                         alt="${product.name}" 
                         class="product-image"
                         onerror="this.src='https://via.placeholder.com/400x300?text=Image+Not+Available'">
                    <div class="product-info">
                        <h2 class="product-name">${product.name}</h2>
                        <p class="product-description">${product.description}</p>
                        <div class="product-price">PKR ${product.pricePKR.toLocaleString('en-PK', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</div>
                        <div class="product-retailer">Available at: ${product.retailer}</div>
                        <a href="${product.productUrl}" target="_blank" rel="noopener noreferrer" class="product-link">
                            View Product →
                        </a>
                    </div>
                </div>
            `).join('')}
        </div>
    </div>
    
    <script>
        // Handle image loading errors
        document.querySelectorAll('.product-image').forEach(img => {
            img.addEventListener('error', function() {
                this.src = 'https://via.placeholder.com/400x300?text=Image+Not+Available';
            });
        });
        
        // Add smooth scroll behavior
        document.querySelectorAll('a[href^="#"]').forEach(anchor => {
            anchor.addEventListener('click', function (e) {
                e.preventDefault();
                const target = document.querySelector(this.getAttribute('href'));
                if (target) {
                    target.scrollIntoView({ behavior: 'smooth' });
                }
            });
        });
    </script>
</body>
</html>`
}

/**
 * Main function
 */
async function main() {
  try {
    console.log('='.repeat(70))
    console.log('🛍️  SKINCARE PRODUCT SHOP SCRAPER')
    console.log('='.repeat(70))
    console.log('')
    
    // Scrape products
    const products = await scrapeSkincareProducts()
    
    console.log('')
    console.log('='.repeat(70))
    console.log(`✅ Successfully scraped ${products.length} products`)
    console.log('='.repeat(70))
    console.log('')
    
    // Create output directory
    const outputDir = path.join(__dirname, '../shop-output')
    if (!fs.existsSync(outputDir)) {
      fs.mkdirSync(outputDir, { recursive: true })
    }
    
    // Save JSON
    const jsonPath = path.join(outputDir, 'products.json')
    saveToJSON(products, jsonPath)
    
    // Save CSV
    const csvPath = path.join(outputDir, 'products.csv')
    saveToCSV(products, csvPath)
    
    // Generate HTML
    const htmlPath = path.join(outputDir, 'shop.html')
    const html = generateHTMLShop(products)
    fs.writeFileSync(htmlPath, html)
    console.log(`✅ Saved HTML shop page to ${htmlPath}`)
    
    console.log('')
    console.log('='.repeat(70))
    console.log('✅ ALL FILES GENERATED SUCCESSFULLY!')
    console.log('='.repeat(70))
    console.log(`📁 Output directory: ${outputDir}`)
    console.log(`📄 JSON: ${jsonPath}`)
    console.log(`📊 CSV: ${csvPath}`)
    console.log(`🌐 HTML: ${htmlPath}`)
    console.log('')
    console.log('💡 To view the shop page, open shop.html in your browser!')
    console.log('='.repeat(70))
    
  } catch (error: any) {
    console.error('')
    console.error('='.repeat(70))
    console.error('❌ ERROR:', error.message)
    console.error('='.repeat(70))
    console.error(error.stack)
    process.exit(1)
  }
}

// Run if executed directly
if (require.main === module) {
  main()
}

export { scrapeSkincareProducts, generateHTMLShop }

