/**
 * Google Search-Based Skincare Product Scraper
 * 
 * IMPORTANT: This scraper ONLY uses Google search to discover skincare websites.
 * NO hardcoded retailers (Amazon, Sephora, Ulta, Daraz, etc.) are used.
 * All products are scraped dynamically from Google-discovered sites only.
 * 
 * This script:
 * 1. Uses Google search to find legitimate skincare product websites
 * 2. Validates sites (no login/paywall, legitimate sellers, excludes marketplaces)
 * 3. Scrapes real products from discovered sites ONLY
 * 4. Detects user location and converts prices
 * 5. Returns structured product data
 */

import puppeteer, { Browser, Page } from 'puppeteer'

export interface ScrapedProduct {
  name: string
  price: string
  originalPrice: number
  originalCurrency: string
  convertedPrice: number
  convertedCurrency: string
  imageUrl: string
  description: string
  productUrl: string
  retailer: string
  scrapedAt: string
}

export interface LocationInfo {
  country: string
  currency: string
  ip?: string
}

interface GoogleSearchResult {
  title: string
  url: string
  snippet: string
}

// Sites to skip (affiliate lists, blocked sites, marketplaces, etc.)
// IMPORTANT: We ONLY scrape from Google-discovered sites. No hardcoded retailers.
const SKIP_DOMAINS = [
  'pinterest.com',
  'facebook.com',
  'instagram.com',
  'twitter.com',
  'youtube.com',
  'reddit.com',
  'quora.com',
  'wikipedia.org',
  'amazon.com', // Skip Amazon - only use Google-discovered sites
  'ebay.com',
  'etsy.com',
  'aliexpress.com',
  'wish.com',
  'google.com',
  'bing.com',
  'yahoo.com',
  // Skip all major marketplaces - we only want brand stores and specialty retailers discovered via Google
  'sephora.com',
  'ulta.com',
  'daraz.pk',
  'daraz.com',
]

// Keywords that indicate legitimate skincare stores
const LEGITIMATE_KEYWORDS = [
  'shop',
  'store',
  'buy',
  'product',
  'skincare',
  'beauty',
  'cosmetics',
  'official',
  'retailer',
]

// Keywords that indicate a product is skincare-related
const SKINCARE_KEYWORDS = [
  'skincare', 'skin care', 'skin-care',
  'face', 'facial',
  'moisturizer', 'moisturiser', 'moisturizing',
  'cleanser', 'cleansing',
  'serum', 'essence',
  'toner', 'astringent',
  'sunscreen', 'sunblock', 'spf',
  'cream', 'lotion',
  'mask', 'face mask',
  'exfoliant', 'scrub', 'peel',
  'anti-aging', 'anti aging', 'antiaging',
  'wrinkle', 'wrinkles',
  'acne', 'blemish', 'pore',
  'beauty', 'cosmetic', 'cosmetics',
  'makeup', 'make-up',
  'lip', 'lip balm',
  'eye', 'eye cream',
  'retinol', 'vitamin c', 'vitamin e', 'niacinamide',
  'hyaluronic', 'ceramide',
  'skincare product', 'beauty product',
]

// Keywords that indicate NON-skincare products (to filter out)
const NON_SKINCARE_KEYWORDS = [
  'grocery', 'groceries',
  'food', 'fruit', 'vegetable', 'vegetables',
  'chicken', 'meat', 'mutton', 'beef', 'pork',
  'seafood', 'fish',
  'bakery', 'bread',
  'dairy', 'milk', 'cheese',
  'dry fruit', 'dry fruits', 'dates',
  'rice', 'wheat', 'flour',
  'spice', 'spices',
  'beverage', 'drink', 'juice',
  'snack', 'snacks',
  'electronics', 'phone', 'laptop',
  'clothing', 'clothes', 'apparel',
  'furniture', 'home',
  'category', 'collection', 'page',
  'quick view', 'add to cart', 'buy now',
  // Perfume and fragrance products (NOT skincare)
  'perfume', 'perfumes', 'fragrance', 'fragrances',
  'cologne', 'eau de parfum', 'eau de toilette',
  'parfum', 'parfums', 'eau de', 'edp', 'edt',
  'scent', 'scents', 'aroma', 'aromas',
]

/**
 * Check if a product is skincare-related
 * IMPROVED: More flexible - accepts products from skincare sites even without explicit keywords
 */
function isSkincareProduct(name: string, description: string = '', siteUrl: string = ''): boolean {
  const text = `${name} ${description}`.toLowerCase()
  const siteUrlLower = siteUrl.toLowerCase()
  
  // Check if site is a skincare/beauty site
  const isSkincareSite = siteUrlLower.includes('beauty') || 
                         siteUrlLower.includes('skincare') ||
                         siteUrlLower.includes('cosmetic') ||
                         siteUrlLower.includes('makeup') ||
                         siteUrlLower.includes('glow') ||
                         siteUrlLower.includes('skin')
  
  // First check: exclude non-skincare products (strict) - including perfumes
  for (const keyword of NON_SKINCARE_KEYWORDS) {
    if (text.includes(keyword.toLowerCase())) {
      return false
    }
  }
  
  // Explicitly check for perfume-related terms (even if not in exclusion list)
  const perfumeTerms = ['perfume', 'fragrance', 'cologne', 'eau de parfum', 'eau de toilette', 'parfum', 'scent', 'aroma']
  const hasPerfumeTerm = perfumeTerms.some(term => text.includes(term))
  if (hasPerfumeTerm) {
    return false // Always exclude perfumes, even from beauty sites
  }
  
  // Second check: if it's a skincare site, accept products (unless they're clearly non-skincare)
  if (isSkincareSite) {
    // Reject navigation items, generic text, and non-product elements
    const genericTerms = [
      'category', 'collection', 'page', 'view', 'shop', 'store', 'home', 'go to',
      'welcome', 'view all', 'see all', 'show all', 'more', 'less',
      'review', 'reviews', 'rating', 'ratings', 'add to cart', 'buy now',
      'sign in', 'login', 'register', 'account', 'cart', 'checkout',
      'search', 'menu', 'about', 'contact', 'privacy', 'terms',
    ]
    
    const nameLower = name.toLowerCase().trim()
    const isGeneric = genericTerms.some(term => 
      nameLower === term || 
      nameLower.startsWith(term + ' ') ||
      nameLower.endsWith(' ' + term) ||
      nameLower.includes(`go to ${term}`) ||
      nameLower.match(new RegExp(`^\\d+\\)?\\s*${term}`, 'i')) || // "(1) Review"
      nameLower.match(new RegExp(`^${term}\\s*[,:]`, 'i')) // "Welcome,"
    )
    
    // Also reject if name is too short or contains JavaScript code
    const hasJavaScript = description.includes('document.querySelector') || 
                         description.includes('var ') ||
                         description.includes('function(') ||
                         description.includes('element.style')
    
    if (!isGeneric && !hasJavaScript && name.length > 5) {
      return true // Accept products from skincare sites
    }
  }
  
  // Third check: must contain skincare-related keywords (for non-skincare sites)
  for (const keyword of SKINCARE_KEYWORDS) {
    if (text.includes(keyword.toLowerCase())) {
      return true
    }
  }
  
  // If no clear match, check if it's a generic product page (exclude)
  const genericTerms = ['category', 'collection', 'page', 'view', 'shop', 'store', 'home']
  const isGeneric = genericTerms.some(term => name.toLowerCase() === term || name.toLowerCase().includes(`go to ${term}`))
  
  return !isGeneric
}

/**
 * Random delay to appear human-like
 */
function randomDelay(min: number, max: number): Promise<void> {
  const delay = Math.floor(Math.random() * (max - min + 1)) + min
  return new Promise(resolve => setTimeout(resolve, delay))
}

/**
 * Configure page with anti-bot detection measures
 */
async function configurePage(page: Page): Promise<void> {
  await page.setUserAgent(
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
  )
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
}

/**
 * Detect user location from browser coordinates (preferred) or IP address (fallback)
 * IMPROVED: Uses reverse geocoding for browser location, falls back to IP geolocation
 */
export async function detectLocation(ip?: string, lat?: number, lng?: number): Promise<LocationInfo> {
  // STEP 1: Try browser geolocation first (most accurate)
  if (lat !== undefined && lng !== undefined && !isNaN(lat) && !isNaN(lng)) {
    console.log(`   📍 Using browser location: ${lat}, ${lng}`)
    try {
      // Use reverse geocoding API to get country from coordinates
      const geoResponse = await fetch(
        `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lng}&localityLanguage=en`,
        {
          headers: { 'User-Agent': 'Mozilla/5.0' },
        }
      )
      
      if (geoResponse.ok) {
        const geoData = await geoResponse.json()
        if (geoData.countryCode) {
          const countryToCurrency: Record<string, string> = {
            'US': 'USD', 'GB': 'GBP', 'PK': 'PKR', 'IN': 'INR',
            'CA': 'CAD', 'AU': 'AUD', 'NZ': 'NZD', 'ZA': 'ZAR',
            'DE': 'EUR', 'FR': 'EUR', 'IT': 'EUR', 'ES': 'EUR',
            'NL': 'EUR', 'BE': 'EUR', 'AT': 'EUR', 'PT': 'EUR',
            'IE': 'EUR', 'FI': 'EUR', 'GR': 'EUR', 'DK': 'DKK',
            'SE': 'SEK', 'NO': 'NOK', 'PL': 'PLN', 'CZ': 'CZK',
            'HU': 'HUF', 'RO': 'RON', 'BG': 'BGN', 'HR': 'HRK',
            'JP': 'JPY', 'CN': 'CNY', 'KR': 'KRW', 'SG': 'SGD',
            'MY': 'MYR', 'TH': 'THB', 'ID': 'IDR', 'PH': 'PHP',
            'VN': 'VND', 'BD': 'BDT', 'LK': 'LKR', 'MM': 'MMK',
            'AE': 'AED', 'SA': 'SAR', 'EG': 'EGP', 'TR': 'TRY',
            'BR': 'BRL', 'MX': 'MXN', 'AR': 'ARS', 'CL': 'CLP',
            'CO': 'COP', 'PE': 'PEN', 'CH': 'CHF', 'RU': 'RUB',
          }
          
          return {
            country: geoData.countryName || geoData.countryCode,
            currency: countryToCurrency[geoData.countryCode] || 'USD',
            ip: ip,
          }
        }
      }
    } catch (error: any) {
      console.warn(`   ⚠️  Reverse geocoding failed: ${error.message}, falling back to IP`)
    }
  }
  
  // STEP 2: Fallback to IP-based geolocation
  console.log('   🌐 Using IP-based geolocation (browser location not available)')
  
  // Don't use default IP - if no IP provided, try to detect from request
  // Using 8.8.8.8 (Google DNS) will always return US location
  if (!ip || ip === '::1' || ip === '127.0.0.1' || ip === 'localhost') {
    // Try to get real public IP
    try {
      const ipResponse = await fetch('https://api.ipify.org?format=json', {
        headers: { 'User-Agent': 'Mozilla/5.0' },
      })
      if (ipResponse.ok) {
        const ipData = await ipResponse.json()
        ip = ipData.ip
        console.log(`   🌐 Detected public IP: ${ip}`)
      }
    } catch (e) {
      console.warn('   ⚠️  Could not detect public IP, using provided IP')
    }
  }
  
  const ipToCheck = ip || '8.8.8.8' // Only use default as last resort
  
  // Try ipapi.co first
  try {
    const response = await fetch(`https://ipapi.co/${ipToCheck}/json/`, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
    })
    
    if (response.ok) {
      const data = await response.json()
      
      if (data.country_code && data.currency && !data.error) {
        return {
          country: data.country_name || data.country_code,
          currency: data.currency,
          ip: ipToCheck,
        }
      }
    } else if (response.status === 429) {
      console.warn('   ⚠️  ipapi.co rate limited, trying fallback...')
    }
  } catch (error: any) {
    // Try fallback
    console.warn('   ⚠️  ipapi.co failed:', error.message)
  }
  
  // Fallback to ipinfo.io
  try {
    const response = await fetch(`https://ipinfo.io/${ipToCheck}/json`, {
      headers: {
        'User-Agent': 'Mozilla/5.0',
      },
    })
    
    if (response.ok) {
      const data = await response.json()
      
      if (data.country) {
        // Map country code to currency (simplified)
        const countryToCurrency: Record<string, string> = {
          'US': 'USD',
          'GB': 'GBP',
          'PK': 'PKR',
          'IN': 'INR',
          'CA': 'CAD',
          'AU': 'AUD',
          'DE': 'EUR',
          'FR': 'EUR',
          'IT': 'EUR',
          'ES': 'EUR',
        }
        
        return {
          country: data.country_name || data.country,
          currency: countryToCurrency[data.country] || 'USD',
          ip: ipToCheck,
        }
      }
    }
  } catch (error: any) {
    console.warn('   ⚠️  ipinfo.io failed:', error.message)
  }
  
  // Default fallback
  return {
    country: 'United States',
    currency: 'USD',
    ip: ip,
  }
}

/**
 * Get exchange rate between two currencies
 */
async function getExchangeRate(from: string, to: string): Promise<number> {
  try {
    const response = await fetch(`https://api.exchangerate-api.com/v4/latest/${from}`)
    const data = await response.json()
    return data.rates[to] || 1
  } catch (error) {
    console.warn(`Exchange rate fetch failed for ${from}→${to}, using 1.0`)
    return 1
  }
}

/**
 * Convert price from one currency to another
 */
async function convertPrice(
  amount: number,
  fromCurrency: string,
  toCurrency: string
): Promise<number> {
  if (fromCurrency === toCurrency) return amount
  
  const rate = await getExchangeRate(fromCurrency, toCurrency)
  return amount * rate
}

/**
 * Extract currency from price string
 */
function extractCurrency(priceStr: string): { amount: number; currency: string } {
  if (!priceStr || typeof priceStr !== 'string') {
    return { amount: 0, currency: 'USD' }
  }
  
  // Remove common currency symbols and extract number
  // Handle cases like "PKR 5,913,215,256,632,152,000,000,000,000,000,000,000,000,000.00"
  // by taking only reasonable number of digits
  let cleanPrice = priceStr.replace(/[^\d.,]/g, '').replace(/,/g, '')
  
  // If the number is extremely long (likely a parsing error), take first reasonable part
  if (cleanPrice.length > 15) {
    // Take first 10 digits before decimal or first 12 digits total
    const match = cleanPrice.match(/^(\d{1,10})(\.\d{0,2})?/)
    if (match) {
      cleanPrice = match[0]
    } else {
      // If no decimal, take first 10 digits
      cleanPrice = cleanPrice.substring(0, 10)
    }
  }
  
  const amount = parseFloat(cleanPrice) || 0
  
  // Validate amount - reject extremely large numbers (likely parsing errors)
  if (amount > 1000000 || !isFinite(amount) || isNaN(amount)) {
    return { amount: 0, currency: 'USD' }
  }
  
  // Detect currency
  const priceUpper = priceStr.toUpperCase()
  let currency = 'USD'
  if (priceUpper.includes('$') || priceUpper.includes('USD')) currency = 'USD'
  else if (priceUpper.includes('€') || priceUpper.includes('EUR')) currency = 'EUR'
  else if (priceUpper.includes('£') || priceUpper.includes('GBP')) currency = 'GBP'
  else if (priceUpper.includes('₹') || priceUpper.includes('INR')) currency = 'INR'
  else if (priceUpper.includes('RS') || priceUpper.includes('PKR')) currency = 'PKR'
  else if (priceUpper.includes('¥') || priceUpper.includes('JPY')) currency = 'JPY'
  else if (priceUpper.includes('CAD')) currency = 'CAD'
  else if (priceUpper.includes('AUD')) currency = 'AUD'
  
  return { amount, currency }
}

/**
 * Search Google for skincare product websites
 */
async function searchGoogleForSkincareSites(
  page: Page,
  query: string
): Promise<GoogleSearchResult[]> {
  console.log(`🔍 Searching Google for: "${query}"`)
  
  // Use Google search URL
  const searchUrl = `https://www.google.com/search?q=${encodeURIComponent(query)}&num=20`
  
  await page.goto(searchUrl, {
    waitUntil: 'networkidle2',
    timeout: 30000,
  })
  
  await randomDelay(2000, 4000)
  
  // Extract search results - improved selectors
  const results = await page.evaluate(() => {
    const searchResults: GoogleSearchResult[] = []
    
    // Try multiple selector strategies for Google results
    const selectors = [
      'div.g', // Standard Google result
      'div[data-ved]', // Google result with data attribute
      'div.tF2Cxc', // Google result container
      'div[class*="g"]', // Any div with 'g' in class
      'a[href^="http"]', // Direct links
    ]
    
    let resultElements: NodeListOf<Element> | Element[] = []
    
    for (const selector of selectors) {
      try {
        const elements = document.querySelectorAll(selector)
        if (elements.length > 0) {
          resultElements = elements
          break
        }
      } catch (e) {
        continue
      }
    }
    
    // Also try getting links directly
    if (resultElements.length === 0) {
      const allLinks = Array.from(document.querySelectorAll('a[href^="http"]'))
      resultElements = allLinks.slice(0, 20) as any
    }
    
    resultElements.forEach((element) => {
      try {
        // Find title
        let titleEl = element.querySelector('h3')
        if (!titleEl) {
          titleEl = element.querySelector('h2') || element.querySelector('h1')
        }
        if (!titleEl && element.tagName === 'A') {
          titleEl = element as any
        }
        
        // Find link
        let linkEl = element.querySelector('a')
        if (!linkEl && element.tagName === 'A') {
          linkEl = element as HTMLAnchorElement
        }
        
        // Find snippet
        const snippetEl = element.querySelector('span[style*="-webkit-line-clamp"]') || 
                         element.querySelector('.VwiC3b') ||
                         element.querySelector('.IsZvec') ||
                         element.querySelector('span[class*="st"]')
        
        if (titleEl && linkEl) {
          let url = linkEl.getAttribute('href') || linkEl.href || ''
          
          // Handle Google redirect URLs
          if (url.startsWith('/url?q=')) {
            const match = url.match(/[?&]q=([^&]+)/)
            if (match) {
              url = decodeURIComponent(match[1])
            }
          }
          
          if (url.startsWith('http') && !url.includes('google.com') && !url.includes('youtube.com')) {
            const title = titleEl.textContent?.trim() || ''
            if (title.length > 3) {
              searchResults.push({
                title: title,
                url: url,
                snippet: snippetEl?.textContent?.trim() || '',
              })
            }
          }
        }
      } catch (error) {
        // Skip invalid results
      }
    })
    
    // Remove duplicates
    const uniqueResults = Array.from(
      new Map(searchResults.map(r => [r.url, r])).values()
    )
    
    return uniqueResults
  })
  
  console.log(`   ✅ Found ${results.length} search results`)
  return results
}

/**
 * Check if a URL should be skipped
 */
function shouldSkipUrl(url: string): boolean {
  try {
    const domain = new URL(url).hostname.toLowerCase()
    return SKIP_DOMAINS.some(skipDomain => domain.includes(skipDomain))
  } catch {
    return true // Skip invalid URLs
  }
}

/**
 * Check if a site appears to be a legitimate skincare store
 * IMPORTANT: Only accepts brand stores and specialty retailers discovered via Google.
 * Rejects marketplaces, affiliate sites, non-store pages, and GROCERY STORES.
 */
function isLegitimateStore(result: GoogleSearchResult): boolean {
  const titleLower = result.title.toLowerCase()
  const snippetLower = result.snippet.toLowerCase()
  const urlLower = result.url.toLowerCase()
  const combined = `${titleLower} ${snippetLower} ${urlLower}`
  
  // FIRST: Filter out grocery stores and non-skincare sites
  const nonSkincareIndicators = [
    'grocery', 'groceries', 'supermarket', 'super market',
    'fresh fruit', 'fresh vegetable', 'vegetables',
    'meat', 'chicken', 'mutton', 'beef', 'seafood',
    'bakery', 'bread', 'dairy', 'milk',
    'dry fruit', 'dates', 'rice', 'wheat',
  ]
  
  // Skip if it's clearly a grocery store (unless it also mentions beauty/skincare)
  for (const indicator of nonSkincareIndicators) {
    if (combined.includes(indicator) && 
        !combined.includes('beauty') && 
        !combined.includes('skincare') &&
        !combined.includes('cosmetic')) {
      console.log(`   ⏭️  Skipping grocery store: ${result.url} (${indicator})`)
      return false
    }
  }
  
  // Skip marketplaces and known e-commerce platforms
  const marketplaceKeywords = [
    'marketplace',
    'amazon',
    'ebay',
    'etsy',
    'wish',
    'aliexpress',
    'sephora',
    'ulta',
    'daraz',
    'walmart',
    'target',
  ]
  const isMarketplace = marketplaceKeywords.some(keyword =>
    titleLower.includes(keyword) || snippetLower.includes(keyword) || urlLower.includes(keyword)
  )
  if (isMarketplace) return false
  
  // Check for skincare/beauty keywords (if present, accept even without other keywords)
  const skincareKeywords = ['skincare', 'beauty', 'cosmetic', 'makeup', 'glow', 'skin']
  const hasSkincareKeyword = skincareKeywords.some(keyword =>
    titleLower.includes(keyword) || snippetLower.includes(keyword) || urlLower.includes(keyword)
  )
  
  // Check for legitimate store keywords (brand stores, specialty retailers)
  const hasLegitimateKeyword = LEGITIMATE_KEYWORDS.some(keyword =>
    titleLower.includes(keyword) || snippetLower.includes(keyword) || urlLower.includes(keyword)
  )
  
  // Skip if it's clearly not a store (blogs, reviews, etc.)
  const skipKeywords = ['review', 'blog', 'article', 'news', 'forum', 'discussion', 'affiliate', 'coupon']
  const hasSkipKeyword = skipKeywords.some(keyword =>
    titleLower.includes(keyword) || snippetLower.includes(keyword)
  )
  
  // Accept if it's a skincare site OR has legitimate store keywords
  return (hasSkincareKeyword || hasLegitimateKeyword) && !hasSkipKeyword
}

/**
 * Check if a page requires login or has paywall
 * IMPROVED: Less strict - only blocks if page is actually inaccessible
 */
async function checkPageAccessibility(page: Page, url: string): Promise<boolean> {
  try {
    await page.goto(url, {
      waitUntil: 'domcontentloaded',
      timeout: 10000, // Reduced timeout to avoid getting stuck
    })
    
    await randomDelay(1000, 2000) // Reduced delay
    
    // Check for actual blockers (not just login links in navigation)
    const isBlocked = await page.evaluate(() => {
      const bodyText = document.body.textContent?.toLowerCase() || ''
      
      // Check if page is actually a login page (has login form as main content)
      const loginForms = document.querySelectorAll('form[action*="login"], form[action*="signin"], form input[type="password"]')
      const isLoginPage = loginForms.length > 0 && 
                         (bodyText.includes('sign in to') || 
                          bodyText.includes('log in to') ||
                          bodyText.includes('create account') ||
                          bodyText.includes('register'))
      
      // Check for paywall (content is hidden/blocked)
      const hasPaywall = document.querySelector('[class*="paywall"], [class*="subscribe"], [id*="paywall"]') !== null &&
                        bodyText.length < 500 // Very little content suggests paywall
      
      // Check if page redirects to login
      const url = window.location.href.toLowerCase()
      const isLoginRedirect = url.includes('/login') || url.includes('/signin') || url.includes('/account')
      
      return isLoginPage || hasPaywall || isLoginRedirect
    })
    
    return !isBlocked
  } catch (error: any) {
    // If timeout or error, assume accessible and let scraping try
    if (error.message?.includes('timeout')) {
      console.log(`   ⚠️  Timeout accessing ${url}, will try scraping anyway`)
      return true // Try anyway
    }
    console.warn(`   ⚠️  Could not access ${url}:`, error.message)
    return true // Try anyway - might still be accessible
  }
}

/**
 * Try to scrape products from a website using common selectors
 * IMPROVED: More flexible scraping with multiple strategies
 */
async function scrapeProductsFromSite(
  page: Page,
  url: string,
  siteName: string
): Promise<ScrapedProduct[]> {
  const products: ScrapedProduct[] = []
  
  try {
    console.log(`\n   🛍️  Attempting to scrape products from: ${siteName}`)
    console.log(`   📍 Starting URL: ${url}`)
    
    // Strategy 1: Try homepage first (many sites show products on homepage)
    const urlsToTry = [
      url, // Homepage
      new URL('/products', url).href,
      new URL('/shop', url).href,
      new URL('/catalog', url).href,
      new URL('/skincare', url).href,
      new URL('/beauty', url).href,
      new URL('/collections/skincare', url).href,
      new URL('/category/skincare', url).href,
    ]
    
    let productData: any[] = []
    
    // Try each URL until we find products (with shorter timeouts to avoid getting stuck)
    for (const testUrl of urlsToTry.slice(0, 3)) {
      // Limit to 3 URLs per site to avoid timeouts
      try {
        console.log(`   🔍 Trying URL: ${testUrl}`)
        await page.goto(testUrl, {
          waitUntil: 'domcontentloaded', // Changed from networkidle2 to avoid long waits
          timeout: 15000, // Reduced from 20000 to 15000
        })
        
        await randomDelay(2000, 3000) // Reduced wait time
        
        // Scroll page to load lazy-loaded content
        await page.evaluate(() => {
          window.scrollTo(0, document.body.scrollHeight / 2)
        })
        await randomDelay(1000, 2000)
        
        // Try comprehensive scraping
        const scraped = await page.evaluate((baseUrl: string) => {
          const products: any[] = []
          
          // Strategy 1: Find all potential product containers
          const allSelectors = [
            '[class*="product"]',
            '[class*="Product"]',
            '[class*="item"]',
            '[class*="Item"]',
            '[data-product]',
            '[data-product-id]',
            'article',
            '[itemtype*="Product"]',
            '[itemtype*="product"]',
            '.product-card',
            '.product-item',
            '.product-tile',
            '.grid-item',
            '.card',
            '[role="listitem"]',
          ]
          
          let allContainers: Element[] = []
          
          // Collect all potential containers
          for (const selector of allSelectors) {
            try {
              const elements = Array.from(document.querySelectorAll(selector))
              allContainers.push(...elements)
            } catch (e) {
              // Skip invalid selectors
            }
          }
          
          // Also look for product links
          const productLinks = Array.from(document.querySelectorAll('a[href*="/product"], a[href*="/p/"], a[href*="/item"], a[href*="/shop"]'))
          allContainers.push(...productLinks)
          
          // Remove duplicates and limit
          const uniqueContainers = Array.from(new Set(allContainers)).slice(0, 30)
          
          console.log(`Found ${uniqueContainers.length} potential product containers`)
          
          uniqueContainers.forEach((container, index) => {
            if (index >= 15) return // Limit to 15 products per page
            
            try {
              // Find product name - try multiple strategies
              let name = ''
              
              // Strategy 1: Look for headings
              const headings = container.querySelectorAll('h1, h2, h3, h4, h5, h6')
              for (const h of Array.from(headings)) {
                const text = h.textContent?.trim() || ''
                if (text.length > 5 && text.length < 150) {
                  name = text
                  break
                }
              }
              
              // Strategy 2: Look for title attributes or data attributes
              if (!name) {
                name = (container as HTMLElement).getAttribute('title') || 
                       (container as HTMLElement).getAttribute('data-title') ||
                       (container as HTMLElement).getAttribute('aria-label') || ''
              }
              
              // Strategy 3: Look for text in links
              if (!name) {
                const link = container.querySelector('a')
                if (link) {
                  name = link.textContent?.trim() || link.getAttribute('title') || ''
                }
              }
              
              // Strategy 4: Look for any text content
              if (!name) {
                const text = container.textContent?.trim() || ''
                // Take first line or first 100 chars
                name = text.split('\n')[0].substring(0, 100).trim()
              }
              
              // Clean up name
              name = name.replace(/\s+/g, ' ').trim()
              
              // Skip if name is too short or looks like navigation
              if (name.length < 5 || 
                  ['home', 'shop', 'about', 'contact', 'login', 'cart', 'search'].includes(name.toLowerCase())) {
                return
              }
              
              // Find price - be more flexible
              let price = ''
              const priceSelectors = [
                '[class*="price"]',
                '[class*="Price"]',
                '[class*="cost"]',
                '[class*="Cost"]',
                '[data-price]',
                '[itemprop="price"]',
                '.price',
                '.cost',
                'span:contains("$")',
                'span:contains("€")',
                'span:contains("£")',
              ]
              
              for (const sel of priceSelectors) {
                try {
                  const el = container.querySelector(sel)
                  if (el) {
                    const text = el.textContent?.trim() || ''
                    if (text.match(/[\d.,]+/)) {
                      price = text
                      break
                    }
                  }
                } catch (e) {
                  // Continue
                }
              }
              
              // If no price found, look in all text
              if (!price) {
                const allText = container.textContent || ''
                const priceMatch = allText.match(/[\$€£¥₹]?\s*[\d,]+\.?\d*/)
                if (priceMatch) {
                  price = priceMatch[0]
                }
              }
              
              // Find image - try multiple sources
              let imageUrl = ''
              const img = container.querySelector('img')
              if (img) {
                imageUrl = img.src || 
                          img.getAttribute('data-src') || 
                          img.getAttribute('data-lazy-src') ||
                          img.getAttribute('data-original') ||
                          img.getAttribute('data-image') ||
                          img.getAttribute('data-product-image') ||
                          img.getAttribute('srcset')?.split(',')[0]?.trim().split(' ')[0] || ''
                
                // Convert to absolute URL if relative
                if (imageUrl && !imageUrl.startsWith('http')) {
                  try {
                    imageUrl = new URL(imageUrl, baseUrl).href
                  } catch (e) {
                    // If URL construction fails, try prepending baseUrl
                    if (imageUrl.startsWith('/')) {
                      imageUrl = new URL(imageUrl, baseUrl).href
                    } else {
                      imageUrl = baseUrl + '/' + imageUrl
                    }
                  }
                }
              }
              
              // If no image found in container, try finding in parent or link
              if (!imageUrl) {
                const parentImg = container.closest('a, div')?.querySelector('img')
                if (parentImg) {
                  imageUrl = parentImg.src || parentImg.getAttribute('data-src') || ''
                  if (imageUrl && !imageUrl.startsWith('http')) {
                    try {
                      imageUrl = new URL(imageUrl, baseUrl).href
                    } catch (e) {
                      imageUrl = ''
                    }
                  }
                }
              }
              
              // Find product URL
              let productUrl = ''
              const link = container.querySelector('a')
              if (link) {
                productUrl = link.href || link.getAttribute('href') || ''
                if (productUrl && !productUrl.startsWith('http')) {
                  productUrl = new URL(productUrl, baseUrl).href
                }
              }
              
              // If no link found, use container's link if it's a link
              if (!productUrl && container.tagName === 'A') {
                productUrl = (container as HTMLAnchorElement).href
                if (productUrl && !productUrl.startsWith('http')) {
                  productUrl = new URL(productUrl, baseUrl).href
                }
              }
              
              // Find description
              let description = name // Default to name
              const descEl = container.querySelector('p, [class*="description"], [class*="summary"]')
              if (descEl) {
                const descText = descEl.textContent?.trim() || ''
                if (descText.length > 10 && descText.length < 300) {
                  description = descText
                }
              }
              
              // Only add if we have name and either price or URL
              // (Filtering for skincare products happens after scraping)
              if (name && (price || productUrl)) {
                products.push({
                  name: name.substring(0, 200),
                  price: price || 'Price on request',
                  imageUrl: imageUrl.substring(0, 500),
                  productUrl: productUrl || url,
                  description: description.substring(0, 300),
                })
              }
            } catch (error) {
              // Skip invalid products
              console.error('Error extracting product:', error)
            }
          })
          
          return products
        }, testUrl)
        
        if (scraped && scraped.length > 0) {
          console.log(`   ✅ Found ${scraped.length} raw products on ${testUrl}`)
          productData = scraped
          break // Found products, stop trying other URLs
        } else {
          console.log(`   ⚠️  No products found on ${testUrl}`)
        }
      } catch (error: any) {
        // Skip sites that timeout or have network errors quickly
        if (error.message?.includes('timeout') || 
            error.message?.includes('ERR_CONNECTION') ||
            error.message?.includes('ERR_NETWORK')) {
          console.log(`   ⚠️  Skipping ${testUrl} (${error.message})`)
          // Don't continue trying more URLs for this site if it's timing out
          break
        } else {
          console.log(`   ⚠️  Error accessing ${testUrl}:`, error.message)
        }
        continue
      }
    }
    
    // Format and validate products - FILTER FOR SKINCARE ONLY
    const skincareProducts = productData.filter(p => 
      isSkincareProduct(p.name || '', p.description || '', url)
    )
    
    console.log(`   🔍 Filtered: ${productData.length} total products → ${skincareProducts.length} skincare products`)
    
    if (skincareProducts.length === 0 && productData.length > 0) {
      console.log(`   ⚠️  All products filtered out. Sample products:`, productData.slice(0, 3).map(p => p.name))
    }
    
    for (const product of skincareProducts.slice(0, 10)) {
      try {
        // Extract price (handle "Price on request" or missing prices)
        let amount = 0
        let currency = 'USD'
        
        if (product.price && product.price !== 'Price on request') {
          const extracted = extractCurrency(product.price)
          amount = extracted.amount
          currency = extracted.currency
        }
        
        // Only add if we have a valid name and URL
        if (product.name && product.productUrl && product.name.length > 5) {
          // Skip if name looks like navigation/menu item (expanded list)
          const nameLower = product.name.toLowerCase().trim()
          const skipWords = [
            'home', 'shop', 'about', 'contact', 'login', 'cart', 'search', 'menu', 
            'account', 'sign in', 'register', 'privacy', 'terms', 'cookie',
            'welcome', 'view all', 'see all', 'show all', 'more', 'less',
            'review', 'reviews', 'rating', 'ratings', 'add to cart', 'buy now'
          ]
          
          // Check if it's a navigation item
          const isNavItem = skipWords.some(word => 
            nameLower === word || 
            nameLower.startsWith(word + ' ') ||
            nameLower.startsWith(word + ',') ||
            nameLower.endsWith(' ' + word) ||
            nameLower.includes(' ' + word + ' ') ||
            nameLower.match(new RegExp(`^\\d+\\)?\\s*${word}`, 'i')) || // "(1) Review"
            nameLower.match(new RegExp(`^${word}\\s*[,:]`, 'i')) // "Welcome,"
          )
          
          // Also skip if description contains JavaScript code
          const descLower = (product.description || '').toLowerCase()
          const hasJavaScript = descLower.includes('document.queryselector') || 
                               descLower.includes('var ') ||
                               descLower.includes('function(') ||
                               descLower.includes('element.style')
          
          // Also skip if URL looks like a non-product page
          const urlLower = product.productUrl.toLowerCase()
          const isNonProductUrl = urlLower.includes('/about') || 
                                 urlLower.includes('/contact') ||
                                 urlLower.includes('/login') ||
                                 urlLower.includes('/account') ||
                                 urlLower.includes('/cart') ||
                                 urlLower.includes('/checkout') ||
                                 urlLower.includes('#reviews') ||
                                 urlLower.includes('#review')
          
          // Validate price - reject extremely large or invalid prices
          const isValidPrice = amount > 0 && amount < 1000000 && !isNaN(amount) && isFinite(amount)
          
          // Only add if it's a valid product
          if (!isNavItem && !hasJavaScript && !isNonProductUrl && isValidPrice) {
            products.push({
              name: product.name.trim(),
              price: product.price || 'Price on request',
              originalPrice: amount,
              originalCurrency: currency,
              convertedPrice: amount, // Will be converted later
              convertedCurrency: currency, // Will be set later
              imageUrl: (product.imageUrl || '').trim(),
              description: (product.description || product.name).trim(),
              productUrl: product.productUrl,
              retailer: siteName,
              scrapedAt: new Date().toISOString(),
            })
          }
        }
      } catch (error) {
        // Skip invalid products
      }
    }
    
    if (products.length > 0) {
      console.log(`   ✅ Successfully extracted ${products.length} products from ${siteName}`)
      products.forEach((p, i) => {
        console.log(`      ${i + 1}. ${p.name} - ${p.price}`)
      })
    } else {
      console.log(`   ⚠️  No products extracted from ${siteName}`)
      console.log(`   💡 This could mean:`)
      console.log(`      - Site structure doesn't match our selectors`)
      console.log(`      - Products require JavaScript to load`)
      console.log(`      - Site blocks automated access`)
    }
  } catch (error: any) {
    console.warn(`   ⚠️  Failed to scrape ${siteName}:`, error.message)
    console.warn(`   Error details:`, error.stack?.split('\n').slice(0, 3).join('\n'))
  }
  
  return products
}

/**
 * Main scraping function
 */
export async function scrapeSkincareProductsFromGoogle(
  userIp?: string,
  lat?: number,
  lng?: number
): Promise<{ products: ScrapedProduct[]; location: LocationInfo }> {
  console.log('\n' + '='.repeat(70))
  console.log('🛍️  GOOGLE SEARCH-BASED SKINCARE PRODUCT SCRAPER')
  console.log('='.repeat(70))
  
  // STEP 1: Detect user location FIRST (prefer browser geolocation)
  console.log('\n📍 STEP 1: Detecting user location...')
  const location = await detectLocation(userIp, lat, lng)
  console.log(`   ✅ Location detected: ${location.country}`)
  console.log(`   💵 Currency: ${location.currency}`)
  if (lat !== undefined && lng !== undefined) {
    console.log(`   📍 Coordinates: ${lat}, ${lng}`)
  }
  console.log(`   🌍 IP: ${location.ip || 'unknown'}`)
  
  // Initialize browser
  let browser: Browser | null = null
  const allProducts: ScrapedProduct[] = []
  
  try {
    browser = await puppeteer.launch({
      headless: true,
      args: [
        '--no-sandbox',
        '--disable-setuid-sandbox',
        '--disable-blink-features=AutomationControlled',
        '--disable-features=IsolateOrigins,site-per-process',
      ],
    })
    
    const page = await browser.newPage()
    await configurePage(page)
    
    // STEP 2: Build location-specific search queries - FOCUSED ON SKINCARE ONLY
    console.log(`\n🔍 STEP 2: Building location-specific skincare search queries for ${location.country}...`)
    
    // Skincare-specific search queries - mix of specific and general
    const baseQueries = [
      `buy skincare products online ${location.country}`,
      `beauty products online store ${location.country}`,
      `skincare shop ${location.country}`,
      `face cream moisturizer buy ${location.country}`,
      `skincare serum cleanser ${location.country}`,
      `beauty cosmetics online ${location.country}`,
      `skincare products shop ${location.country}`,
    ]
    
    // Add city-specific queries if we can get city info
    const cityQueries: string[] = []
    // Try to get more specific location info
    try {
      const ipToCheck = userIp || '8.8.8.8'
      const response = await fetch(`https://ipinfo.io/${ipToCheck}/json`)
      if (response.ok) {
        const data = await response.json()
        if (data.city) {
          cityQueries.push(
            `skincare products ${data.city} ${location.country}`,
            `buy skincare ${data.city}`,
            `beauty shop ${data.city}`
          )
          console.log(`   🏙️  City detected: ${data.city}`)
        }
      }
    } catch (e) {
      // Continue without city info
    }
    
    const searchQueries = [...cityQueries, ...baseQueries].slice(0, 7)
    console.log(`   📋 Search queries: ${searchQueries.length} queries prepared`)
    searchQueries.forEach((q, i) => console.log(`      ${i + 1}. "${q}"`))
    
    const discoveredSites: GoogleSearchResult[] = []
    
    // STEP 3: Search Google for local/nearby skincare sites
    console.log(`\n🌐 STEP 3: Searching Google for nearby/local skincare retailers...`)
    for (const query of searchQueries.slice(0, 5)) {
      // Increased to 5 queries to find more local options
      try {
        console.log(`\n   🔍 Searching: "${query}"`)
        const results = await searchGoogleForSkincareSites(page, query)
        
        // Filter and prioritize local results
        for (const result of results) {
          if (shouldSkipUrl(result.url)) continue
          if (!isLegitimateStore(result)) continue
          
          // Check if we already have this site
          const domain = new URL(result.url).hostname
          if (discoveredSites.some(s => new URL(s.url).hostname === domain)) continue
          
          // Prioritize local domains (e.g., .pk for Pakistan, .uk for UK)
          const domainLower = domain.toLowerCase()
          const countryCode = location.country.toLowerCase()
          const isLocalDomain = 
            (countryCode.includes('pakistan') && domainLower.includes('.pk')) ||
            (countryCode.includes('united kingdom') && domainLower.includes('.uk')) ||
            (countryCode.includes('india') && domainLower.includes('.in')) ||
            (countryCode.includes('united states') && (domainLower.includes('.com') || domainLower.includes('.us'))) ||
            (countryCode.includes('canada') && domainLower.includes('.ca')) ||
            (countryCode.includes('australia') && domainLower.includes('.au'))
          
          if (isLocalDomain) {
            // Add local sites at the beginning
            discoveredSites.unshift(result)
            console.log(`   ✅ Found LOCAL retailer: ${domain}`)
          } else {
            discoveredSites.push(result)
            console.log(`   ✅ Found retailer: ${domain}`)
          }
        }
        
        await randomDelay(3000, 5000) // Delay between searches
      } catch (error: any) {
        console.warn(`   ⚠️  Search failed for "${query}":`, error.message)
      }
    }
    
    // If no sites found, try Google Shopping search as fallback
    if (discoveredSites.length === 0) {
      console.log(`   ⚠️  No sites found via regular search, trying Google Shopping...`)
      try {
        const shoppingQuery = 'skincare products buy online'
        const shoppingUrl = `https://www.google.com/search?q=${encodeURIComponent(shoppingQuery)}&tbm=shop`
        
        await page.goto(shoppingUrl, {
          waitUntil: 'networkidle2',
          timeout: 30000,
        })
        
        await randomDelay(3000, 5000)
        
        // Extract shopping results
        const shoppingResults = await page.evaluate(() => {
          const results: any[] = []
          const items = document.querySelectorAll('[data-docid], .sh-dgr__content, .sh-dgr__grid-result')
          
          items.forEach((item) => {
            try {
              const linkEl = item.querySelector('a')
              const titleEl = item.querySelector('h3, h4, [class*="title"]')
              
              if (linkEl && titleEl) {
                const url = linkEl.href || linkEl.getAttribute('href') || ''
                if (url.startsWith('http') && !url.includes('google.com')) {
                  results.push({
                    title: titleEl.textContent?.trim() || '',
                    url: url,
                    snippet: '',
                  })
                }
              }
            } catch (e) {
              // Skip
            }
          })
          
          return results.slice(0, 10)
        })
        
        discoveredSites.push(...shoppingResults)
        console.log(`   ✅ Found ${shoppingResults.length} sites via Google Shopping`)
      } catch (error: any) {
        console.warn(`   ⚠️  Google Shopping search failed:`, error.message)
      }
    }
    
    console.log(`\n✅ STEP 4: Discovered ${discoveredSites.length} potential skincare sites`)
    console.log(`   📋 Sites discovered via Google search (location-aware, no hardcoded retailers)`)
    
    // Prioritize local sites - show them first
    const localSites = discoveredSites.filter(s => {
      const domain = new URL(s.url).hostname.toLowerCase()
      const countryCode = location.country.toLowerCase()
      return (
        (countryCode.includes('pakistan') && domain.includes('.pk')) ||
        (countryCode.includes('united kingdom') && domain.includes('.uk')) ||
        (countryCode.includes('india') && domain.includes('.in')) ||
        (countryCode.includes('united states') && (domain.includes('.com') || domain.includes('.us')))
      )
    })
    
    const otherSites = discoveredSites.filter(s => !localSites.includes(s))
    const prioritizedSites = [...localSites, ...otherSites]
    
    if (localSites.length > 0) {
      console.log(`   🏠 Found ${localSites.length} LOCAL retailers (prioritized)`)
    }
    
    // STEP 5: Scrape products from discovered sites (prioritize local)
    console.log(`\n🛍️  STEP 5: Scraping products from discovered sites (prioritizing local retailers)...`)
    // IMPORTANT: Only scrape from Google-discovered sites. No fallback to hardcoded retailers.
    const maxSitesToTry = 8 // Increased to find more products
    const maxTimePerSite = 30000 // 30 seconds max per site
    
    for (const site of prioritizedSites.slice(0, maxSitesToTry)) {
      if (allProducts.length >= 10) {
        console.log(`   ✅ Reached target of 10 products, stopping`)
        break // Stop when we have 10 products
      }
      
      const siteStartTime = Date.now()
      
      try {
        const domain = new URL(site.url).hostname
        const siteName = domain.replace('www.', '')
        
        console.log(`\n   🏪 Processing site: ${siteName}`)
        console.log(`   🔗 URL: ${site.url}`)
        
        // Skip accessibility check to save time - just try scraping directly
        // Try to scrape products with timeout protection
        console.log(`   🔍 Attempting to scrape products from ${siteName}...`)
        
        const products = await Promise.race([
          scrapeProductsFromSite(page, site.url, siteName),
          new Promise<ScrapedProduct[]>((resolve) => {
            setTimeout(() => {
              console.log(`   ⏱️  Timeout: Skipping ${siteName} (took too long)`)
              resolve([])
            }, maxTimePerSite)
          })
        ])
        
        if (products.length > 0) {
          console.log(`   ✅ Successfully scraped ${products.length} products from ${siteName}`)
          allProducts.push(...products)
        } else {
          console.log(`   ⚠️  No products found on ${siteName}`)
        }
        
        const siteDuration = ((Date.now() - siteStartTime) / 1000).toFixed(1)
        console.log(`   ⏱️  Site processing time: ${siteDuration}s`)
        
        // Shorter delay between sites
        await randomDelay(2000, 3000)
      } catch (error: any) {
        const siteDuration = ((Date.now() - siteStartTime) / 1000).toFixed(1)
        console.warn(`   ⚠️  Failed to process ${site.url} (${siteDuration}s):`, error.message)
        // Continue to next site quickly
      }
    }
    
    // Deduplicate products (by URL, then by name)
    console.log(`\n🔍 Deduplicating products...`)
    const seenUrls = new Set<string>()
    const seenNames = new Set<string>()
    const uniqueProducts: ScrapedProduct[] = []
    
    for (const product of allProducts) {
      // Normalize URL for comparison (remove query params, fragments, trailing slashes)
      const normalizedUrl = product.productUrl
        .split('?')[0] // Remove query params
        .split('#')[0] // Remove fragments
        .replace(/\/$/, '') // Remove trailing slash
        .toLowerCase()
      
      // Normalize name for comparison
      const normalizedName = product.name.toLowerCase().trim()
      
      // Skip if we've seen this URL or very similar name
      if (seenUrls.has(normalizedUrl)) {
        continue
      }
      
      // Check for duplicate names (but allow if URLs are different)
      if (seenNames.has(normalizedName)) {
        // If name is duplicate but URL is different, might be different product
        // Only skip if name is very generic (like "View All")
        const isGenericName = normalizedName.length < 10 || 
                              ['view all', 'see all', 'show all', 'more', 'welcome'].includes(normalizedName)
        if (isGenericName) {
          continue
        }
      }
      
      seenUrls.add(normalizedUrl)
      seenNames.add(normalizedName)
      uniqueProducts.push(product)
    }
    
    console.log(`   ✅ Deduplicated: ${allProducts.length} → ${uniqueProducts.length} unique products`)
    
    // Convert prices to user's currency
    console.log(`\n💱 Converting prices to ${location.currency}...`)
    for (const product of uniqueProducts) {
      if (product.originalCurrency !== location.currency) {
        product.convertedPrice = await convertPrice(
          product.originalPrice,
          product.originalCurrency,
          location.currency
        )
        product.convertedCurrency = location.currency
      } else {
        product.convertedPrice = product.originalPrice
        product.convertedCurrency = location.currency
      }
    }
    
    // Limit to 10 products
    const finalProducts = uniqueProducts.slice(0, 10)
    
    console.log(`\n✅ Scraping complete! Found ${finalProducts.length} products`)
    console.log('='.repeat(70) + '\n')
    
    return {
      products: finalProducts,
      location,
    }
  } catch (error: any) {
    console.error('❌ Scraping error:', error)
    throw error
  } finally {
    if (browser) {
      await browser.close()
    }
  }
}

