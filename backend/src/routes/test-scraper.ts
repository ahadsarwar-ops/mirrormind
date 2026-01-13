import { Router, Request, Response } from 'express'

const router = Router()

/**
 * GET /api/test-scraper
 * Test endpoint that ONLY uses web scraping to fetch real products
 * No Sephora API, no Gemini AI, no database fallback
 */
router.get('/', async (req: Request, res: Response) => {
  try {
    console.log('\n🧪 TEST SCRAPER: Web Scraping Only Mode')
    console.log('   This endpoint ONLY uses web scraping - no fallbacks')
    
    const { skinType = 'normal', concerns = '', metrics = '{}' } = req.query
    
    // Parse concerns and metrics
    const concernsArray = concerns ? (typeof concerns === 'string' ? concerns.split(',') : []) : []
    const metricsObj = metrics ? (typeof metrics === 'string' ? JSON.parse(metrics) : metrics) : {}
    
    // Import web scraping function
    let fetchRealProductsFromWebsites: any = null
    
    try {
      // Import the function from productRecommendations
      const productRecModule = require('../utils/productRecommendations')
      // We need to make fetchRealProductsFromWebsites accessible
      // Since it's not exported, we'll recreate the logic here
      
      // Use Puppeteer directly (no need for scraper module)
      let puppeteer: any = null
      
      try {
        // Try to load puppeteer from backend node_modules first, then root
        try {
          puppeteer = require('puppeteer')
        } catch (e) {
          // Try from parent directory (root)
          const path = require('path')
          const rootPuppeteer = path.resolve(__dirname, '../../../node_modules/puppeteer')
          puppeteer = require(rootPuppeteer)
        }
        
        if (!puppeteer) {
          throw new Error('Puppeteer not found')
        }
        
        console.log('✅ Puppeteer loaded successfully')
      } catch (puppeteerError: any) {
        console.error('❌ Puppeteer import error:', puppeteerError.message)
        return res.status(503).json({
          success: false,
          error: 'Puppeteer not available',
          message: 'Puppeteer is not installed',
          details: puppeteerError.message,
          hint: 'Install puppeteer: cd backend && npm install puppeteer'
        })
      }
      
      // Simple scraping function using Puppeteer directly
      const scrapeAmazon = async (query: string): Promise<any[]> => {
        let browser: any = null
        try {
          browser = await puppeteer.launch({
            headless: true,
            args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-blink-features=AutomationControlled']
          })
          const page = await browser.newPage()
          
          // Set user agent to avoid detection
          await page.setUserAgent('Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36')
          
          const searchUrl = `https://www.amazon.com/s?k=${encodeURIComponent(query)}&rh=n%3A3760911` // Beauty & Personal Care category
          console.log(`   Navigating to: ${searchUrl}`)
          
          await page.goto(searchUrl, { waitUntil: 'networkidle2', timeout: 30000 })
          
          // Check if we got blocked or redirected
          const currentUrl = page.url()
          if (currentUrl.includes('captcha') || currentUrl.includes('robot')) {
            console.log('   ⚠️  Amazon detected bot - got CAPTCHA or robot check')
            throw new Error('Amazon blocked the request (CAPTCHA/robot check)')
          }
          
          // Wait a bit for products to load (using setTimeout instead of deprecated waitForTimeout)
          await new Promise(resolve => setTimeout(resolve, 3000))
          
          // Take a screenshot for debugging (optional, can be removed)
          // await page.screenshot({ path: 'amazon-debug.png', fullPage: false })
          
          // @ts-ignore - page.evaluate runs in browser context where document exists
          // Wait for products to load with multiple selector attempts
          try {
            await page.waitForSelector('[data-component-type="s-search-result"]', { timeout: 10000 })
          } catch (e) {
            console.log('   ⚠️  Standard product selector not found, trying alternative selectors...')
          }
          
          // Try multiple selectors to find products
          const products = await page.evaluate(() => {
            // @ts-ignore - document is available in browser context
            const items: any[] = []
            
            // Try multiple selectors
            // @ts-ignore
            let productElements = document.querySelectorAll('[data-component-type="s-search-result"]')
            
            // If no products found, try alternative selectors
            if (productElements.length === 0) {
              // @ts-ignore
              productElements = document.querySelectorAll('.s-result-item, [data-asin]')
            }
            
            if (productElements.length === 0) {
              // @ts-ignore
              productElements = document.querySelectorAll('.s-card-container')
            }
            
            // Log what we found
            const foundCount = productElements.length
            if (foundCount === 0) {
              // Try to see what's actually on the page
              // @ts-ignore
              const bodyText = document.body?.innerText?.substring(0, 500) || ''
              // @ts-ignore
              const pageTitle = document.title || ''
              console.log(`No products found. Page title: ${pageTitle}`)
              console.log(`Page content preview: ${bodyText}`)
            } else {
              console.log(`Found ${foundCount} product containers`)
            }
            
            productElements.forEach((el: any, index: number) => {
              try {
                // Try multiple title selectors
                const titleEl = el.querySelector('h2 a span') || 
                              el.querySelector('h2 span') || 
                              el.querySelector('.s-title-instructions-style span') ||
                              el.querySelector('h2 a') ||
                              el.querySelector('h2')
                
                // Try multiple price selectors
                const priceEl = el.querySelector('.a-price-whole') || 
                               el.querySelector('.a-price .a-offscreen') ||
                               el.querySelector('.a-price') ||
                               el.querySelector('[data-a-color="price"]')
                
                // Try multiple link selectors
                const linkEl = el.querySelector('h2 a') || 
                             el.querySelector('a[href*="/dp/"]') ||
                             el.querySelector('a[href*="/gp/product/"]')
                
                // Try multiple image selectors
                const imageEl = el.querySelector('img.s-image') || 
                               el.querySelector('img[data-image-latency]') ||
                               el.querySelector('img')
                
                if (titleEl) {
                  const title = titleEl.textContent?.trim() || titleEl.innerText?.trim() || ''
                  const price = priceEl?.textContent?.trim() || priceEl?.innerText?.trim() || '0'
                  const link = linkEl?.href || linkEl?.getAttribute('href') || ''
                  const imageUrl = imageEl?.src || imageEl?.getAttribute('data-src') || imageEl?.getAttribute('src') || ''
                  
                  // More lenient filtering - accept any product with a title
                  if (title && title.length > 5) {
                    // Only add products with real image URLs
                    if (imageUrl && imageUrl.startsWith('http')) {
                      items.push({
                        title,
                        price: price.replace(/[^0-9.]/g, '') || '0',
                        link: link.startsWith('http') ? link : `https://www.amazon.com${link}`,
                        imageUrl: imageUrl // Only real scraped images
                      })
                    }
                  }
                }
              } catch (e) {
                // Skip invalid products
                console.log(`Error extracting product ${index}:`, e)
              }
            })
            
            return items
          })
          
          console.log(`   ✅ Scraped ${products.length} products from Amazon`)
          
          if (products.length === 0) {
            console.log('   ⚠️  No products extracted - checking page content...')
            // Try to get page title to see if we're on the right page
            const pageTitle = await page.title()
            console.log(`   Page title: ${pageTitle}`)
            
            // Check if there's a CAPTCHA or error message
            const hasCaptcha = await page.evaluate(() => {
              // @ts-ignore
              const bodyText = document.body?.innerText?.toLowerCase() || ''
              // @ts-ignore
              return bodyText.includes('captcha') || 
                     bodyText.includes('robot') ||
                     // @ts-ignore
                     document.querySelector('form[action*="captcha"]') !== null
            })
            
            if (hasCaptcha) {
              console.log('   ❌ CAPTCHA detected on page')
              await browser.close()
              throw new Error('Amazon CAPTCHA detected - cannot scrape products')
            }
            
            // Log page HTML structure for debugging
            const pageContent = await page.evaluate(() => {
              // @ts-ignore
              return document.body?.innerHTML?.substring(0, 1000) || ''
            })
            console.log(`   Page HTML preview: ${pageContent.substring(0, 200)}...`)
          }
          
          await browser.close()
          return products.slice(0, 5)
        } catch (error: any) {
          if (browser) {
            await browser.close()
          }
          throw error
        }
      }
      
      const scrapeProducts = async (config: any, query: string, maxPages: number = 1): Promise<any[]> => {
        console.log(`   🔍 Calling scrapeAmazon for query: "${query}"`)
        const results = await scrapeAmazon(query)
        console.log(`   📦 scrapeAmazon returned ${results.length} products`)
        return results
      }
      
      const getConfig = (retailer: string) => {
        if (retailer === 'amazon') {
          return { retailer: 'amazon', name: 'Amazon' }
        }
        return null
      }

      if (!scrapeProducts || !getConfig) {
        return res.status(503).json({
          success: false,
          error: 'Web scraper not available',
          message: 'Web scraper functions are not available'
        })
      }

      console.log('🌐 Starting web scraping for REAL products...')
      console.log(`   Skin Type: ${skinType}`)
      console.log(`   Concerns: ${concernsArray.join(', ') || 'None'}`)
      console.log(`   Metrics:`, metricsObj)

      // Build search queries
      const buildSephoraSearchQueries = (skinType: string, concerns: string[], metrics: any): string[] => {
        const queries: string[] = []
        
        if (metrics.hydration && metrics.hydration < 70) {
          queries.push('hyaluronic acid serum')
          queries.push('hydrating moisturizer')
        }
        
        if (metrics.texture && metrics.texture < 70) {
          queries.push('AHA BHA exfoliant')
          queries.push('retinol serum')
        }
        
        if (metrics.tone && metrics.tone < 70) {
          queries.push('vitamin c serum')
          queries.push('niacinamide brightening')
        }
        
        if (metrics.clarity && metrics.clarity < 70) {
          queries.push('salicylic acid acne')
          queries.push('clarifying treatment')
        }
        
        if (skinType.toLowerCase() === 'oily') {
          queries.push('oil free moisturizer')
        } else if (skinType.toLowerCase() === 'dry') {
          queries.push('rich moisturizer')
        } else if (skinType.toLowerCase() === 'sensitive') {
          queries.push('fragrance free')
        }
        
        const uniqueQueries = Array.from(new Set(queries))
        return uniqueQueries.slice(0, 5)
      }

      const searchQueries = buildSephoraSearchQueries(skinType as string, concernsArray, metricsObj)
      
      if (searchQueries.length === 0) {
        searchQueries.push('skincare serum', 'moisturizer', 'cleanser')
      }

      console.log('   Search Queries:', searchQueries.join(', '))

      // Determine retailers based on user location (if available)
      const userCountry = req.query.country as string || ''
      const retailers: string[] = []
      const countryLower = userCountry.toLowerCase()
      
      if (countryLower.includes('united states') || countryLower.includes('usa') || !userCountry) {
        retailers.push('sephora', 'amazon')
        console.log('   Target Retailers: Sephora, Amazon')
      } else if (countryLower.includes('pakistan')) {
        retailers.push('amazon')
        console.log('   Target Retailers: Amazon (ships to Pakistan)')
      } else {
        retailers.push('amazon')
        console.log('   Target Retailers: Amazon (available in most countries)')
      }

      const allProducts: any[] = []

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
            const formattedProducts = scrapedProducts
              .slice(0, 5)
              .map((p: any, index: number) => {
                // Extract price from string
                const priceStr = p.price || '0'
                const priceMatch = priceStr.match(/[\d.]+/)
                const price = priceMatch ? parseFloat(priceMatch[0]) : 0

                return {
                  id: `scraped-${retailer}-${Date.now()}-${index}`,
                  name: p.title || 'Unknown Product',
                  brand: p.title?.split(' ')[0] || 'Unknown Brand',
                  price: price,
                  imageUrl: p.imageUrl || 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=400&h=400&fit=crop&q=80',
                  retailer: retailer.charAt(0).toUpperCase() + retailer.slice(1),
                  affiliateUrl: p.link || `https://www.${retailer}.com/search?q=${encodeURIComponent(query)}`,
                  reason: `Recommended for ${skinType} skin${concernsArray.length > 0 ? ` to address: ${concernsArray.join(', ')}` : ''}`,
                  category: 'Skincare',
                  countryCode: countryLower.includes('pakistan') ? 'PK' : 'US'
                }
              })

            allProducts.push(...formattedProducts)
            console.log(`   ✅ Scraped ${formattedProducts.length} products from ${retailer}`)
          } else {
            console.log(`   ℹ️  No products found on ${retailer} for query: "${query}"`)
          }
        } catch (scrapeError: any) {
          console.warn(`   ⚠️  Failed to scrape ${retailer}:`, scrapeError.message)
          continue
        }
      }

      if (allProducts.length > 0) {
        // Remove duplicates
        const uniqueProducts = Array.from(
          new Map(allProducts.map((p: any) => [p.name.toLowerCase(), p])).values()
        )
        
        console.log(`✅ SUCCESS: Fetched ${uniqueProducts.length} unique REAL products from websites`)
        console.log(`   Products: ${uniqueProducts.map((p: any) => `${p.brand} ${p.name}`).join(', ')}`)
        
        return res.json({
          success: true,
          products: uniqueProducts.slice(0, 5),
          source: 'Web Scraping (Real Products from Websites)',
          message: `Successfully scraped ${uniqueProducts.length} real products from retailer websites`,
          retailers: retailers,
          queries: searchQueries
        })
      } else {
        return res.status(404).json({
          success: false,
          products: [],
          source: 'Web Scraping',
          error: 'No products found',
          message: 'Web scraping completed but no products were found. This could mean:',
          reasons: [
            'Amazon might be blocking automated requests (CAPTCHA/robot detection)',
            'The search queries might not match any products',
            'The website structure might have changed (selectors need updating)',
            'Network issues or timeouts',
            'Products are being filtered out by the page'
          ],
          hint: 'Check browser console logs for detailed error messages. You may need to update the selectors or use a different scraping approach (proxy, different user agent, etc.).',
          debug: {
            retailers: retailers,
            queries: searchQueries,
            userCountry: userCountry || 'Not specified',
            skinType: skinType,
            concerns: concernsArray
          }
        })
      }
    } catch (error: any) {
      console.error('❌ Web scraping error:', error)
      return res.status(500).json({
        success: false,
        error: 'Web scraping failed',
        message: error.message || 'Unknown error occurred',
        details: error.toString(),
        hint: 'Check if Puppeteer is installed: npm install puppeteer'
      })
    }
  } catch (error: any) {
    console.error('❌ Test scraper error:', error)
    return res.status(500).json({
      success: false,
      error: 'Internal server error',
      message: error.message || 'Unknown error occurred'
    })
  }
})

export default router

