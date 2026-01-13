/**
 * Web Scraper Configuration
 * 
 * This file contains configuration for different e-commerce websites
 * including selectors, URLs, and scraping parameters.
 */

export interface ScraperConfig {
  name: string
  baseUrl: string
  searchUrl: string
  selectors: {
    productContainer: string
    title: string
    price: string
    link: string
    image: string
    nextPage?: string
  }
  pagination?: {
    enabled: boolean
    maxPages?: number
    urlPattern?: string
  }
  delays: {
    min: number // milliseconds
    max: number // milliseconds
  }
  userAgent: string
}

/**
 * Sephora.com scraper configuration
 */
export const sephoraConfig: ScraperConfig = {
  name: 'Sephora',
  baseUrl: 'https://www.sephora.com',
  searchUrl: 'https://www.sephora.com/search',
  selectors: {
    productContainer: '[data-comp="ProductGridItem"]',
    title: '[data-comp="ProductTile"] h3, [data-comp="ProductTile"] a[data-at="product_tile_name"]',
    price: '[data-comp="Price"] span, .css-1f35l9e',
    link: 'a[data-at="product_tile_link"]',
    image: 'img[data-comp="ProductTileImage"], img[data-at="product_tile_image"]',
    nextPage: 'a[aria-label="Next page"], button[aria-label="Next page"]',
  },
  pagination: {
    enabled: true,
    maxPages: 3,
    urlPattern: '?currentPage={page}',
  },
  delays: {
    min: 2000,
    max: 5000,
  },
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
}

/**
 * Amazon.com scraper configuration
 */
export const amazonConfig: ScraperConfig = {
  name: 'Amazon',
  baseUrl: 'https://www.amazon.com',
  searchUrl: 'https://www.amazon.com/s',
  selectors: {
    productContainer: '[data-component-type="s-search-result"]',
    title: 'h2 a span, h2 span',
    price: '.a-price-whole, .a-price .a-offscreen',
    link: 'h2 a',
    image: 'img.s-image',
    nextPage: 'a[aria-label="Go to next page"]',
  },
  pagination: {
    enabled: true,
    maxPages: 3,
    urlPattern: '&page={page}',
  },
  delays: {
    min: 3000,
    max: 6000,
  },
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
}

/**
 * Daraz.pk scraper configuration (Pakistan)
 */
export const darazConfig: ScraperConfig = {
  name: 'Daraz',
  baseUrl: 'https://www.daraz.pk',
  searchUrl: 'https://www.daraz.pk/catalog/',
  selectors: {
    productContainer: '.box--ujueT, [data-qa-locator="product-item"], .gridItem--Yd0sa, [data-qa-locator="general-products"] > div',
    title: '.title--wFj93, .product-title, a[title], [class*="title"]',
    price: '.price--NVB62, .price-current, .product-price, [class*="price"]',
    link: 'a[href*="/products/"], a[href*="/p/"]',
    image: 'img[src*="images.daraz"], .product-image img, img[data-src]',
    nextPage: 'a[aria-label="Next"], .ant-pagination-next',
  },
  pagination: {
    enabled: true,
    maxPages: 2,
    urlPattern: '?page={page}',
  },
  delays: {
    min: 2000,
    max: 5000,
  },
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
}

/**
 * iHerb.com scraper configuration
 */
export const iherbConfig: ScraperConfig = {
  name: 'iHerb',
  baseUrl: 'https://www.iherb.com',
  searchUrl: 'https://www.iherb.com/search',
  selectors: {
    productContainer: '.product-cell, .product-item, [data-product-id]',
    title: '.product-title, .product-title a, h3 a',
    price: '.product-price, .price, [class*="price"]',
    link: '.product-title a, h3 a, a[href*="/products/"]',
    image: '.product-image img, img[data-src], img[src*="iherb"]',
    nextPage: 'a[aria-label="Next"], .pagination-next',
  },
  pagination: {
    enabled: true,
    maxPages: 2,
    urlPattern: '?p={page}',
  },
  delays: {
    min: 2000,
    max: 5000,
  },
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
}

/**
 * Boots.com scraper configuration (UK)
 */
export const bootsConfig: ScraperConfig = {
  name: 'Boots',
  baseUrl: 'https://www.boots.com',
  searchUrl: 'https://www.boots.com/search',
  selectors: {
    productContainer: '.product-item, [data-product-id], .product-tile',
    title: '.product-name, .product-title, h3 a',
    price: '.product-price, .price, [class*="price"]',
    link: '.product-name a, h3 a, a[href*="/products/"]',
    image: '.product-image img, img[data-src], img[src*="boots"]',
    nextPage: 'a[aria-label="Next"], .pagination-next',
  },
  pagination: {
    enabled: true,
    maxPages: 2,
    urlPattern: '?page={page}',
  },
  delays: {
    min: 2000,
    max: 5000,
  },
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
}

/**
 * Lookfantastic.com scraper configuration
 */
export const lookfantasticConfig: ScraperConfig = {
  name: 'Lookfantastic',
  baseUrl: 'https://www.lookfantastic.com',
  searchUrl: 'https://www.lookfantastic.com/search',
  selectors: {
    productContainer: '.productBlock, .product-item, [data-product-id]',
    title: '.productBlock_title, .product-title, h3 a',
    price: '.productBlock_price, .price, [class*="price"]',
    link: '.productBlock_title a, h3 a, a[href*="/products/"]',
    image: '.productBlock_image img, img[data-src], img[src*="lookfantastic"]',
    nextPage: 'a[aria-label="Next"], .pagination-next',
  },
  pagination: {
    enabled: true,
    maxPages: 2,
    urlPattern: '?page={page}',
  },
  delays: {
    min: 2000,
    max: 5000,
  },
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
}

/**
 * Dermstore.com scraper configuration
 */
export const dermstoreConfig: ScraperConfig = {
  name: 'Dermstore',
  baseUrl: 'https://www.dermstore.com',
  searchUrl: 'https://www.dermstore.com/search',
  selectors: {
    productContainer: '.product-tile, .product-item, [data-product-id]',
    title: '.product-name, .product-title, h3 a',
    price: '.product-price, .price, [class*="price"]',
    link: '.product-name a, h3 a, a[href*="/products/"]',
    image: '.product-image img, img[data-src], img[src*="dermstore"]',
    nextPage: 'a[aria-label="Next"], .pagination-next',
  },
  pagination: {
    enabled: true,
    maxPages: 2,
    urlPattern: '?page={page}',
  },
  delays: {
    min: 2000,
    max: 5000,
  },
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
}

/**
 * Ulta.com scraper configuration
 */
export const ultaConfig: ScraperConfig = {
  name: 'Ulta',
  baseUrl: 'https://www.ulta.com',
  searchUrl: 'https://www.ulta.com/search',
  selectors: {
    productContainer: '.product-item, [data-product-id], .product-tile',
    title: '.product-title, .product-name, h3 a',
    price: '.product-price, .price, [class*="price"]',
    link: '.product-title a, h3 a, a[href*="/products/"]',
    image: '.product-image img, img[data-src], img[src*="ulta"]',
    nextPage: 'a[aria-label="Next"], .pagination-next',
  },
  pagination: {
    enabled: true,
    maxPages: 2,
    urlPattern: '?page={page}',
  },
  delays: {
    min: 2000,
    max: 5000,
  },
  userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
}

/**
 * Get configuration for a specific retailer
 */
export function getConfig(retailer: string): ScraperConfig | null {
  const retailerLower = retailer.toLowerCase()
  const configs: Record<string, ScraperConfig> = {
    sephora: sephoraConfig,
    amazon: amazonConfig,
    daraz: darazConfig,
    'daraz.pk': darazConfig,
    'daraz pk': darazConfig,
    iherb: iherbConfig,
    boots: bootsConfig,
    lookfantastic: lookfantasticConfig,
    dermstore: dermstoreConfig,
    ulta: ultaConfig,
  }
  
  return configs[retailerLower] || null
}

/**
 * All available scraper configurations
 */
export const allConfigs: ScraperConfig[] = [
  sephoraConfig,
  amazonConfig,
  darazConfig,
  iherbConfig,
  bootsConfig,
  lookfantasticConfig,
  dermstoreConfig,
  ultaConfig,
]


