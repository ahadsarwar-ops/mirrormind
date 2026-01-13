/**
 * Web Scraper using Puppeteer
 * 
 * This module provides web scraping functionality for e-commerce websites
 * with anti-bot detection measures including random delays and user-agent rotation.
 */

import { ScraperConfig } from './config'
import * as fs from 'fs'

// Optional Puppeteer import - only use if available
// Tries puppeteer first, then puppeteer-core as fallback
let puppeteer: any = null
let Browser: any = null
let Page: any = null
let usePuppeteerCore = false

// Try to load puppeteer from multiple locations
try {
  const puppeteerModule = require('puppeteer')
  puppeteer = puppeteerModule.default || puppeteerModule
  Browser = puppeteerModule.Browser
  Page = puppeteerModule.Page
} catch (error) {
  // Try backend node_modules
  try {
    const path = require('path')
    const backendPuppeteerPath = path.resolve(__dirname, '../../../backend/node_modules/puppeteer')
    const puppeteerModule = require(backendPuppeteerPath)
    puppeteer = puppeteerModule.default || puppeteerModule
    Browser = puppeteerModule.Browser
    Page = puppeteerModule.Page
  } catch (backendError) {
    // Try puppeteer-core as fallback
    try {
      const puppeteerCoreModule = require('puppeteer-core')
      puppeteer = puppeteerCoreModule.default || puppeteerCoreModule
      Browser = puppeteerCoreModule.Browser
      Page = puppeteerCoreModule.Page
      usePuppeteerCore = true
      console.warn('Using puppeteer-core. Make sure Chrome/Chromium is installed.')
    } catch (coreError) {
      console.warn('Puppeteer not installed. Web scraping will be disabled.')
      console.warn('Install with: npm install puppeteer')
      console.warn('Or use: npm install puppeteer-core (requires system Chrome)')
    }
  }
}

export interface ScrapedProduct {
  title: string
  price: string
  link: string
  imageUrl: string
  retailer: string
  scrapedAt: string
}

/**
 * Generate a random delay between min and max milliseconds
 */
function randomDelay(min: number, max: number): Promise<void> {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min
  return new Promise(resolve => setTimeout(resolve, delay))
}

/**
 * Initialize a browser with anti-bot detection measures
 */
async function createBrowser(): Promise<any> {
  if (!puppeteer) {
    throw new Error('Puppeteer is not installed. Run: npm install puppeteer')
  }
  
  const launchOptions: any = {
    headless: true,
    args: [
      '--no-sandbox',
      '--disable-setuid-sandbox',
      '--disable-blink-features=AutomationControlled',
      '--disable-features=IsolateOrigins,site-per-process',
    ],
  }
  
  // If using puppeteer-core, try to find Chrome executable
  if (usePuppeteerCore) {
    const possiblePaths = [
      process.env.PUPPETEER_EXECUTABLE_PATH,
      'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
      'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
      process.env.LOCALAPPDATA + '\\Google\\Chrome\\Application\\chrome.exe',
      '/usr/bin/google-chrome',
      '/usr/bin/chromium',
      '/usr/bin/chromium-browser',
    ]
    
    for (const path of possiblePaths) {
      if (path && fs.existsSync(path)) {
        launchOptions.executablePath = path
        break
      }
    }
    
    if (!launchOptions.executablePath) {
      throw new Error(
        'puppeteer-core requires Chrome/Chromium. ' +
        'Install Chrome or set PUPPETEER_EXECUTABLE_PATH environment variable.'
      )
    }
  }
  
  return await puppeteer.launch(launchOptions)
}

/**
 * Configure page with human-like behavior
 */
async function configurePage(page: any, userAgent: string): Promise<void> {
  // Set user agent
  await page.setUserAgent(userAgent)
  
  // Set viewport
  await page.setViewport({ width: 1920, height: 1080 })
  
  // Remove webdriver property
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'webdriver', {
      get: () => false,
    })
  })
  
  // Override plugins
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'plugins', {
      get: () => [1, 2, 3, 4, 5],
    })
  })
  
  // Override languages
  await page.evaluateOnNewDocument(() => {
    Object.defineProperty(navigator, 'languages', {
      get: () => ['en-US', 'en'],
    })
  })
}

/**
 * Scrape products from a single page
 */
async function scrapePage(page: any, config: ScraperConfig, query: string): Promise<ScrapedProduct[]> {
  const products: ScrapedProduct[] = []
  
  try {
    // Wait for product containers to load
    await page.waitForSelector(config.selectors.productContainer, { timeout: 10000 })
    
    // Extract product data
    const productData = await page.evaluate((selectors: any, retailer: string) => {
      const containers = document.querySelectorAll(selectors.productContainer)
      const products: any[] = []
      
      containers.forEach((container) => {
        try {
          // Extract title
          const titleElement = container.querySelector(selectors.title)
          const title = titleElement?.textContent?.trim() || ''
          
          // Extract price
          const priceElement = container.querySelector(selectors.price)
          const price = priceElement?.textContent?.trim() || ''
          
          // Extract link
          const linkElement = container.querySelector(selectors.link) as HTMLAnchorElement
          const link = linkElement?.href || ''
          
          // Extract image
          const imageElement = container.querySelector(selectors.image) as HTMLImageElement
          const imageUrl = imageElement?.src || imageElement?.getAttribute('data-src') || ''
          
          if (title && link) {
            products.push({
              title,
              price,
              link,
              imageUrl,
              retailer,
            })
          }
        } catch (error) {
          console.error('Error extracting product:', error)
        }
      })
      
      return products
    }, config.selectors, config.name)
    
    // Format products
    products.push(...productData.map((product: any) => ({
      ...product,
      scrapedAt: new Date().toISOString(),
    })))
    
  } catch (error: any) {
    console.error(`Error scraping page: ${error.message}`)
  }
  
  return products
}

/**
 * Check if next page button exists
 */
async function hasNextPage(page: any, config: ScraperConfig): Promise<boolean> {
  if (!config.selectors.nextPage) return false
  
  try {
    const nextButton = await page.$(config.selectors.nextPage)
    return nextButton !== null
  } catch {
    return false
  }
}

/**
 * Navigate to next page
 */
async function goToNextPage(page: any, config: ScraperConfig): Promise<boolean> {
  if (!config.selectors.nextPage) return false
  
  try {
    const nextButton = await page.$(config.selectors.nextPage)
    if (nextButton) {
      await nextButton.click()
      await randomDelay(2000, 4000) // Wait for page to load
      return true
    }
  } catch (error) {
    console.error('Error navigating to next page:', error)
  }
  
  return false
}

/**
 * Build search URL for a retailer
 */
function buildSearchUrl(config: ScraperConfig, query: string, page: number = 1): string {
  const encodedQuery = encodeURIComponent(query)
  
  if (config.name === 'Sephora') {
    return `${config.searchUrl}?keyword=${encodedQuery}&currentPage=${page}`
  } else if (config.name === 'Amazon') {
    return `${config.searchUrl}?k=${encodedQuery}&page=${page}`
  } else if (config.name === 'Daraz') {
    return `${config.searchUrl}?q=${encodedQuery}&page=${page}`
  } else if (config.name === 'iHerb') {
    return `${config.searchUrl}?kw=${encodedQuery}&p=${page}`
  } else if (config.name === 'Boots') {
    return `${config.searchUrl}?q=${encodedQuery}&page=${page}`
  } else if (config.name === 'Lookfantastic') {
    return `${config.searchUrl}?q=${encodedQuery}&page=${page}`
  } else if (config.name === 'Dermstore') {
    return `${config.searchUrl}?q=${encodedQuery}&page=${page}`
  } else if (config.name === 'Ulta') {
    return `${config.searchUrl}?q=${encodedQuery}&page=${page}`
  }
  
  return `${config.searchUrl}?q=${encodedQuery}&page=${page}`
}

/**
 * Main scraping function
 * 
 * @param config - Scraper configuration
 * @param query - Search query
 * @param maxPages - Maximum number of pages to scrape (default: 1)
 * @returns Array of scraped products
 */
export async function scrapeProducts(
  config: ScraperConfig,
  query: string,
  maxPages: number = 1
): Promise<ScrapedProduct[]> {
  if (!puppeteer) {
    throw new Error('Puppeteer is not installed. Run: npm install puppeteer')
  }
  
  const allProducts: ScrapedProduct[] = []
  let browser: any = null
  
  try {
    console.log(`🔍 [PUPPETEER] Starting scrape for ${config.name} with query: "${query}"`)
    console.log(`🌐 [PUPPETEER] Using Puppeteer browser automation`)
    
    // Launch browser using Puppeteer
    browser = await createBrowser()
    console.log(`✅ [PUPPETEER] Browser launched successfully`)
    
    const page = await browser.newPage()
    console.log(`📄 [PUPPETEER] New page created`)
    
    // Configure page
    await configurePage(page, config.userAgent)
    
    // Navigate to search page using Puppeteer
    const searchUrl = buildSearchUrl(config, query, 1)
    console.log(`🌐 [PUPPETEER] Navigating to: ${searchUrl}`)
    
    await page.goto(searchUrl, {
      waitUntil: 'networkidle2',
      timeout: 30000,
    })
    console.log(`✅ [PUPPETEER] Page loaded successfully`)
    
    // Random delay to appear human-like
    await randomDelay(config.delays.min, config.delays.max)
    
    // Scrape first page using Puppeteer page.evaluate()
    console.log(`🔍 [PUPPETEER] Scraping page 1 with page.evaluate()...`)
    const pageProducts = await scrapePage(page, config, query)
    allProducts.push(...pageProducts)
    console.log(`   ✅ Found ${pageProducts.length} products on page 1`)
    
    // Scrape additional pages if enabled
    if (config.pagination?.enabled && maxPages > 1) {
      const maxPagesToScrape = Math.min(maxPages, config.pagination.maxPages || 3)
      
      for (let currentPage = 2; currentPage <= maxPagesToScrape; currentPage++) {
        // Check if next page exists
        const hasNext = await hasNextPage(page, config)
        if (!hasNext) {
          console.log(`   No more pages available (stopped at page ${currentPage - 1})`)
          break
        }
        
        // Navigate to next page
        const navigated = await goToNextPage(page, config)
        if (!navigated) {
          // Try URL-based pagination
          const nextPageUrl = buildSearchUrl(config, query, currentPage)
          console.log(`   Navigating to page ${currentPage}: ${nextPageUrl}`)
          await page.goto(nextPageUrl, {
            waitUntil: 'networkidle2',
            timeout: 30000,
          })
          await randomDelay(config.delays.min, config.delays.max)
        }
        
        // Scrape current page
        console.log(`   Scraping page ${currentPage}...`)
        const pageProducts = await scrapePage(page, config, query)
        allProducts.push(...pageProducts)
        console.log(`   ✅ Found ${pageProducts.length} products on page ${currentPage}`)
        
        // Random delay between pages
        await randomDelay(config.delays.min, config.delays.max)
      }
    }
    
    console.log(`✅ Scraping complete! Total products: ${allProducts.length}`)
    
  } catch (error: any) {
    console.error(`❌ Scraping error: ${error.message}`)
    throw error
  } finally {
    if (browser) {
      await browser.close()
    }
  }
  
  return allProducts
}

/**
 * Scrape products from multiple retailers
 */
export async function scrapeMultipleRetailers(
  configs: ScraperConfig[],
  query: string,
  maxPages: number = 1
): Promise<ScrapedProduct[]> {
  const allProducts: ScrapedProduct[] = []
  
  for (const config of configs) {
    try {
      const products = await scrapeProducts(config, query, maxPages)
      allProducts.push(...products)
      
      // Delay between retailers
      await randomDelay(5000, 10000)
    } catch (error: any) {
      console.error(`Failed to scrape ${config.name}: ${error.message}`)
      // Continue with next retailer
    }
  }
  
  return allProducts
}

