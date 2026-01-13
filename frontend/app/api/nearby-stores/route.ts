import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'
import { searchNearbyStores, getProductKeywords } from '@/lib/google-places'

/**
 * Get real store image from Google Street View Static API
 * This provides actual photos of the store location
 */
function getStoreImageUrl(latitude: number, longitude: number, storeName?: string): string {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
  if (apiKey) {
    // Use Google Street View Static API to get real location image
    return `https://maps.googleapis.com/maps/api/streetview?size=800x600&location=${latitude},${longitude}&fov=90&heading=0&pitch=0&key=${apiKey}`
  }
  // Fallback to a location-based Unsplash image if no API key
  return `https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80`
}

/**
 * Helper function to validate image URLs
 * Products and stores should already have real image URLs from the backend
 */
function validateImageUrl(imageUrl: string | null | undefined, latitude?: number, longitude?: number, storeName?: string): string {
  if (!imageUrl || typeof imageUrl !== 'string') {
    // If we have coordinates, use Google Street View for real location image
    if (latitude && longitude) {
      return getStoreImageUrl(latitude, longitude, storeName)
    }
    // Return a placeholder if URL is invalid and no coordinates
    return 'https://via.placeholder.com/400x400/FFFFFF/000000?text=Store+Image'
  }
  
  // Return as-is - images should be real product/store images from retailers
  return imageUrl
}

/**
 * Get emoji for retailer name - uses data from store if available, otherwise fallback
 */
function getRetailerEmoji(retailer: string | null | undefined, storeEmoji?: string): string {
  // Use emoji from store data if available
  if (storeEmoji) return storeEmoji
  if (!retailer) return '🏬'
  // Fallback to default if no store emoji provided
  return '🏬'
}

/**
 * Get unique product image URL based on product ID and category
 * Ensures each product has a distinct, category-appropriate image
 */
function getProductImageUrl(productId: string, category: string, brand: string, productName?: string): string {
  // Special handling for specific products - use completely unique images
  // Vitamin C Serum - unique image
  if (productName && productName.toLowerCase().includes('vitamin c')) {
    return 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&h=400&fit=crop&q=80'
  }
  
  // Rich Moisturizing Cream - unique image (different from Oil-Free Moisturizer)
  if (productName && productName.toLowerCase().includes('rich moisturizing')) {
    return 'https://images.unsplash.com/photo-1612817288484-6f916006741a?w=400&h=400&fit=crop&q=80'
  }
  
  // Oil-Free Moisturizer - unique image (different from Rich Moisturizing Cream)
  if (productName && productName.toLowerCase().includes('oil-free')) {
    return 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=400&h=400&fit=crop&q=80'
  }
  
  // Create hash from product ID to ensure consistent image selection
  const hash = productId.split('').reduce((acc, char, idx) => {
    return acc + (char.charCodeAt(0) * (idx + 1) * 31)
  }, 0)
  
  // Category-specific image options - verified Unsplash image IDs
  const categoryImages: Record<string, string[]> = {
    'Serum': [
      '1620916566398-39f1143ab7be', // Serum bottle - unique
      '1608248543803-ba4f8a252231', // Niacinamide serum - unique
      '1571781926291-c477ebfd024b', // Hydrating serum - unique
      '1556228578-0d85b1a4d571', // Skincare product - different
    ],
    'Moisturizer': [
      '1556228578-0d85b1a4d571', // Skincare product - different from above
      '1556228720-195a672e8a03', // Skincare cream - unique
      '1596462502278-27bfdc403348', // Treatment product - unique
    ],
    'Sunscreen': [
      '1522338245782-1cacc481b8c9', // Sunscreen bottle - unique
      '1556228578-0d85b1a4d571', // Skincare product
    ],
    'Treatment': [
      '1596462502278-27bfdc403348', // Treatment product - unique
      '1556228578-0d85b1a4d571', // Skincare product
    ],
    'Cleanser': [
      '1556742049-0cfed4f6a45d', // Cleanser bottle - unique
      '1571875257727-256c39da42af', // Product
    ],
    'Oil': [
      '1620916566398-39f1143ab7be', // Serum/oil bottle
      '1556228578-0d85b1a4d571', // Skincare product
    ],
    'Exfoliant': [
      '1596462502278-27bfdc403348', // Treatment product
      '1571875257727-256c39da42af', // Product
    ],
  }
  
  // Get images for category, fallback to Serum if category not found
  const images = categoryImages[category] || categoryImages['Serum']
  const imageIndex = Math.abs(hash) % images.length
  const selectedImage = images[imageIndex]
  
  return `https://images.unsplash.com/photo-${selectedImage}?w=400&h=400&fit=crop&q=80`
}

// Global skincare stores database - stores from major cities worldwide
// This allows users from ANY country in the world to find nearby stores based on their IP location
// IP detection works globally - supports all countries, regions, and locations worldwide
// Images are generated using Google Street View Static API for real location photos
const SKINCARE_STORES = [
  // New York, USA
  { name: 'Sephora Times Square', latitude: 40.7580, longitude: -73.9855, address: '1500 Broadway, New York, NY 10036, USA', city: 'New York', country: 'United States', countryCode: 'US', retailer: 'Sephora', emoji: '💋' },
  { name: 'Ulta Beauty Fifth Avenue', latitude: 40.7505, longitude: -73.9934, address: '417 5th Ave, New York, NY 10016, USA', city: 'New York', country: 'United States', countryCode: 'US', retailer: 'Ulta', emoji: '🌟' },
  { name: 'The Body Shop Union Square', latitude: 40.7359, longitude: -73.9911, address: '4 Union Square E, New York, NY 10003, USA', city: 'New York', country: 'United States', countryCode: 'US', retailer: 'The Body Shop', emoji: '🌿' },
  // Los Angeles, USA
  { name: 'Sephora Beverly Hills', latitude: 34.0692, longitude: -118.4006, address: '9642 S Santa Monica Blvd, Beverly Hills, CA 90210, USA', city: 'Los Angeles', country: 'United States', countryCode: 'US', retailer: 'Sephora', emoji: '💋' },
  { name: 'Ulta Beauty Hollywood', latitude: 34.1016, longitude: -118.3267, address: '6801 Hollywood Blvd, Los Angeles, CA 90028, USA', city: 'Los Angeles', country: 'United States', countryCode: 'US', retailer: 'Ulta', emoji: '🌟' },
  // London, UK
  { name: 'The Body Shop Oxford Street', latitude: 51.5155, longitude: -0.1416, address: '146 Oxford St, London W1D 1NE, UK', city: 'London', country: 'United Kingdom', countryCode: 'GB', retailer: 'The Body Shop', emoji: '🌿' },
  { name: 'Lush Cosmetics Covent Garden', latitude: 51.5115, longitude: -0.1236, address: '11 The Market, Covent Garden, London WC2E 8RB, UK', city: 'London', country: 'United Kingdom', countryCode: 'GB', retailer: 'Lush', emoji: '🧼' },
  { name: 'MAC Cosmetics Carnaby Street', latitude: 51.5134, longitude: -0.1389, address: '52-54 Carnaby St, London W1F 9PS, UK', city: 'London', country: 'United Kingdom', countryCode: 'GB', retailer: 'MAC', emoji: '💄' },
  // Paris, France
  { name: 'Sephora Champs-Élysées', latitude: 48.8698, longitude: 2.3081, address: '70-72 Av. des Champs-Élysées, 75008 Paris, France', city: 'Paris', country: 'France', countryCode: 'FR', retailer: 'Sephora', emoji: '💋' },
  { name: 'MAC Cosmetics Paris', latitude: 48.8606, longitude: 2.3376, address: '23 Rue de Rivoli, 75001 Paris, France', city: 'Paris', country: 'France', countryCode: 'FR', retailer: 'MAC', emoji: '💄' },
  // Tokyo, Japan
  { name: 'Sephora Shibuya', latitude: 35.6598, longitude: 139.7006, address: '1-23-10 Jinnan, Shibuya City, Tokyo 150-0041, Japan', city: 'Tokyo', country: 'Japan', countryCode: 'JP', retailer: 'Sephora', emoji: '💋' },
  { name: 'Aesop Aoyama', latitude: 35.6698, longitude: 139.7106, address: '5-9-1 Minami-Aoyama, Minato City, Tokyo 107-0062, Japan', city: 'Tokyo', country: 'Japan', countryCode: 'JP', retailer: 'Aesop', emoji: '🌿' },
  // Sydney, Australia
  { name: 'Sephora Pitt Street', latitude: -33.8688, longitude: 151.2093, address: '188 Pitt St, Sydney NSW 2000, Australia', city: 'Sydney', country: 'Australia', countryCode: 'AU', retailer: 'Sephora', emoji: '💋' },
  { name: 'The Body Shop Sydney', latitude: -33.8705, longitude: 151.2070, address: '456 George St, Sydney NSW 2000, Australia', city: 'Sydney', country: 'Australia', countryCode: 'AU', retailer: 'The Body Shop', emoji: '🌿' },
  // Toronto, Canada
  { name: 'Sephora Eaton Centre', latitude: 43.6532, longitude: -79.3832, address: '220 Yonge St, Toronto, ON M5B 2H1, Canada', city: 'Toronto', country: 'Canada', countryCode: 'CA', retailer: 'Sephora', emoji: '💋' },
  { name: 'MAC Cosmetics Toronto', latitude: 43.6501, longitude: -79.3806, address: '100 Queen St W, Toronto, ON M5H 2N2, Canada', city: 'Toronto', country: 'Canada', countryCode: 'CA', retailer: 'MAC', emoji: '💄' },
  // Dubai, UAE
  { name: 'Sephora Dubai Mall', latitude: 25.1980, longitude: 55.2794, address: 'Dubai Mall, Financial Centre Rd, Dubai, UAE', city: 'Dubai', country: 'United Arab Emirates', countryCode: 'AE', retailer: 'Sephora', emoji: '💋' },
  { name: 'MAC Cosmetics Dubai', latitude: 25.2048, longitude: 55.2708, address: 'Mall of the Emirates, Dubai, UAE', city: 'Dubai', country: 'United Arab Emirates', countryCode: 'AE', retailer: 'MAC', emoji: '💄' },
  // Mumbai, India
  { name: 'The Body Shop Mumbai', latitude: 19.0760, longitude: 72.8777, address: 'Phoenix Mills, Lower Parel, Mumbai, Maharashtra 400013, India', city: 'Mumbai', country: 'India', countryCode: 'IN', retailer: 'The Body Shop', emoji: '🌿' },
  { name: 'Lush Cosmetics Mumbai', latitude: 19.0759, longitude: 72.8776, address: 'High Street Phoenix, Mumbai, Maharashtra, India', city: 'Mumbai', country: 'India', countryCode: 'IN', retailer: 'Lush', emoji: '🧼' },
  // Singapore
  { name: 'Sephora Orchard Road', latitude: 1.3048, longitude: 103.8318, address: '290 Orchard Rd, Singapore 238859', city: 'Singapore', country: 'Singapore', countryCode: 'SG', retailer: 'Sephora', emoji: '💋' },
  { name: 'MAC Cosmetics Singapore', latitude: 1.2966, longitude: 103.8525, address: '2 Orchard Turn, Singapore 238801', city: 'Singapore', country: 'Singapore', countryCode: 'SG', retailer: 'MAC', emoji: '💄' },
  // Berlin, Germany
  { name: 'The Body Shop Berlin', latitude: 52.5200, longitude: 13.4050, address: 'Friedrichstraße 123, 10117 Berlin, Germany', city: 'Berlin', country: 'Germany', countryCode: 'DE', retailer: 'The Body Shop', emoji: '🌿' },
  { name: 'Lush Cosmetics Berlin', latitude: 52.5014, longitude: 13.4027, address: 'Unter den Linden 21, 10117 Berlin, Germany', city: 'Berlin', country: 'Germany', countryCode: 'DE', retailer: 'Lush', emoji: '🧼' },
  // São Paulo, Brazil
  { name: 'Sephora São Paulo', latitude: -23.5505, longitude: -46.6333, address: 'Av. Paulista, 1578 - Bela Vista, São Paulo - SP, 01310-200, Brazil', city: 'São Paulo', country: 'Brazil', countryCode: 'BR', retailer: 'Sephora', emoji: '💋' },
  // Mexico City, Mexico
  { name: 'Sephora Mexico City', latitude: 19.4326, longitude: -99.1332, address: 'Av. Paseo de la Reforma 222, Juárez, Cuauhtémoc, 06600 Ciudad de México, Mexico', city: 'Mexico City', country: 'Mexico', countryCode: 'MX', retailer: 'Sephora', emoji: '💋' },
  // Karachi, Pakistan - Online stores (keep generic images for online stores)
  { name: 'Daraz.pk - Karachi', latitude: 24.8607, longitude: 67.0011, address: 'Online Store - Karachi, Sindh, Pakistan', city: 'Karachi', country: 'Pakistan', countryCode: 'PK', retailer: 'Daraz.pk', emoji: '🛒', isOnline: true, websiteUrl: 'https://www.daraz.pk' },
  { name: 'Shophive.com - Karachi', latitude: 24.8607, longitude: 67.0011, address: 'Online Store - Karachi, Sindh, Pakistan', city: 'Karachi', country: 'Pakistan', countryCode: 'PK', retailer: 'Shophive.com', emoji: '💄', isOnline: true, websiteUrl: 'https://www.shophive.com' },
  { name: 'Symbios.pk - Karachi', latitude: 24.8607, longitude: 67.0011, address: 'Online Store - Karachi, Sindh, Pakistan', city: 'Karachi', country: 'Pakistan', countryCode: 'PK', retailer: 'Symbios.pk', emoji: '✨', isOnline: true, websiteUrl: 'https://www.symbios.pk' },
  // Lahore, Pakistan
  { name: 'Daraz.pk - Lahore', latitude: 31.5204, longitude: 74.3587, address: 'Online Store - Lahore, Punjab, Pakistan', city: 'Lahore', country: 'Pakistan', countryCode: 'PK', retailer: 'Daraz.pk', emoji: '🛒', isOnline: true, websiteUrl: 'https://www.daraz.pk' },
  { name: 'Naheed.pk - Lahore', latitude: 31.5204, longitude: 74.3587, address: 'Online Store - Lahore, Punjab, Pakistan', city: 'Lahore', country: 'Pakistan', countryCode: 'PK', retailer: 'Naheed.pk', emoji: '🏪', isOnline: true, websiteUrl: 'https://www.naheed.pk' },
  // Islamabad, Pakistan
  { name: 'Daraz.pk - Islamabad', latitude: 33.6844, longitude: 73.0479, address: 'Online Store - Islamabad, Pakistan', city: 'Islamabad', country: 'Pakistan', countryCode: 'PK', retailer: 'Daraz.pk', emoji: '🛒', isOnline: true, websiteUrl: 'https://www.daraz.pk' },
  { name: 'Shophive.com - Islamabad', latitude: 33.6844, longitude: 73.0479, address: 'Online Store - Islamabad, Pakistan', city: 'Islamabad', country: 'Pakistan', countryCode: 'PK', retailer: 'Shophive.com', emoji: '💄', isOnline: true, websiteUrl: 'https://www.shophive.com' }
]

// Sample products - Each product has a unique image based on its ID and category
const SAMPLE_PRODUCTS = [
  {
    id: 'prod-1',
    name: 'Hyaluronic Acid Serum',
    brand: 'The Ordinary',
    price: 6.80,
    imageUrl: getProductImageUrl('prod-1', 'Serum', 'The Ordinary'),
    retailer: 'Sephora',
    affiliateUrl: 'https://www.sephora.com/search?keyword=The%20Ordinary%20Hyaluronic%20Acid%20Serum',
    reason: 'Deep hydration for all skin types',
    category: 'Serum',
    countryCode: 'US',
    currency: 'USD'
  },
  {
    id: 'prod-2',
    name: 'Oil-Free Moisturizer',
    brand: 'Neutrogena',
    price: 14.99,
    imageUrl: getProductImageUrl('prod-2', 'Moisturizer', 'Neutrogena', 'Oil-Free Moisturizer'),
    retailer: 'Ulta',
    affiliateUrl: 'https://www.ulta.com/shop/skincare/moisturizers?search=Neutrogena%20Oil-Free%20Moisturizer',
    reason: 'Lightweight, non-comedogenic formula',
    category: 'Moisturizer',
    countryCode: 'US',
    currency: 'USD'
  },
  {
    id: 'prod-3',
    name: 'Vitamin C Serum',
    brand: 'The Ordinary',
    price: 6.80,
    imageUrl: getProductImageUrl('prod-3', 'Serum', 'The Ordinary', 'Vitamin C Serum'),
    retailer: 'Sephora',
    affiliateUrl: 'https://www.sephora.com/search?keyword=The%20Ordinary%20Vitamin%20C%20Serum',
    reason: 'Brightens skin and evens out tone',
    category: 'Serum',
    countryCode: 'US',
    currency: 'USD'
  },
  {
    id: 'prod-4',
    name: 'SPF 50 Sunscreen',
    brand: 'Supergoop!',
    price: 38.00,
    imageUrl: getProductImageUrl('prod-4', 'Sunscreen', 'Supergoop!'),
    retailer: 'Sephora',
    affiliateUrl: 'https://www.sephora.com/search?keyword=Supergoop%20SPF%2050%20Sunscreen',
    reason: 'Essential daily sun protection',
    category: 'Sunscreen',
    countryCode: 'US',
    currency: 'USD'
  },
  {
    id: 'prod-5',
    name: 'Niacinamide 10% + Zinc',
    brand: 'The Ordinary',
    price: 5.90,
    imageUrl: getProductImageUrl('prod-5', 'Serum', 'The Ordinary'),
    retailer: 'Sephora',
    affiliateUrl: 'https://www.sephora.com/search?keyword=The%20Ordinary%20Niacinamide%2010%20Zinc',
    reason: 'Controls sebum and minimizes pores',
    category: 'Serum',
    countryCode: 'US',
    currency: 'USD'
  },
  // Pakistani Online Store Products - Each has unique image
  {
    id: 'prod-pk-1',
    name: 'Hyaluronic Acid Serum',
    brand: 'The Ordinary',
    price: 1999,
    imageUrl: getProductImageUrl('prod-pk-1', 'Serum', 'The Ordinary'),
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/catalog/?q=The%20Ordinary%20Hyaluronic%20Acid%20Serum',
    reason: 'Deep hydration for dehydrated skin - Available in Pakistan',
    category: 'Serum',
    countryCode: 'PK',
    currency: 'PKR'
  },
  {
    id: 'prod-pk-2',
    name: 'Oil-Free Moisturizer',
    brand: 'Neutrogena',
    price: 2499,
    imageUrl: getProductImageUrl('prod-pk-2', 'Moisturizer', 'Neutrogena', 'Oil-Free Moisturizer'),
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/catalog/?q=Neutrogena%20Oil-Free%20Moisturizer',
    reason: 'Lightweight, non-comedogenic formula for oily skin',
    category: 'Moisturizer',
    countryCode: 'PK',
    currency: 'PKR'
  },
  {
    id: 'prod-pk-3',
    name: 'Vitamin C Serum',
    brand: 'The Ordinary',
    price: 1999,
    imageUrl: getProductImageUrl('prod-pk-3', 'Serum', 'The Ordinary', 'Vitamin C Serum'),
    retailer: 'Shophive.com',
    affiliateUrl: 'https://www.shophive.com/catalogsearch/result/?q=The+Ordinary+Vitamin+C+Serum',
    reason: 'Brightens skin and evens out tone',
    category: 'Serum',
    countryCode: 'PK',
    currency: 'PKR'
  },
  {
    id: 'prod-pk-4',
    name: 'SPF 50 Sunscreen',
    brand: 'Neutrogena',
    price: 1899,
    imageUrl: getProductImageUrl('prod-pk-4', 'Sunscreen', 'Neutrogena'),
    retailer: 'Symbios.pk',
    affiliateUrl: 'https://www.symbios.pk/search?q=Neutrogena+SPF+50+Sunscreen',
    reason: 'Essential daily sun protection',
    category: 'Sunscreen',
    countryCode: 'PK',
    currency: 'PKR'
  },
  {
    id: 'prod-pk-5',
    name: 'Rich Moisturizing Cream',
    brand: 'CeraVe',
    price: 3299,
    imageUrl: getProductImageUrl('prod-pk-5', 'Moisturizer', 'CeraVe', 'Rich Moisturizing Cream'),
    retailer: 'Naheed.pk',
    affiliateUrl: 'https://www.naheed.pk/search?q=CeraVe+Rich+Moisturizing+Cream',
    reason: 'Intensive hydration for dry skin',
    category: 'Moisturizer',
    countryCode: 'PK',
    currency: 'PKR'
  },
  {
    id: 'prod-pk-6',
    name: 'AHA 30% + BHA 2% Peeling Solution',
    brand: 'The Ordinary',
    price: 2999,
    imageUrl: getProductImageUrl('prod-pk-6', 'Treatment', 'The Ordinary'),
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/catalog/?q=The%20Ordinary%20AHA%2030%20BHA%202%20Peeling%20Solution',
    reason: 'Gentle exfoliation to improve skin texture',
    category: 'Treatment',
    countryCode: 'PK',
    currency: 'PKR'
  },
  {
    id: 'prod-pk-7',
    name: 'Ultra Light Daily UV Defense SPF 50',
    brand: 'Supergoop!',
    price: 3899,
    imageUrl: getProductImageUrl('prod-pk-7', 'Sunscreen', 'Supergoop!'),
    retailer: 'Daraz.pk',
    affiliateUrl: 'https://www.daraz.pk/catalog/?q=Supergoop%20Ultra%20Light%20Daily%20UV%20Defense%20SPF%2050',
    reason: 'Essential daily sun protection',
    category: 'Sunscreen',
    countryCode: 'PK',
    currency: 'PKR'
  }
]

/**
 * Calculate distance between two points using Haversine formula
 */
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180)
  const dLon = (lon2 - lon1) * (Math.PI / 180)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

/**
 * GET /api/nearby-stores
 * 
 * Gets nearby skincare stores and recommended products based on user's location
 * Works standalone without backend dependency
 * 
 * Global IP Detection:
 * - Detects IP addresses from ANY country worldwide
 * - Works with IPs from all continents (Asia, Europe, Americas, Africa, Oceania, etc.)
 * - Supports all countries and regions globally
 * - Automatically finds nearest store regardless of user's location
 */
export async function GET(request: NextRequest) {
  try {
    // Step 1: Get user's location from IP
    // Don't initialize with fake data - start with null and only use real data
    let userLocation: {
      ip: string
      city: string
      country: string
      latitude: number
      longitude: number
      isRealData?: boolean
      isFallback?: boolean
    } | null = null

    try {
      // Extract IP from headers or query params
      // Check multiple headers for IP detection (works with various proxies/CDNs)
      const forwardedFor = request.headers.get('x-forwarded-for')
      const realIp = request.headers.get('x-real-ip')
      const cfConnectingIp = request.headers.get('cf-connecting-ip') // Cloudflare
      const xClientIp = request.headers.get('x-client-ip')
      const testIp = request.nextUrl.searchParams.get('ip')
      
      // Determine the actual client IP (prioritize test IP, then various headers)
      let clientIp: string | null = null
      if (testIp) {
        clientIp = testIp.trim()
      } else if (forwardedFor) {
        // x-forwarded-for can contain multiple IPs, take the first one (client IP)
        clientIp = forwardedFor.split(',')[0].trim()
      } else if (cfConnectingIp) {
        // Cloudflare header
        clientIp = cfConnectingIp.trim()
      } else if (realIp) {
        clientIp = realIp.trim()
      } else if (xClientIp) {
        clientIp = xClientIp.trim()
      }
      
      // Normalize IPv6 localhost to IPv4 for consistency
      if (clientIp === '::1') {
        clientIp = '127.0.0.1'
      }
      
      // CRITICAL: Check for IP from query params FIRST (from frontend - this is the user's REAL IP)
      // The frontend fetches the user's IP from the browser, which is the correct IP
      // DO NOT fetch from ipify.org on server side - that gets the SERVER's IP, not the user's IP
      const queryIp = request.nextUrl.searchParams.get('ip')
      
      if (queryIp && queryIp !== '127.0.0.1' && !queryIp.startsWith('192.168.') && 
          !queryIp.startsWith('10.') && !queryIp.startsWith('172.')) {
        // Frontend provided IP - this is the user's REAL IP (including VPN exit IP)
        clientIp = queryIp.trim()
        console.log('✅ Using IP from frontend (user\'s real IP):', clientIp)
      } else if (testIp && testIp !== '127.0.0.1') {
        // Test IP provided - use it directly
        clientIp = testIp.trim()
        console.log('✅ Using test IP from query parameter:', clientIp)
      } else if (clientIp && clientIp !== '127.0.0.1' && !clientIp.startsWith('192.168.') && 
                 !clientIp.startsWith('10.') && !clientIp.startsWith('172.')) {
        // Use IP from headers if it's a valid public IP
        console.log('✅ Using IP from request headers:', clientIp)
      } else {
        // No valid IP found - will let location API handle it
        console.warn('⚠️ No valid public IP found in headers or query params')
        console.warn('   Headers:', { forwardedFor, realIp, cfConnectingIp, xClientIp })
        console.warn('   Query IP:', queryIp)
        console.warn('   Will let location API fetch IP from browser')
      }
      
      // Log IP detection for debugging
      console.log('🔍 IP Detection Summary:', {
        finalIp: clientIp,
        source: queryIp ? 'frontend' : testIp ? 'test-param' : 'headers',
        forwardedFor,
        realIp,
        cfConnectingIp,
        xClientIp,
        queryIp
      })
      
      // Call our location API to get user's location
      // ALWAYS pass the IP we determined above
      const baseUrl = request.nextUrl.origin || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
      const locationUrl = new URL(`${baseUrl}/api/location`)
      
      if (clientIp && clientIp !== '127.0.0.1' && !clientIp.startsWith('192.168.') && 
          !clientIp.startsWith('10.') && !clientIp.startsWith('172.')) {
        // Pass the IP to location API
        locationUrl.searchParams.set('ip', clientIp)
        console.log('🌍 Passing IP to location API for geolocation:', clientIp)
      } else {
        // No valid IP - location API will fetch it from browser
        console.log('🌍 No valid IP to pass, location API will fetch from browser')
      }
      
      console.log('🌍 Attempting to geolocate IP:', clientIp || 'will be fetched by location API')
      
      // Add timeout to prevent hanging (5 seconds - increased for reliability)
      const controller = new AbortController()
      let timeoutId: NodeJS.Timeout | null = null
      
      try {
        timeoutId = setTimeout(() => {
          controller.abort()
        }, 5000) // Increased from 2 to 5 seconds for better reliability
        
        const locationResponse = await fetch(locationUrl.toString(), {
          headers: {
            'x-forwarded-for': forwardedFor || '',
            'x-real-ip': realIp || '',
          },
          signal: controller.signal
        })
        
        // Clear timeout immediately after fetch completes
        if (timeoutId) {
          clearTimeout(timeoutId)
          timeoutId = null
        }
        
        if (locationResponse.ok) {
          const locationData = await locationResponse.json()
          if (locationData.success && locationData.location) {
            // Use country name directly from API response (it's already correct)
            // The geolocation API returns the correct country name based on IP
            const countryName = locationData.location.country || 'Unknown'
            const countryCode = locationData.location.countryCode || 'Unknown'
            
            userLocation = {
              ip: locationData.ip || clientIp || '127.0.0.1',
              city: locationData.location.city || 'Unknown',
              country: countryName, // Use the country name from geolocation API directly
              latitude: locationData.location.latitude || 0,
              longitude: locationData.location.longitude || 0
            }
            // Store country code from geolocation API (e.g., 'US', 'PK', 'GB', etc.)
            ;(userLocation as any).countryCode = countryCode
            // Store whether this is real data for later use
            ;(userLocation as any).isRealData = locationData.isRealData !== false
            ;(userLocation as any).isFallback = locationData.isFallback === true
            
            // Log successful location detection
            if (locationData.isRealData) {
              console.log('✅ Real location detected:', userLocation.city, userLocation.country, `(${userLocation.latitude}, ${userLocation.longitude})`)
            } else {
              console.warn('⚠️ Using fallback location:', userLocation.city, userLocation.country)
            }
          } else {
            // Location API returned error - log it but try to continue with IP only
            console.error('❌ Location API returned error:', locationData.error || locationData.message)
            // If we have the IP, we can still proceed with a basic location
            if (locationData.ip && locationData.ip !== '127.0.0.1') {
              console.warn('⚠️ Using IP only since geolocation failed:', locationData.ip)
              // Set minimal location data so we can at least show the IP
              userLocation = {
                ip: locationData.ip,
                city: 'Unknown',
                country: 'Unknown',
                latitude: 0,
                longitude: 0
              }
              ;(userLocation as any).countryCode = 'Unknown'
              ;(userLocation as any).isRealData = false
              ;(userLocation as any).isFallback = true
            }
            // If no IP, we'll handle as error below
          }
        } else {
          // Location API request failed - check if it's a 503 (service unavailable)
          if (locationResponse.status === 503) {
            try {
              const errorData = await locationResponse.json()
              console.error('❌ Location API service unavailable:', errorData.error || errorData.message)
              console.warn('⚠️ This might be due to geolocation API rate limiting or temporary unavailability')
              // If we have the IP from earlier, we can still proceed with a default location
              if (clientIp && clientIp !== '127.0.0.1' && !clientIp.startsWith('192.168.') && 
                  !clientIp.startsWith('10.') && !clientIp.startsWith('172.')) {
                console.warn('⚠️ Using default location since geolocation service is unavailable:', clientIp)
                // Use a default location so the system can continue
                userLocation = {
                  ip: clientIp,
                  city: 'Unknown',
                  country: 'Unknown',
                  latitude: 34.0522, // Default to Los Angeles coordinates
                  longitude: -118.2437
                }
                ;(userLocation as any).countryCode = 'US'
                ;(userLocation as any).isRealData = false
                ;(userLocation as any).isFallback = true
              }
            } catch (e) {
              console.error('❌ Location API returned 503 - service unavailable')
            }
          } else if (locationResponse.status === 500) {
            // Location API internal error - try to continue with default location
            try {
              const errorData = await locationResponse.json()
              console.error('❌ Location API internal error:', errorData.error || errorData.message)
              if (clientIp && clientIp !== '127.0.0.1' && !clientIp.startsWith('192.168.') && 
                  !clientIp.startsWith('10.') && !clientIp.startsWith('172.')) {
                console.warn('⚠️ Using default location since location API has internal error:', clientIp)
                userLocation = {
                  ip: clientIp,
                  city: 'Unknown',
                  country: 'Unknown',
                  latitude: 34.0522,
                  longitude: -118.2437
                }
                ;(userLocation as any).countryCode = 'US'
                ;(userLocation as any).isRealData = false
                ;(userLocation as any).isFallback = true
              }
            } catch (e) {
              console.error('❌ Location API returned 500 - internal error')
            }
          } else {
            try {
              const errorData = await locationResponse.json()
              console.error('❌ Location API request failed:', locationResponse.status, errorData.error || errorData.message)
            } catch (e) {
              console.error('❌ Location API returned status:', locationResponse.status)
            }
          }
          // If we still don't have location, we'll handle as error below
        }
      } catch (fetchError: any) {
        // Always clear timeout in catch block
        if (timeoutId) {
          clearTimeout(timeoutId)
          timeoutId = null
        }
        if (fetchError.name !== 'AbortError') {
          console.error('❌ Location API fetch error:', fetchError.message)
          // If we have the IP, we can still proceed with minimal data
          if (clientIp && clientIp !== '127.0.0.1' && !clientIp.startsWith('192.168.') && 
              !clientIp.startsWith('10.') && !clientIp.startsWith('172.')) {
            console.warn('⚠️ Using IP only since location API fetch failed:', clientIp)
            userLocation = {
              ip: clientIp,
              city: 'Unknown',
              country: 'Unknown',
              latitude: 0,
              longitude: 0
            }
            ;(userLocation as any).countryCode = 'Unknown'
            ;(userLocation as any).isRealData = false
            ;(userLocation as any).isFallback = true
          }
        } else {
          // Timeout - geolocation APIs might be slow
          console.warn('⚠️ Location API timeout - geolocation APIs might be slow or rate-limited')
          if (clientIp && clientIp !== '127.0.0.1' && !clientIp.startsWith('192.168.') && 
              !clientIp.startsWith('10.') && !clientIp.startsWith('172.')) {
            console.warn('⚠️ Using IP only since location API timed out:', clientIp)
            userLocation = {
              ip: clientIp,
              city: 'Unknown',
              country: 'Unknown',
              latitude: 0,
              longitude: 0
            }
            ;(userLocation as any).countryCode = 'Unknown'
            ;(userLocation as any).isRealData = false
            ;(userLocation as any).isFallback = true
          }
        }
      } finally {
        // Ensure timeout is always cleared
        if (timeoutId) {
          clearTimeout(timeoutId)
          timeoutId = null
        }
      }
      
      // If we still don't have location data, we cannot proceed without real location
      if (!userLocation) {
        console.error('❌ Real location data is required - cannot use hardcoded fallback')
        return NextResponse.json({
          success: false,
          error: 'Location detection failed',
          message: 'Unable to detect your location. Please ensure location services are enabled or try again later.',
          products: [],
          nearestStore: null
        }, { status: 400 })
      }
    } catch (locationError: any) {
      // Location detection failed - return error instead of using hardcoded data
      console.error('❌ Location detection failed completely:', locationError.message)
      return NextResponse.json({
        success: false,
        error: 'Location detection failed',
        message: 'Unable to detect your location. Please ensure location services are enabled or try again later.',
        products: [],
        nearestStore: null
      }, { status: 400 })
    }

    // Step 2: Get product recommendations first (needed for store search keywords)
    // We'll get products here temporarily, then use them for store search
    let products: any[] = []
    let personalized = false
    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001'
    
    // Try to get user's email from session or query params
    let userEmail: string | null = null
    try {
      const session = await getServerSession(authOptions)
      userEmail = session?.user?.email || null
    } catch (sessionError) {
      userEmail = request.nextUrl.searchParams.get('userEmail')
    }
    
    if (!userEmail) {
      userEmail = request.nextUrl.searchParams.get('userEmail')
    }
    
    // Get products for store search keywords
    try {
      const backendUrlForProducts = userEmail 
        ? `${backendUrl}/api/products/recommended?userEmail=${encodeURIComponent(userEmail)}`
        : `${backendUrl}/api/products/recommended`
      
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 15000) // 15s timeout for products
      
      try {
        const backendResponse = await fetch(backendUrlForProducts, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            'x-forwarded-for': request.headers.get('x-forwarded-for') || '',
            'x-real-ip': request.headers.get('x-real-ip') || '',
          },
          cache: 'no-store',
          signal: controller.signal
        })
        
        clearTimeout(timeoutId)
        
        if (backendResponse.ok) {
          const backendData = await backendResponse.json()
          if (backendData.success && backendData.products && Array.isArray(backendData.products)) {
            products = backendData.products
            personalized = backendData.personalized || false
          }
        }
      } catch (fetchError) {
        clearTimeout(timeoutId)
        // Continue without products - will use default keywords
      }
    } catch (error) {
      // Continue without products
    }

    // Step 3: Find nearest store using Google Places API (product-related stores)
    let nearestStore: any = null
    let storeRetailer = 'Unknown'
    let storeEmoji = '🏬'
    let storeCountryCode = ''
    let allNearbyStores: any[] = [] // Store all nearby stores for returning multiple stores
    
    // Ensure userLocation is valid before using it - NO HARDCODED FALLBACK
    if (!userLocation || !userLocation.latitude || !userLocation.longitude) {
      console.error('❌ Invalid user location - cannot proceed without real location data')
      return NextResponse.json({
        success: false,
        error: 'Invalid location data',
        message: 'Valid location data is required to find nearby stores. Please ensure location services are working.',
        products: products,
        nearestStore: null
      }, { status: 400 })
    }
    
    try {
      // Check if Google Places API key is available
      const hasApiKey = !!(process.env.GOOGLE_PLACES_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY)
      console.log(`🔍 Google Places API Key: ${hasApiKey ? '✅ Available' : '❌ Not found - using fallback stores'}`)
      
      // Get product-related keywords for store search (with fallback)
      const keywords = getProductKeywords ? getProductKeywords(products) : ['skincare', 'beauty store', 'cosmetics', 'beauty salon', 'pharmacy', 'cosmetic store']
      console.log(`🔍 Searching for nearby stores with keywords: ${keywords.join(', ')}`)
      console.log(`📍 User location: ${userLocation.city}, ${userLocation.country} (${userLocation.latitude}, ${userLocation.longitude})`)
      
      // Search for nearby stores using Google Places API (with fallback)
      const nearbyStores = searchNearbyStores ? await searchNearbyStores(
        userLocation.latitude,
        userLocation.longitude,
        10000, // 10km radius
        keywords
      ) : []
      
      console.log(`🔍 Google Places search result: ${nearbyStores.length} stores found`)
      
      if (nearbyStores && nearbyStores.length > 0) {
        // Process all stores found (not just the first one)
        for (const googleStore of nearbyStores.slice(0, 10)) { // Limit to top 10 stores
          const storeData = {
            name: googleStore.name,
            address: googleStore.address,
            city: userLocation.city,
            country: userLocation.country,
            countryCode: (userLocation as any).countryCode || '',
            latitude: googleStore.latitude,
            longitude: googleStore.longitude,
            imageUrl: googleStore.imageUrl || validateImageUrl(null, googleStore.latitude, googleStore.longitude, googleStore.name),
            retailer: 'Local Store',
            emoji: '🏬',
            distanceKm: googleStore.distance || 0,
            distanceMiles: (googleStore.distance || 0) * 0.621371,
            rating: googleStore.rating,
            ratingCount: googleStore.ratingCount,
            isOpen: googleStore.isOpen,
            website: googleStore.website,
            phone: googleStore.phone,
            placeId: googleStore.placeId
          }
          allNearbyStores.push(storeData)
        }
        
        // Use the nearest store (first one) as the primary store
        nearestStore = allNearbyStores[0]
        storeRetailer = 'Local Store'
        storeEmoji = '🏬'
        storeCountryCode = (userLocation as any).countryCode || ''
        console.log(`✅ Found ${allNearbyStores.length} stores via Google Places API`)
        console.log(`   Nearest: ${nearestStore.name} (${nearestStore.distanceKm.toFixed(2)} km away)`)
      } else {
        // Google Places API returned no results - fall back to hardcoded stores
        console.warn('⚠️ No stores found via Google Places API - using fallback stores database')
        throw new Error('No stores found via Google Places API')
      }
    } catch (placesError) {
      // Google Places API failed - fall back to hardcoded stores
      console.warn('⚠️ Google Places API unavailable - using fallback stores database')
      
      // Find nearest store from hardcoded database
      const userCountryCode = (userLocation as any).countryCode?.toLowerCase() || ''
      const storesWithDistance = SKINCARE_STORES.map(store => {
        const distance = calculateDistance(
          userLocation.latitude,
          userLocation.longitude,
          store.latitude,
          store.longitude
        )
        return {
          ...store,
          distanceKm: distance,
          distanceMiles: distance * 0.621371
        }
      })
      
      // Filter stores by country if user location is available, otherwise use all stores
      let filteredStores = storesWithDistance
      if (userCountryCode && userCountryCode !== 'unknown') {
        // Prefer stores from the same country
        const sameCountryStores = storesWithDistance.filter(s => 
          s.countryCode?.toLowerCase() === userCountryCode
        )
        if (sameCountryStores.length > 0) {
          filteredStores = sameCountryStores
        }
      }
      
      // Sort by distance and get the nearest store
      filteredStores.sort((a, b) => a.distanceKm - b.distanceKm)
      const nearestHardcodedStore = filteredStores[0]
      
      if (nearestHardcodedStore) {
        nearestStore = {
          name: nearestHardcodedStore.name,
          address: nearestHardcodedStore.address,
          city: nearestHardcodedStore.city || userLocation.city,
          country: nearestHardcodedStore.country || userLocation.country,
          countryCode: nearestHardcodedStore.countryCode || (userLocation as any).countryCode || '',
          latitude: nearestHardcodedStore.latitude,
          longitude: nearestHardcodedStore.longitude,
          imageUrl: validateImageUrl(nearestHardcodedStore.imageUrl, nearestHardcodedStore.latitude, nearestHardcodedStore.longitude, nearestHardcodedStore.name),
          retailer: nearestHardcodedStore.retailer || 'Unknown',
          emoji: nearestHardcodedStore.emoji || '🏬',
          distanceKm: nearestHardcodedStore.distanceKm,
          distanceMiles: nearestHardcodedStore.distanceMiles,
          isOnline: nearestHardcodedStore.isOnline || false,
          websiteUrl: nearestHardcodedStore.websiteUrl || null
        }
        storeRetailer = nearestHardcodedStore.retailer || 'Unknown'
        storeEmoji = nearestHardcodedStore.emoji || '🏬'
        storeCountryCode = nearestHardcodedStore.countryCode || (userLocation as any).countryCode || ''
        console.log(`✅ Found nearest store from fallback database: ${nearestStore.name} (${nearestStore.distanceKm.toFixed(2)} km away)`)
      } else {
        // No stores found even in fallback - this shouldn't happen but handle it
        console.error('❌ No stores found in fallback database')
        return NextResponse.json({
          success: false,
          error: 'No stores found',
          message: 'Unable to find nearby stores. Please try again later.',
          products: products,
          nearestStore: null
        }, { status: 404 })
      }
    }
    
    // Ensure we have valid store data from Google Places API only
    if (!nearestStore) {
      console.error('❌ No store found - Google Places API must return a store')
      return NextResponse.json({
        success: false,
        error: 'No store found',
        message: 'No nearby stores found at your location. Please try a different location or ensure location services are working.',
        products: products,
        nearestStore: null
      }, { status: 404 })
    }

    // Step 4: Fetch products if we don't have any yet
    // Try to get products from backend API
    if (products.length === 0) {
      try {
        const backendUrlForProducts = userEmail 
          ? `${backendUrl}/api/products/recommended?userEmail=${encodeURIComponent(userEmail)}`
          : `${backendUrl}/api/products/recommended`
        
        console.log(`📡 Calling backend API for product recommendations (retry):`)
        console.log(`   URL: ${backendUrlForProducts}`)
        
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 30000)
        
        try {
          const backendResponse = await fetch(backendUrlForProducts, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
              'x-forwarded-for': request.headers.get('x-forwarded-for') || '',
              'x-real-ip': request.headers.get('x-real-ip') || '',
            },
            cache: 'no-store',
            signal: controller.signal
          })
          
          clearTimeout(timeoutId)
          console.log(`📡 Backend API response: ${backendResponse.status} ${backendResponse.statusText}`)
          
          if (backendResponse.ok) {
            const backendData = await backendResponse.json()
            if (backendData.success && backendData.products && Array.isArray(backendData.products) && backendData.products.length > 0) {
              products = backendData.products
              personalized = backendData.personalized || false
              console.log(`✅ Got ${products.length} real product recommendations from skin analysis`)
            } else {
              console.warn('⚠️ Backend returned no products - continuing with store information only')
              products = []
              personalized = false
            }
          } else {
            // Backend returned error - continue without products but still return store info
            const errorData = await backendResponse.json().catch(() => ({}))
            console.error('❌ Backend API error:', backendResponse.status, errorData.error || errorData.message)
            products = []
            personalized = false
          }
        } catch (fetchError: any) {
          clearTimeout(timeoutId)
          
          const errorType = fetchError.name === 'AbortError' ? 'timeout' : 'connection'
          console.error('❌ Backend API fetch error:', {
            error: fetchError.message,
            name: fetchError.name,
            type: errorType
          })
          products = []
          personalized = false
        }
      } catch (error) {
        console.error('❌ Error fetching products:', error)
        products = []
        personalized = false
      }
    }
    
    // If we still have no products, try fetching from store-products API as fallback
    if (!products || products.length === 0) {
      console.warn('⚠️ No products from backend - trying store-products API as fallback')
      try {
        const storeProductsUrl = new URL('/api/store-products', request.nextUrl.origin)
        const storeProductsResponse = await fetch(storeProductsUrl.toString(), {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            storeName: nearestStore?.name || 'Local Store',
            storeRetailer: storeRetailer,
            latitude: userLocation.latitude,
            longitude: userLocation.longitude,
            searchQuery: 'skincare'
          }),
          cache: 'no-store'
        })
        
        if (storeProductsResponse.ok) {
          const storeProductsData = await storeProductsResponse.json()
          if (storeProductsData.success && storeProductsData.products && storeProductsData.products.length > 0) {
            products = storeProductsData.products
            console.log(`✅ Fetched ${products.length} products from store-products API`)
          }
        }
      } catch (storeProductsError: any) {
        console.warn('⚠️ Store-products API failed:', storeProductsError.message)
      }
      
      if (products.length === 0) {
        console.warn('⚠️ No products available - returning store information only')
      }
    }

    // Step 5: Ensure products have valid image URLs
    // Products from backend already have real product images from retailers
    // Just validate and ensure they're set
    products = products.map((product) => {
      return {
        ...product,
        imageUrl: validateImageUrl(product.imageUrl)
      }
    })
    
    // Log product sources for debugging
    const sephoraProducts = products.filter(p => p.retailer?.toLowerCase().includes('sephora'))
    if (sephoraProducts.length > 0) {
      console.log(`✅ Found ${sephoraProducts.length} Sephora products from API`)
      console.log(`   Store: ${nearestStore.name} (${storeRetailer})`)
      console.log(`   Products will be filtered to match store retailer`)
    }

    // Step 6: Filter products to match the nearest store's retailer and country
    // CRITICAL: Products MUST match the store's retailer AND country
    const userCountryCodeLower = (userLocation as any).countryCode?.toLowerCase() || ''
    const storeCountryCodeLower = storeCountryCode.toLowerCase()
    const storeRetailerLower = storeRetailer.toLowerCase()
    const isUserFromStoreCountry = userCountryCodeLower === storeCountryCodeLower
    
    // Filter products: MUST match store's country AND retailer
    // CRITICAL FIX: Always allow Amazon products (Amazon is available worldwide)
    products = products.filter(product => {
      const productRetailer = product.retailer?.toLowerCase().trim() || ''
      const productCountryCode = (product as any).countryCode?.toLowerCase().trim() || ''
      
      // Normalize retailer names for better matching (remove common suffixes/prefixes)
      const normalizeRetailer = (retailer: string) => {
        return retailer
          .replace(/\.(com|pk|net|org)$/i, '') // Remove domain extensions
          .replace(/\s+/g, '') // Remove spaces
          .toLowerCase()
      }
      
      const normalizedProductRetailer = normalizeRetailer(productRetailer)
      const normalizedStoreRetailer = normalizeRetailer(storeRetailerLower)
      
      // CRITICAL FIX: ALWAYS allow Amazon products (Amazon is available worldwide)
      if (normalizedProductRetailer === 'amazon') {
        console.log(`   ✅ Amazon product "${product.name}" allowed (Amazon available worldwide)`)
        return true
      }
      
      // FIRST: Check if retailer matches (flexible matching with normalization)
      const retailerMatches = normalizedProductRetailer === normalizedStoreRetailer || 
                              normalizedProductRetailer.includes(normalizedStoreRetailer) || 
                              normalizedStoreRetailer.includes(normalizedProductRetailer) ||
                              productRetailer === storeRetailerLower ||
                              productRetailer.includes(storeRetailerLower) ||
                              storeRetailerLower.includes(productRetailer)
      
      // SECOND: Check if country matches
      const countryMatches = productCountryCode === storeCountryCodeLower
      
      // If product has country code, it MUST match store's country (unless it's Amazon)
      if (productCountryCode && !countryMatches) {
        return false
      }
      
      // For local stores (not major retailers), allow products without country codes
      // This ensures products are shown even if they don't have country codes
      if (!productCountryCode && storeRetailerLower === 'local store') {
        return true // Allow products for local stores
      }
      
      // If product has no country code but store is from specific country (PK), 
      // only filter if it's a major retailer that doesn't operate in PK
      if (!productCountryCode && storeCountryCodeLower === 'pk') {
        // Allow if it's not a US-only retailer
        const usOnlyRetailers = ['sephora', 'ulta', 'target', 'walmart']
        if (usOnlyRetailers.includes(normalizedProductRetailer)) {
          return false // Filter out US-only retailers for PK stores
        }
        // Otherwise allow it (might be available in PK)
        return true
      }
      
      // Prioritize products that match retailer
      // If retailer matches, include it (even if country code is missing for backward compatibility)
      // This ensures Sephora products always match Sephora stores
      if (retailerMatches) {
        // Log when Sephora products match Sephora stores
        if (normalizedProductRetailer === 'sephora' && normalizedStoreRetailer === 'sephora') {
          console.log(`   ✅ Sephora product "${product.name}" matches Sephora store`)
        }
        return true
      }
      
      // If retailer doesn't match but country matches, allow it (for same-country different retailers)
      if (countryMatches) {
        return true
      }
      
      // If neither matches and product has country code, exclude it
      if (productCountryCode) {
        return false
      }
      
      // For products without country code and no retailer match, exclude them for specific countries
      if (storeCountryCodeLower === 'pk') {
        return false
      }
      
      // Default: allow products without country code for international stores (backward compatibility)
      return true
    })
    
    // If no products match the store, continue with empty products but still return store info
    if (products.length === 0) {
      console.warn('⚠️ No products from skin analysis match the detected store')
      console.warn(`   Store: ${nearestStore.name} (${storeRetailer}, ${storeCountryCode})`)
      console.warn(`   User location: ${userLocation.city}, ${userLocation.country}`)
      console.warn(`   Continuing with store information only`)
      // Continue to return response with store info below
    }
    
    // Sort products to prioritize the store's retailer
    products.sort((a, b) => {
      const aRetailer = a.retailer?.toLowerCase() || ''
      const bRetailer = b.retailer?.toLowerCase() || ''
      const storeRetailerLower = storeRetailer.toLowerCase()
      
      const aMatch = aRetailer === storeRetailerLower || 
                     aRetailer.includes(storeRetailerLower) || 
                     storeRetailerLower.includes(aRetailer)
      const bMatch = bRetailer === storeRetailerLower || 
                     bRetailer.includes(storeRetailerLower) || 
                     storeRetailerLower.includes(bRetailer)
      
      if (aMatch && !bMatch) return -1
      if (!aMatch && bMatch) return 1
      return 0
    })

    // Determine if location data is real based on what we got from the location API
    // Use the isRealData flag from location API if available, otherwise check manually
    const locationApiIsRealData = (userLocation as any).isRealData
    const locationApiIsFallback = (userLocation as any).isFallback
    
    // If location API provided explicit flags, use them
    let isRealData: boolean
    if (locationApiIsRealData !== undefined || locationApiIsFallback !== undefined) {
      // Location API provided explicit flags - trust them
      isRealData = locationApiIsRealData === true && locationApiIsFallback !== true
    } else {
      // Fallback: check manually if location API didn't provide flags
      const isLocalhostIp = userLocation.ip === '127.0.0.1' || 
                            userLocation.ip === '::1' ||
                            userLocation.ip?.startsWith('192.168.') ||
                            userLocation.ip?.startsWith('10.') ||
                            userLocation.ip?.startsWith('172.')
      
      const isDefaultFallback = userLocation.city === 'New York' && 
                                userLocation.latitude === 40.7128 && 
                                userLocation.longitude === -74.0060 &&
                                userLocation.country === 'United States'
      
      isRealData = !isDefaultFallback && 
                   !isLocalhostIp &&
                   userLocation.city !== 'Unknown' &&
                   userLocation.country !== 'Unknown'
    }

    // Ensure imageUrl is always valid - use real store images
    const finalImageUrl = validateImageUrl(nearestStore.imageUrl, nearestStore.latitude, nearestStore.longitude, nearestStore.name)
    nearestStore.imageUrl = finalImageUrl
    
    // Update storeRetailer and storeCountryCode from nearestStore if available
    if (nearestStore.retailer) {
      storeRetailer = nearestStore.retailer
    }
    if (nearestStore.countryCode) {
      storeCountryCode = nearestStore.countryCode
    }
    if (nearestStore.emoji) {
      storeEmoji = nearestStore.emoji
    }
    
    // Build store response object
    const storeResponse = {
      name: nearestStore.name,
      address: nearestStore.address || 'Address not available',
      city: nearestStore.city || userLocation.city,
      country: nearestStore.country || userLocation.country,
      countryCode: storeCountryCode || (userLocation as any).countryCode || '',
      latitude: nearestStore.latitude,
      longitude: nearestStore.longitude,
      imageUrl: finalImageUrl,
      distanceKm: nearestStore.distanceKm || 0,
      distanceMiles: nearestStore.distanceMiles || 0,
      retailer: storeRetailer,
      emoji: storeEmoji,
      rating: (nearestStore as any).rating,
      ratingCount: (nearestStore as any).ratingCount,
      isOpen: (nearestStore as any).isOpen,
      website: (nearestStore as any).website,
      phone: (nearestStore as any).phone,
      placeId: (nearestStore as any).placeId,
      isOnline: (nearestStore as any).isOnline || false,
      websiteUrl: (nearestStore as any).website || (nearestStore as any).websiteUrl || null
    }
    
    // Return success if we have store information, even if products are empty
    // Store information is valuable on its own
    const hasStoreInfo = nearestStore && storeResponse && storeResponse.name
    const hasProducts = products && products.length > 0
    
    // Build response with multiple stores if available
    const nearbyStoresList = allNearbyStores && allNearbyStores.length > 0 
      ? allNearbyStores.map(store => ({
          name: store.name,
          address: store.address,
          city: store.city || userLocation.city,
          country: store.country || userLocation.country,
          countryCode: store.countryCode || (userLocation as any).countryCode || '',
          latitude: store.latitude,
          longitude: store.longitude,
          imageUrl: validateImageUrl(store.imageUrl, store.latitude, store.longitude, store.name),
          distanceKm: store.distanceKm || 0,
          distanceMiles: store.distanceMiles || 0,
          retailer: store.retailer || 'Local Store',
          emoji: store.emoji || '🏬',
          rating: store.rating,
          ratingCount: store.ratingCount,
          isOpen: store.isOpen,
          website: store.website,
          phone: store.phone,
          placeId: store.placeId,
          isOnline: store.isOnline || false,
          websiteUrl: store.website || store.websiteUrl || null
        }))
      : []
    
    return NextResponse.json({
      success: hasStoreInfo || hasProducts, // Success if we have store info OR products
      products: products,
      nearestStore: {
        userLocation: userLocation || null,
        store: storeResponse
      },
      nearbyStores: nearbyStoresList, // Return all nearby stores
      personalized: personalized,
      storeRetailer: storeRetailer,
      storeEmoji: storeEmoji,
      isRealData: isRealData,
      isFallback: !isRealData,
      message: hasProducts 
        ? (personalized 
          ? `Personalized product recommendations available at ${storeResponse.name}`
          : `Product recommendations available at ${storeResponse.name}`)
        : (hasStoreInfo
          ? `Store information available. ${storeResponse.name} is nearby. Found ${nearbyStoresList.length} nearby stores.`
          : 'Unable to load store information.')
    })
    
  } catch (error: any) {
    console.error('❌ Nearby stores API error:', error)
    console.error('Error details:', {
      name: error.name,
      message: error.message,
      stack: error.stack,
      cause: error.cause
    })
    
    // Provide more detailed error information
    let errorMessage = 'Unknown error occurred'
    let errorDetails = error.message || 'Unknown error'
    
    if (error.message?.includes('fetch')) {
      errorMessage = 'Network error - failed to connect to location service'
      errorDetails = 'Unable to reach geolocation APIs. Please check your internet connection.'
    } else if (error.message?.includes('timeout')) {
      errorMessage = 'Request timeout - location service is slow'
      errorDetails = 'The location service is taking too long to respond. Please try again.'
    } else if (error.message?.includes('abort')) {
      errorMessage = 'Request aborted - location service timeout'
      errorDetails = 'The location service timed out. Please try again.'
    }
    
    return NextResponse.json({
      success: false,
      error: errorMessage,
      message: errorDetails,
      details: process.env.NODE_ENV === 'development' ? error.message : undefined,
      troubleshooting: [
        'Check your internet connection',
        'Try refreshing the page',
        'The geolocation service might be temporarily unavailable',
        'If the issue persists, please try again in a few moments'
      ]
    }, { status: 500 })
  }
}

