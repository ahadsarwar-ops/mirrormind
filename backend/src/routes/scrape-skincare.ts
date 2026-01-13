import { Router, Request, Response } from 'express'
import path from 'path'

const router = Router()

/**
 * GET /api/scrape-skincare
 * Scrapes skincare products from multiple retailers
 * Shows detailed logging in backend terminal
 */
router.get('/', async (req: Request, res: Response) => {
  const startTime = Date.now()
  
  try {
    console.log('\n' + '='.repeat(70))
    console.log('🛍️  SKINCARE PRODUCT SCRAPING REQUEST RECEIVED')
    console.log('='.repeat(70))
    console.log(`⏰ Started at: ${new Date().toLocaleString()}`)
    console.log(`📍 Request from: ${req.ip || 'unknown'}`)
    
    // Try to load scraper functions
    let scrapeProducts: any = null
    let getConfig: any = null
    
    try {
      // Try loading from frontend lib/scraper (if accessible)
      const scraperPath = path.join(__dirname, '../../../frontend/lib/scraper/scraper')
      const configPath = path.join(__dirname, '../../../frontend/lib/scraper/config')
      
      console.log(`   🔍 Trying to load scraper from: ${scraperPath}`)
      console.log(`   🔍 Trying to load config from: ${configPath}`)
      
      try {
        // Try with .ts extension first (for development)
        let scraperModule: any = null
        let configModule: any = null
        
        try {
          scraperModule = require(scraperPath + '.ts')
          configModule = require(configPath + '.ts')
        } catch (tsError) {
          // Try without extension (for compiled JS)
          try {
            scraperModule = require(scraperPath)
            configModule = require(configPath)
          } catch (jsError) {
            // Try with .js extension
            scraperModule = require(scraperPath + '.js')
            configModule = require(configPath + '.js')
          }
        }
        
        scrapeProducts = scraperModule.scrapeProducts
        getConfig = configModule.getConfig || configModule.sephoraConfig ? (retailer: string) => {
          const configs: any = {
            sephora: configModule.sephoraConfig,
            amazon: configModule.amazonConfig,
            daraz: configModule.darazConfig
          }
          return configs[retailer.toLowerCase()] || null
        } : null
        
        if (scrapeProducts && getConfig) {
          console.log('✅ Web scraper module loaded successfully from frontend')
        } else {
          throw new Error('Scraper functions not found in module')
        }
      } catch (frontendError: any) {
        // Try loading from backend if available
        console.log('⚠️  Frontend scraper not accessible:', frontendError.message)
        console.log('   Trying alternative methods...')
        
        // Use Puppeteer directly
        let puppeteer: any = null
        try {
          puppeteer = require('puppeteer')
          console.log('✅ Puppeteer loaded directly')
        } catch (puppeteerError) {
          console.error('❌ Puppeteer not found. Install with: npm install puppeteer')
          throw new Error('Puppeteer is required for web scraping')
        }
        
        // Simple scraping function using Puppeteer
        scrapeProducts = async (config: any, query: string, maxPages: number = 1) => {
          console.log(`\n🔍 [PUPPETEER] Starting scrape for ${config.name}`)
          console.log(`🌐 [PUPPETEER] Using Puppeteer browser automation`)
          console.log(`   Query: "${query}"`)
          console.log(`   URL: ${config.searchUrl}`)
          
          const browser = await puppeteer.launch({
            headless: true,
            args: [
              '--no-sandbox', 
              '--disable-setuid-sandbox',
              '--disable-blink-features=AutomationControlled',
              '--disable-features=IsolateOrigins,site-per-process'
            ]
          })
          
          try {
            const page = await browser.newPage()
            await page.setUserAgent(config.userAgent || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36')
            
            // Build proper search URL based on retailer
            let searchUrl = ''
            if (config.name === 'Sephora') {
              searchUrl = `${config.searchUrl}?keyword=${encodeURIComponent(query)}`
            } else if (config.name === 'Amazon') {
              searchUrl = `${config.searchUrl}?k=${encodeURIComponent(query)}`
            } else {
              searchUrl = `${config.searchUrl}?q=${encodeURIComponent(query)}`
            }
            
            console.log(`🌐 [PUPPETEER] Navigating to: ${searchUrl}`)
            
            await page.goto(searchUrl, { 
              waitUntil: 'networkidle2', 
              timeout: 60000 // Increased timeout
            })
            console.log(`✅ [PUPPETEER] Page loaded successfully`)
            
            console.log(`⏳ [PUPPETEER] Waiting for products to load...`)
            await new Promise(resolve => setTimeout(resolve, 5000)) // Increased wait time
            
            // Wait for product containers to appear
            try {
              await page.waitForSelector(config.selectors.productContainer, { timeout: 15000 })
              console.log(`   ✅ Product containers found`)
            } catch (waitError) {
              console.log(`   ⚠️  Product containers not found, trying to scrape anyway...`)
              // Take screenshot for debugging
              try {
                await page.screenshot({ path: `debug-${config.name.toLowerCase()}.png`, fullPage: true })
                console.log(`   📸 Screenshot saved: debug-${config.name.toLowerCase()}.png`)
              } catch (screenshotError) {
                // Ignore screenshot errors
              }
            }
            
            const products = await page.evaluate((selectors: any, retailer: string) => {
              const containers = document.querySelectorAll(selectors.productContainer || '[data-comp="ProductGridItem"]')
              console.log(`Found ${containers.length} product containers`)
              const results: any[] = []
              
              containers.forEach((container: any, index: number) => {
                try {
                  const titleEl = container.querySelector(selectors.title)
                  const priceEl = container.querySelector(selectors.price)
                  const linkEl = container.querySelector(selectors.link)
                  const imageEl = container.querySelector(selectors.image)
                  
                  const title = titleEl?.textContent?.trim() || ''
                  const price = priceEl?.textContent?.trim() || ''
                  const link = linkEl?.href || linkEl?.getAttribute('href') || ''
                  const imageUrl = imageEl?.src || imageEl?.getAttribute('data-src') || imageEl?.getAttribute('data-lazy-src') || ''
                  
                  if (title && link) {
                    results.push({
                      title,
                      price,
                      link: link.startsWith('http') ? link : (link.startsWith('/') ? `https://${retailer.toLowerCase() === 'daraz' ? 'www.daraz.pk' : retailer.toLowerCase() === 'sephora' ? 'www.sephora.com' : 'www.amazon.com'}${link}` : link),
                      imageUrl,
                      retailer,
                      scrapedAt: new Date().toISOString()
                    })
                  }
                } catch (err) {
                  console.error(`Error extracting product ${index}:`, err)
                }
              })
              
              return results
            }, config.selectors || {}, config.name)
            
            console.log(`   ✅ Scraped ${products.length} products from ${config.name}`)
            
            return products
          } finally {
            await browser.close()
          }
        }
        
        getConfig = (retailer: string) => {
          const configs: any = {
            sephora: {
              name: 'Sephora',
              baseUrl: 'https://www.sephora.com',
              searchUrl: 'https://www.sephora.com/search',
              selectors: {
                productContainer: '[data-comp="ProductGridItem"]',
                title: '[data-comp="ProductTile"] h3, [data-comp="ProductTile"] a[data-at="product_tile_name"]',
                price: '[data-comp="Price"] span, .css-1f35l9e',
                link: 'a[data-at="product_tile_link"]',
                image: 'img[data-comp="ProductTileImage"], img[data-at="product_tile_image"]'
              },
              userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            },
            amazon: {
              name: 'Amazon',
              baseUrl: 'https://www.amazon.com',
              searchUrl: 'https://www.amazon.com/s',
              selectors: {
                productContainer: '[data-component-type="s-search-result"]',
                title: 'h2 a span, h2 span',
                price: '.a-price-whole, .a-price .a-offscreen',
                link: 'h2 a',
                image: 'img.s-image'
              },
              userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            },
            daraz: {
              name: 'Daraz',
              baseUrl: 'https://www.daraz.pk',
              searchUrl: 'https://www.daraz.pk/catalog/',
              selectors: {
                productContainer: '.box--ujueT, [data-qa-locator="product-item"], .gridItem--Yd0sa',
                title: '.title--wFj93, .product-title, a[title]',
                price: '.price--NVB62, .price-current, .product-price',
                link: 'a[href*="/products/"], a[href*="/p/"]',
                image: 'img[src*="images.daraz"], .product-image img'
              },
              userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            },
            iherb: {
              name: 'iHerb',
              baseUrl: 'https://www.iherb.com',
              searchUrl: 'https://www.iherb.com/search',
              selectors: {
                productContainer: '.product-cell, .product-item, [data-product-id]',
                title: '.product-title, .product-title a, h3 a',
                price: '.product-price, .price, [class*="price"]',
                link: '.product-title a, h3 a, a[href*="/products/"]',
                image: '.product-image img, img[data-src], img[src*="iherb"]'
              },
              userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            },
            boots: {
              name: 'Boots',
              baseUrl: 'https://www.boots.com',
              searchUrl: 'https://www.boots.com/search',
              selectors: {
                productContainer: '.product-item, [data-product-id], .product-tile',
                title: '.product-name, .product-title, h3 a',
                price: '.product-price, .price, [class*="price"]',
                link: '.product-name a, h3 a, a[href*="/products/"]',
                image: '.product-image img, img[data-src], img[src*="boots"]'
              },
              userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            },
            lookfantastic: {
              name: 'Lookfantastic',
              baseUrl: 'https://www.lookfantastic.com',
              searchUrl: 'https://www.lookfantastic.com/search',
              selectors: {
                productContainer: '.productBlock, .product-item, [data-product-id]',
                title: '.productBlock_title, .product-title, h3 a',
                price: '.productBlock_price, .price, [class*="price"]',
                link: '.productBlock_title a, h3 a, a[href*="/products/"]',
                image: '.productBlock_image img, img[data-src], img[src*="lookfantastic"]'
              },
              userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            },
            dermstore: {
              name: 'Dermstore',
              baseUrl: 'https://www.dermstore.com',
              searchUrl: 'https://www.dermstore.com/search',
              selectors: {
                productContainer: '.product-tile, .product-item, [data-product-id]',
                title: '.product-name, .product-title, h3 a',
                price: '.product-price, .price, [class*="price"]',
                link: '.product-name a, h3 a, a[href*="/products/"]',
                image: '.product-image img, img[data-src], img[src*="dermstore"]'
              },
              userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            },
            ulta: {
              name: 'Ulta',
              baseUrl: 'https://www.ulta.com',
              searchUrl: 'https://www.ulta.com/search',
              selectors: {
                productContainer: '.product-item, [data-product-id], .product-tile',
                title: '.product-title, .product-name, h3 a',
                price: '.product-price, .price, [class*="price"]',
                link: '.product-title a, h3 a, a[href*="/products/"]',
                image: '.product-image img, img[data-src], img[src*="ulta"]'
              },
              userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
            }
          }
          
          return configs[retailer.toLowerCase()] || null
        }
      }
    } catch (scraperError: any) {
      console.error('❌ Failed to load scraper:', scraperError.message)
      return res.status(500).json({
        success: false,
        error: 'Web scraper not available',
        message: scraperError.message
      })
    }
    
    // Detect location
    console.log('\n📍 Detecting user location...')
    let location = { country: 'United States', currency: 'USD' }
    
    try {
      const forwarded = req.headers['x-forwarded-for']
      const ip = forwarded ? (Array.isArray(forwarded) ? forwarded[0] : forwarded.split(',')[0]) : req.ip || ''
      
      if (ip) {
        console.log(`   🔍 Checking IP: ${ip}`)
        const locationResponse = await fetch(`https://ipapi.co/${ip}/json/`)
        const locationData = await locationResponse.json()
        
        if (locationData.country_code && locationData.currency) {
          location = {
            country: locationData.country_name || locationData.country_code,
            currency: locationData.currency
          }
          console.log(`   ✅ Location detected: ${location.country} (${location.currency})`)
        } else {
          console.log(`   ⚠️  Using default location: ${location.country} (${location.currency})`)
        }
      }
    } catch (locationError: any) {
      console.log(`   ⚠️  Location detection failed: ${locationError.message}`)
      console.log(`   📍 Using default: ${location.country} (${location.currency})`)
    }
    
    // Scrape products
    console.log('\n🛍️  Starting product scraping...')
    const searchQueries = ['cleanser', 'moisturizer', 'serum', 'toner', 'sunscreen']
    const retailers: string[] = []
    
    // Add retailers based on location
    const countryLower = location.country.toLowerCase()
    
    if (countryLower.includes('united states') || countryLower.includes('usa') || !location.country) {
      retailers.push('sephora', 'ulta', 'dermstore', 'amazon', 'iherb')
      console.log('   🇺🇸 Adding US retailers: Sephora, Ulta, Dermstore, Amazon, iHerb')
    } else if (countryLower.includes('united kingdom') || countryLower.includes('uk')) {
      retailers.push('boots', 'lookfantastic', 'amazon', 'iherb')
      console.log('   🇬🇧 Adding UK retailers: Boots, Lookfantastic, Amazon, iHerb')
    } else if (countryLower.includes('pakistan') || countryLower.includes('india')) {
      retailers.push('daraz', 'amazon', 'iherb')
      console.log('   🌏 Adding regional retailers: Daraz, Amazon, iHerb')
    } else {
      // Default: Use international retailers
      retailers.push('amazon', 'iherb', 'lookfantastic', 'dermstore')
      console.log('   🌍 Adding international retailers: Amazon, iHerb, Lookfantastic, Dermstore')
    }
    
    const allProducts: any[] = []
    
    for (const retailerName of retailers) {
      try {
        const config = getConfig(retailerName)
        if (!config) {
          console.log(`   ⚠️  No config found for ${retailerName}, skipping...`)
          continue
        }
        
        const query = searchQueries[Math.floor(Math.random() * searchQueries.length)]
        console.log(`\n   🏪 Scraping ${config.name}...`)
        console.log(`      Query: "${query}"`)
        
        const products = await scrapeProducts(config, query, 1)
        const limitedProducts = products.slice(0, 3)
        allProducts.push(...limitedProducts)
        
        console.log(`      ✅ Found ${limitedProducts.length} products from ${config.name}`)
        
        // Delay between retailers
        await new Promise(resolve => setTimeout(resolve, 2000))
      } catch (retailerError: any) {
        console.error(`   ❌ Error scraping ${retailerName}:`, retailerError.message)
        continue
      }
    }
    
    // Convert prices
    console.log('\n💱 Converting prices to local currency...')
    const formattedProducts = []
    
    for (const product of allProducts.slice(0, 10)) {
      try {
        const priceStr = product.price || '0'
        const priceMatch = priceStr.match(/[\d,]+\.?\d*/)
        const originalPrice = priceMatch ? parseFloat(priceMatch[0].replace(/,/g, '')) : 0
        const originalCurrency = priceStr.includes('$') ? 'USD' : 
                                 priceStr.includes('Rs') || priceStr.includes('PKR') ? 'PKR' : 'USD'
        
        // Convert currency
        let convertedPrice = originalPrice
        if (originalCurrency !== location.currency) {
          try {
            const rateResponse = await fetch(`https://api.exchangerate-api.com/v4/latest/${originalCurrency}`)
            const rateData = await rateResponse.json()
            const rate = rateData.rates[location.currency] || 1
            convertedPrice = originalPrice * rate
            console.log(`   💵 ${originalCurrency} ${originalPrice.toFixed(2)} → ${location.currency} ${convertedPrice.toFixed(2)}`)
          } catch (convError) {
            console.log(`   ⚠️  Currency conversion failed, using original price`)
          }
        }
        
        const formattedPrice = new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: location.currency,
          minimumFractionDigits: 2
        }).format(convertedPrice)
        
        formattedProducts.push({
          name: product.title,
          description: `${product.title} - Available at ${product.retailer}`,
          price: formattedPrice,
          originalPrice: convertedPrice,
          currency: location.currency,
          imageUrl: product.imageUrl || '',
          productUrl: product.link,
          retailer: product.retailer
        })
      } catch (productError) {
        console.error(`   ❌ Error formatting product:`, productError)
      }
    }
    
    const endTime = Date.now()
    const duration = ((endTime - startTime) / 1000).toFixed(2)
    
    console.log('\n' + '='.repeat(70))
    console.log('✅ SCRAPING COMPLETE!')
    console.log('='.repeat(70))
    console.log(`📊 Total products scraped: ${formattedProducts.length}`)
    console.log(`📍 Location: ${location.country} (${location.currency})`)
    console.log(`⏱️  Duration: ${duration} seconds`)
    console.log(`⏰ Completed at: ${new Date().toLocaleString()}`)
    console.log('='.repeat(70) + '\n')
    
    res.json({
      success: true,
      location,
      products: formattedProducts,
      total: formattedProducts.length,
      duration: `${duration}s`
    })
    
  } catch (error: any) {
    const endTime = Date.now()
    const duration = ((endTime - startTime) / 1000).toFixed(2)
    
    console.error('\n' + '='.repeat(70))
    console.error('❌ SCRAPING FAILED!')
    console.error('='.repeat(70))
    console.error(`Error: ${error.message}`)
    console.error(`Stack: ${error.stack}`)
    console.error(`⏱️  Duration: ${duration} seconds`)
    console.error('='.repeat(70) + '\n')
    
    res.status(500).json({
      success: false,
      error: error.message || 'Failed to scrape products',
      products: []
    })
  }
})

export default router

