/**
 * Client-side Store Finder Utilities
 * Calculates nearest physical skincare store based on user coordinates
 */

export interface Store {
  name: string
  latitude: number
  longitude: number
  address: string
  city: string
  country: string
  countryCode?: string
  retailer?: string
  emoji?: string
  isOnline?: boolean
  websiteUrl?: string | null
  imageUrl?: string
}

// Global skincare stores database - physical and online stores from major cities worldwide
// Filters out online stores (isOnline: true) when finding nearest physical store
const SKINCARE_STORES: Store[] = [
  // New York, USA
  { name: 'Sephora Times Square', latitude: 40.7580, longitude: -73.9855, address: '1500 Broadway, New York, NY 10036, USA', city: 'New York', country: 'United States', countryCode: 'US', retailer: 'Sephora', emoji: '💋', imageUrl: 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&h=600&fit=crop&q=80' },
  { name: 'Ulta Beauty Fifth Avenue', latitude: 40.7505, longitude: -73.9934, address: '417 5th Ave, New York, NY 10016, USA', city: 'New York', country: 'United States', countryCode: 'US', retailer: 'Ulta', emoji: '🌟', imageUrl: 'https://images.unsplash.com/photo-1522338245782-1cacc481b8c9?w=800&h=600&fit=crop&q=80' },
  { name: 'The Body Shop Union Square', latitude: 40.7359, longitude: -73.9911, address: '4 Union Square E, New York, NY 10003, USA', city: 'New York', country: 'United States', countryCode: 'US', retailer: 'The Body Shop', emoji: '🌿', imageUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&h=600&fit=crop&q=80' },
  // Los Angeles, USA
  { name: 'Sephora Beverly Hills', latitude: 34.0692, longitude: -118.4006, address: '9642 S Santa Monica Blvd, Beverly Hills, CA 90210, USA', city: 'Los Angeles', country: 'United States', countryCode: 'US', retailer: 'Sephora', emoji: '💋', imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80' },
  { name: 'Ulta Beauty Hollywood', latitude: 34.1016, longitude: -118.3267, address: '6801 Hollywood Blvd, Los Angeles, CA 90028, USA', city: 'Los Angeles', country: 'United States', countryCode: 'US', retailer: 'Ulta', emoji: '🌟', imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&h=600&fit=crop&q=80' },
  // London, UK
  { name: 'The Body Shop Oxford Street', latitude: 51.5155, longitude: -0.1416, address: '146 Oxford St, London W1D 1NE, UK', city: 'London', country: 'United Kingdom', countryCode: 'GB', retailer: 'The Body Shop', emoji: '🌿', imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&h=600&fit=crop&q=80' },
  { name: 'Lush Cosmetics Covent Garden', latitude: 51.5115, longitude: -0.1236, address: '11 The Market, Covent Garden, London WC2E 8RB, UK', city: 'London', country: 'United Kingdom', countryCode: 'GB', retailer: 'Lush', emoji: '🧼', imageUrl: 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=800&h=600&fit=crop&q=80' },
  { name: 'MAC Cosmetics Carnaby Street', latitude: 51.5134, longitude: -0.1389, address: '52-54 Carnaby St, London W1F 9PS, UK', city: 'London', country: 'United Kingdom', countryCode: 'GB', retailer: 'MAC', emoji: '💄', imageUrl: 'https://images.unsplash.com/photo-1556228578-af63f50c0bae?w=800&h=600&fit=crop&q=80' },
  // Paris, France
  { name: 'Sephora Champs-Élysées', latitude: 48.8698, longitude: 2.3081, address: '70-72 Av. des Champs-Élysées, 75008 Paris, France', city: 'Paris', country: 'France', countryCode: 'FR', retailer: 'Sephora', emoji: '💋', imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80' },
  { name: 'MAC Cosmetics Paris', latitude: 48.8606, longitude: 2.3376, address: '23 Rue de Rivoli, 75001 Paris, France', city: 'Paris', country: 'France', countryCode: 'FR', retailer: 'MAC', emoji: '💄', imageUrl: 'https://images.unsplash.com/photo-1556228578-af63f50c0bae?w=800&h=600&fit=crop&q=80' },
  // Tokyo, Japan
  { name: 'Sephora Shibuya', latitude: 35.6598, longitude: 139.7006, address: '1-23-10 Jinnan, Shibuya City, Tokyo 150-0041, Japan', city: 'Tokyo', country: 'Japan', countryCode: 'JP', retailer: 'Sephora', emoji: '💋', imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80' },
  { name: 'Aesop Aoyama', latitude: 35.6698, longitude: 139.7106, address: '5-9-1 Minami-Aoyama, Minato City, Tokyo 107-0062, Japan', city: 'Tokyo', country: 'Japan', countryCode: 'JP', retailer: 'Aesop', emoji: '🌿', imageUrl: 'https://images.unsplash.com/photo-1556228578-af63f50c0bae?w=800&h=600&fit=crop&q=80' },
  // Sydney, Australia
  { name: 'Sephora Pitt Street', latitude: -33.8688, longitude: 151.2093, address: '188 Pitt St, Sydney NSW 2000, Australia', city: 'Sydney', country: 'Australia', countryCode: 'AU', retailer: 'Sephora', emoji: '💋', imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80' },
  { name: 'The Body Shop Sydney', latitude: -33.8705, longitude: 151.2070, address: '456 George St, Sydney NSW 2000, Australia', city: 'Sydney', country: 'Australia', countryCode: 'AU', retailer: 'The Body Shop', emoji: '🌿', imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&h=600&fit=crop&q=80' },
  // Toronto, Canada
  { name: 'Sephora Eaton Centre', latitude: 43.6532, longitude: -79.3832, address: '220 Yonge St, Toronto, ON M5B 2H1, Canada', city: 'Toronto', country: 'Canada', countryCode: 'CA', retailer: 'Sephora', emoji: '💋', imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80' },
  { name: 'MAC Cosmetics Toronto', latitude: 43.6501, longitude: -79.3806, address: '100 Queen St W, Toronto, ON M5H 2N2, Canada', city: 'Toronto', country: 'Canada', countryCode: 'CA', retailer: 'MAC', emoji: '💄', imageUrl: 'https://images.unsplash.com/photo-1556228578-af63f50c0bae?w=800&h=600&fit=crop&q=80' },
  // Dubai, UAE
  { name: 'Sephora Dubai Mall', latitude: 25.1980, longitude: 55.2794, address: 'Dubai Mall, Financial Centre Rd, Dubai, UAE', city: 'Dubai', country: 'United Arab Emirates', countryCode: 'AE', retailer: 'Sephora', emoji: '💋', imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80' },
  { name: 'MAC Cosmetics Dubai', latitude: 25.2048, longitude: 55.2708, address: 'Mall of the Emirates, Dubai, UAE', city: 'Dubai', country: 'United Arab Emirates', countryCode: 'AE', retailer: 'MAC', emoji: '💄', imageUrl: 'https://images.unsplash.com/photo-1556228578-af63f50c0bae?w=800&h=600&fit=crop&q=80' },
  // Mumbai, India
  { name: 'The Body Shop Mumbai', latitude: 19.0760, longitude: 72.8777, address: 'Phoenix Mills, Lower Parel, Mumbai, Maharashtra 400013, India', city: 'Mumbai', country: 'India', countryCode: 'IN', retailer: 'The Body Shop', emoji: '🌿', imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&h=600&fit=crop&q=80' },
  { name: 'Lush Cosmetics Mumbai', latitude: 19.0759, longitude: 72.8776, address: 'High Street Phoenix, Mumbai, Maharashtra, India', city: 'Mumbai', country: 'India', countryCode: 'IN', retailer: 'Lush', emoji: '🧼', imageUrl: 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=800&h=600&fit=crop&q=80' },
  // Singapore
  { name: 'Sephora Orchard Road', latitude: 1.3048, longitude: 103.8318, address: '290 Orchard Rd, Singapore 238859', city: 'Singapore', country: 'Singapore', countryCode: 'SG', retailer: 'Sephora', emoji: '💋', imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80' },
  { name: 'MAC Cosmetics Singapore', latitude: 1.2966, longitude: 103.8525, address: '2 Orchard Turn, Singapore 238801', city: 'Singapore', country: 'Singapore', countryCode: 'SG', retailer: 'MAC', emoji: '💄', imageUrl: 'https://images.unsplash.com/photo-1556228578-af63f50c0bae?w=800&h=600&fit=crop&q=80' },
  // Berlin, Germany
  { name: 'The Body Shop Berlin', latitude: 52.5200, longitude: 13.4050, address: 'Friedrichstraße 123, 10117 Berlin, Germany', city: 'Berlin', country: 'Germany', countryCode: 'DE', retailer: 'The Body Shop', emoji: '🌿', imageUrl: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?w=800&h=600&fit=crop&q=80' },
  { name: 'Lush Cosmetics Berlin', latitude: 52.5014, longitude: 13.4027, address: 'Unter den Linden 21, 10117 Berlin, Germany', city: 'Berlin', country: 'Germany', countryCode: 'DE', retailer: 'Lush', emoji: '🧼', imageUrl: 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=800&h=600&fit=crop&q=80' },
  // São Paulo, Brazil
  { name: 'Sephora São Paulo', latitude: -23.5505, longitude: -46.6333, address: 'Av. Paulista, 1578 - Bela Vista, São Paulo - SP, 01310-200, Brazil', city: 'São Paulo', country: 'Brazil', countryCode: 'BR', retailer: 'Sephora', emoji: '💋', imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80' },
  // Mexico City, Mexico
  { name: 'Sephora Mexico City', latitude: 19.4326, longitude: -99.1332, address: 'Av. Paseo de la Reforma 222, Juárez, Cuauhtémoc, 06600 Ciudad de México, Mexico', city: 'Mexico City', country: 'Mexico', countryCode: 'MX', retailer: 'Sephora', emoji: '💋', imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80' },
  // Online stores (filtered out when finding physical stores)
  { name: 'Daraz.pk - Karachi', latitude: 24.8607, longitude: 67.0011, address: 'Online Store - Karachi, Sindh, Pakistan', city: 'Karachi', country: 'Pakistan', countryCode: 'PK', retailer: 'Daraz.pk', emoji: '🛒', imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop&q=80', isOnline: true, websiteUrl: 'https://www.daraz.pk' },
  { name: 'Shophive.com - Karachi', latitude: 24.8607, longitude: 67.0011, address: 'Online Store - Karachi, Sindh, Pakistan', city: 'Karachi', country: 'Pakistan', countryCode: 'PK', retailer: 'Shophive.com', emoji: '💄', imageUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&h=600&fit=crop&q=80', isOnline: true, websiteUrl: 'https://www.shophive.com' },
  { name: 'Symbios.pk - Karachi', latitude: 24.8607, longitude: 67.0011, address: 'Online Store - Karachi, Sindh, Pakistan', city: 'Karachi', country: 'Pakistan', countryCode: 'PK', retailer: 'Symbios.pk', emoji: '✨', imageUrl: 'https://images.unsplash.com/photo-1445205170230-053b83016050?w=800&h=600&fit=crop&q=80', isOnline: true, websiteUrl: 'https://www.symbios.pk' },
  { name: 'Daraz.pk - Lahore', latitude: 31.5204, longitude: 74.3587, address: 'Online Store - Lahore, Punjab, Pakistan', city: 'Lahore', country: 'Pakistan', countryCode: 'PK', retailer: 'Daraz.pk', emoji: '🛒', imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop&q=80', isOnline: true, websiteUrl: 'https://www.daraz.pk' },
  { name: 'Naheed.pk - Lahore', latitude: 31.5204, longitude: 74.3587, address: 'Online Store - Lahore, Punjab, Pakistan', city: 'Lahore', country: 'Pakistan', countryCode: 'PK', retailer: 'Naheed.pk', emoji: '🏪', imageUrl: 'https://images.unsplash.com/photo-1522338245782-1cacc481b8c9?w=800&h=600&fit=crop&q=80', isOnline: true, websiteUrl: 'https://www.naheed.pk' },
  { name: 'Daraz.pk - Islamabad', latitude: 33.6844, longitude: 73.0479, address: 'Online Store - Islamabad, Pakistan', city: 'Islamabad', country: 'Pakistan', countryCode: 'PK', retailer: 'Daraz.pk', emoji: '🛒', imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop&q=80', isOnline: true, websiteUrl: 'https://www.daraz.pk' },
  { name: 'Shophive.com - Islamabad', latitude: 33.6844, longitude: 73.0479, address: 'Online Store - Islamabad, Pakistan', city: 'Islamabad', country: 'Pakistan', countryCode: 'PK', retailer: 'Shophive.com', emoji: '💄', imageUrl: 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&h=600&fit=crop&q=80', isOnline: true, websiteUrl: 'https://www.shophive.com' }
]

export interface NearestStoreResult {
  store: Store
  distanceKm: number
  distanceMiles: number
  products?: any[] // Real products available at the store
}

/**
 * Calculate distance between two points using Haversine formula
 * Returns distance in kilometers
 */
function calculateDistance(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
  const R = 6371 // Earth's radius in kilometers
  const dLat = toRadians(lat2 - lat1)
  const dLon = toRadians(lon2 - lon1)

  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRadians(lat1)) *
      Math.cos(toRadians(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  const distance = R * c

  return distance
}

/**
 * Convert degrees to radians
 */
function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180)
}

/**
 * Find the nearest physical skincare store to the given coordinates
 * Filters out online stores (isOnline: true) to only return physical locations
 * 
 * @param userLat - User's latitude
 * @param userLon - User's longitude
 * @param includeOnlineStores - Whether to include online stores (default: false)
 * @returns Nearest store with distance in km and miles
 */
export function findNearestPhysicalStore(
  userLat: number,
  userLon: number,
  includeOnlineStores: boolean = false
): NearestStoreResult | null {
  // Filter to only physical stores (or include online if requested)
  const physicalStores = (SKINCARE_STORES as Store[]).filter(
    (store) => includeOnlineStores || !store.isOnline
  )

  if (physicalStores.length === 0) {
    return null
  }

  let nearestStore = physicalStores[0]
  let minDistance = calculateDistance(
    userLat,
    userLon,
    nearestStore.latitude,
    nearestStore.longitude
  )

  for (const store of physicalStores.slice(1)) {
    const distance = calculateDistance(
      userLat,
      userLon,
      store.latitude,
      store.longitude
    )

    if (distance < minDistance) {
      minDistance = distance
      nearestStore = store
    }
  }

  return {
    store: nearestStore,
    distanceKm: Math.round(minDistance * 100) / 100,
    distanceMiles: Math.round((minDistance * 0.621371) * 100) / 100
  }
}

/**
 * Find nearest PHYSICAL store using Google Places API (if available)
 * Uses server-side API route to avoid CORS issues
 * Falls back to hardcoded PHYSICAL stores if API key is not available
 * IMPORTANT: This function ONLY returns physical stores, never online stores
 * 
 * @param userLat - User's latitude
 * @param userLon - User's longitude
 * @returns Nearest PHYSICAL store with distance (never returns online stores)
 */
export async function findNearestStoreWithGooglePlaces(
  userLat: number,
  userLon: number
): Promise<NearestStoreResult | null> {
  try {
    // Call our server-side API route to avoid CORS issues
    const response = await fetch('/api/find-store', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        latitude: userLat,
        longitude: userLon
      }),
      cache: 'no-store'
    })

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}))
      console.error('❌ Store finder API request failed:', response.status, errorData.error || response.statusText)
      return null
    }

    const data = await response.json()

    if (data.success && data.store) {
      return {
        store: data.store,
        distanceKm: data.distanceKm,
        distanceMiles: data.distanceMiles,
        products: data.products || [] // Include products if available
      }
    }

    // No results from Google Places - return null (no hardcoded fallback)
    console.warn('⚠️ No Google Places results found - returning null (no hardcoded fallback)')
    return null
  } catch (error) {
    console.error('❌ Google Places API error - cannot use hardcoded stores:', error)
    // NO HARDCODED FALLBACK - return null if Google Places fails
    return null
  }
}

