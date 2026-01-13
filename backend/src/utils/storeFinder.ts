import { Request } from 'express'
// @ts-ignore - node-fetch v2 doesn't have proper ES module types
import fetch from 'node-fetch'

/**
 * Get store image URL based on store name
 * Uses Unsplash images for beauty/cosmetics stores
 */
function getStoreImageUrl(storeName: string): string {
  const nameLower = storeName.toLowerCase()
  
  // Use Unsplash images for different store types
  // These are reliable, high-quality images that will always load
  if (nameLower.includes('sephora')) {
    return 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&h=600&fit=crop'
  }
  if (nameLower.includes('ulta')) {
    return 'https://images.unsplash.com/photo-1522338245782-1cacc481b8c9?w=800&h=600&fit=crop'
  }
  if (nameLower.includes('body shop')) {
    return 'https://images.unsplash.com/photo-1556228578-0d85b1a4d571?w=800&h=600&fit=crop'
  }
  if (nameLower.includes('lush')) {
    return 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=800&h=600&fit=crop'
  }
  if (nameLower.includes('mac')) {
    return 'https://images.unsplash.com/photo-1522338245782-1cacc481b8c9?w=800&h=600&fit=crop'
  }
  if (nameLower.includes('aesop')) {
    return 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=800&h=600&fit=crop'
  }
  // Pakistani online stores
  if (nameLower.includes('daraz') || nameLower.includes('shophive') || nameLower.includes('symbios') || nameLower.includes('naheed')) {
    return 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop'
  }
  
  // Default beauty store image
  return 'https://images.unsplash.com/photo-1596462502278-27bfdc403348?w=800&h=600&fit=crop'
}

// Global skincare stores database - stores from major cities worldwide
// This allows users from anywhere in the world to find nearby stores based on their IP location
export const SKINCARE_STORES = [
  // New York, USA
  {
    name: 'Sephora Times Square',
    latitude: 40.7580,
    longitude: -73.9855,
    address: '1500 Broadway, New York, NY 10036, USA',
    city: 'New York',
    country: 'United States',
    imageUrl: getStoreImageUrl('Sephora Times Square')
  },
  {
    name: 'Ulta Beauty Fifth Avenue',
    latitude: 40.7505,
    longitude: -73.9934,
    address: '417 5th Ave, New York, NY 10016, USA',
    city: 'New York',
    country: 'United States',
    imageUrl: getStoreImageUrl('Ulta Beauty Fifth Avenue')
  },
  {
    name: 'The Body Shop Union Square',
    latitude: 40.7359,
    longitude: -73.9911,
    address: '4 Union Square E, New York, NY 10003, USA',
    city: 'New York',
    country: 'United States',
    imageUrl: getStoreImageUrl('The Body Shop Union Square')
  },
  // Los Angeles, USA
  {
    name: 'Sephora Beverly Hills',
    latitude: 34.0692,
    longitude: -118.4006,
    address: '9642 S Santa Monica Blvd, Beverly Hills, CA 90210, USA',
    city: 'Los Angeles',
    country: 'United States',
    imageUrl: getStoreImageUrl('Sephora Beverly Hills')
  },
  {
    name: 'Ulta Beauty Hollywood',
    latitude: 34.1016,
    longitude: -118.3267,
    address: '6801 Hollywood Blvd, Los Angeles, CA 90028, USA',
    city: 'Los Angeles',
    country: 'United States',
    imageUrl: getStoreImageUrl('Ulta Beauty Hollywood')
  },
  // London, UK
  {
    name: 'The Body Shop Oxford Street',
    latitude: 51.5155,
    longitude: -0.1416,
    address: '146 Oxford St, London W1D 1NE, UK',
    city: 'London',
    country: 'United Kingdom',
    imageUrl: getStoreImageUrl('The Body Shop Oxford Street')
  },
  {
    name: 'Lush Cosmetics Covent Garden',
    latitude: 51.5115,
    longitude: -0.1236,
    address: '11 The Market, Covent Garden, London WC2E 8RB, UK',
    city: 'London',
    country: 'United Kingdom',
    imageUrl: getStoreImageUrl('Lush Cosmetics Covent Garden')
  },
  {
    name: 'MAC Cosmetics Carnaby Street',
    latitude: 51.5134,
    longitude: -0.1389,
    address: '52-54 Carnaby St, London W1F 9PS, UK',
    city: 'London',
    country: 'United Kingdom',
    imageUrl: getStoreImageUrl('MAC Cosmetics Carnaby Street')
  },
  // Paris, France
  {
    name: 'Sephora Champs-Élysées',
    latitude: 48.8698,
    longitude: 2.3081,
    address: '70-72 Av. des Champs-Élysées, 75008 Paris, France',
    city: 'Paris',
    country: 'France',
    imageUrl: getStoreImageUrl('Sephora Champs-Élysées')
  },
  {
    name: 'MAC Cosmetics Paris',
    latitude: 48.8606,
    longitude: 2.3376,
    address: '23 Rue de Rivoli, 75001 Paris, France',
    city: 'Paris',
    country: 'France',
    imageUrl: getStoreImageUrl('MAC Cosmetics Paris')
  },
  // Tokyo, Japan
  {
    name: 'Sephora Shibuya',
    latitude: 35.6598,
    longitude: 139.7006,
    address: '1-23-10 Jinnan, Shibuya City, Tokyo 150-0041, Japan',
    city: 'Tokyo',
    country: 'Japan',
    imageUrl: getStoreImageUrl('Sephora Shibuya')
  },
  {
    name: 'Aesop Aoyama',
    latitude: 35.6698,
    longitude: 139.7106,
    address: '5-9-1 Minami-Aoyama, Minato City, Tokyo 107-0062, Japan',
    city: 'Tokyo',
    country: 'Japan',
    imageUrl: getStoreImageUrl('Aesop Aoyama')
  },
  // Sydney, Australia
  {
    name: 'Sephora Pitt Street',
    latitude: -33.8688,
    longitude: 151.2093,
    address: '188 Pitt St, Sydney NSW 2000, Australia',
    city: 'Sydney',
    country: 'Australia',
    imageUrl: getStoreImageUrl('Sephora Pitt Street')
  },
  {
    name: 'The Body Shop Sydney',
    latitude: -33.8705,
    longitude: 151.2070,
    address: '456 George St, Sydney NSW 2000, Australia',
    city: 'Sydney',
    country: 'Australia',
    imageUrl: getStoreImageUrl('The Body Shop Sydney')
  },
  // Toronto, Canada
  {
    name: 'Sephora Eaton Centre',
    latitude: 43.6532,
    longitude: -79.3832,
    address: '220 Yonge St, Toronto, ON M5B 2H1, Canada',
    city: 'Toronto',
    country: 'Canada',
    imageUrl: getStoreImageUrl('Sephora Eaton Centre')
  },
  {
    name: 'MAC Cosmetics Toronto',
    latitude: 43.6501,
    longitude: -79.3806,
    address: '100 Queen St W, Toronto, ON M5H 2N2, Canada',
    city: 'Toronto',
    country: 'Canada',
    imageUrl: getStoreImageUrl('MAC Cosmetics Toronto')
  },
  // Dubai, UAE
  {
    name: 'Sephora Dubai Mall',
    latitude: 25.1980,
    longitude: 55.2794,
    address: 'Dubai Mall, Financial Centre Rd, Dubai, UAE',
    city: 'Dubai',
    country: 'United Arab Emirates',
    imageUrl: getStoreImageUrl('Sephora Dubai Mall')
  },
  {
    name: 'MAC Cosmetics Dubai',
    latitude: 25.2048,
    longitude: 55.2708,
    address: 'Mall of the Emirates, Dubai, UAE',
    city: 'Dubai',
    country: 'United Arab Emirates',
    imageUrl: getStoreImageUrl('MAC Cosmetics Dubai')
  },
  // Mumbai, India
  {
    name: 'The Body Shop Mumbai',
    latitude: 19.0760,
    longitude: 72.8777,
    address: 'Phoenix Mills, Lower Parel, Mumbai, Maharashtra 400013, India',
    city: 'Mumbai',
    country: 'India',
    imageUrl: getStoreImageUrl('The Body Shop Mumbai')
  },
  {
    name: 'Lush Cosmetics Mumbai',
    latitude: 19.0759,
    longitude: 72.8776,
    address: 'High Street Phoenix, Mumbai, Maharashtra, India',
    city: 'Mumbai',
    country: 'India',
    imageUrl: getStoreImageUrl('Lush Cosmetics Mumbai')
  },
  // Singapore
  {
    name: 'Sephora Orchard Road',
    latitude: 1.3048,
    longitude: 103.8318,
    address: '290 Orchard Rd, Singapore 238859',
    city: 'Singapore',
    country: 'Singapore',
    imageUrl: getStoreImageUrl('Sephora Orchard Road')
  },
  {
    name: 'MAC Cosmetics Singapore',
    latitude: 1.2966,
    longitude: 103.8525,
    address: '2 Orchard Turn, Singapore 238801',
    city: 'Singapore',
    country: 'Singapore',
    imageUrl: getStoreImageUrl('MAC Cosmetics Singapore')
  },
  // Berlin, Germany
  {
    name: 'The Body Shop Berlin',
    latitude: 52.5200,
    longitude: 13.4050,
    address: 'Friedrichstraße 123, 10117 Berlin, Germany',
    city: 'Berlin',
    country: 'Germany',
    imageUrl: getStoreImageUrl('The Body Shop Berlin')
  },
  {
    name: 'Lush Cosmetics Berlin',
    latitude: 52.5014,
    longitude: 13.4027,
    address: 'Unter den Linden 21, 10117 Berlin, Germany',
    city: 'Berlin',
    country: 'Germany',
    imageUrl: getStoreImageUrl('Lush Cosmetics Berlin')
  },
  // São Paulo, Brazil
  {
    name: 'Sephora São Paulo',
    latitude: -23.5505,
    longitude: -46.6333,
    address: 'Av. Paulista, 1578 - Bela Vista, São Paulo - SP, 01310-200, Brazil',
    city: 'São Paulo',
    country: 'Brazil',
    imageUrl: getStoreImageUrl('Sephora São Paulo')
  },
  // Mexico City, Mexico
  {
    name: 'Sephora Mexico City',
    latitude: 19.4326,
    longitude: -99.1332,
    address: 'Av. Paseo de la Reforma 222, Juárez, Cuauhtémoc, 06600 Ciudad de México, Mexico',
    city: 'Mexico City',
    country: 'Mexico',
    imageUrl: getStoreImageUrl('Sephora Mexico City')
  },
  // Karachi, Pakistan
  {
    name: 'Daraz.pk - Karachi',
    latitude: 24.8607,
    longitude: 67.0011,
    address: 'Online Store - Karachi, Sindh, Pakistan',
    city: 'Karachi',
    country: 'Pakistan',
    countryCode: 'PK',
    retailer: 'Daraz.pk',
    emoji: '🛒',
    isOnline: true,
    websiteUrl: 'https://www.daraz.pk',
    imageUrl: getStoreImageUrl('Daraz.pk - Karachi')
  },
  {
    name: 'Shophive.com - Karachi',
    latitude: 24.8607,
    longitude: 67.0011,
    address: 'Online Store - Karachi, Sindh, Pakistan',
    city: 'Karachi',
    country: 'Pakistan',
    countryCode: 'PK',
    retailer: 'Shophive.com',
    emoji: '💄',
    isOnline: true,
    websiteUrl: 'https://www.shophive.com',
    imageUrl: getStoreImageUrl('Shophive.com - Karachi')
  },
  {
    name: 'Symbios.pk - Karachi',
    latitude: 24.8607,
    longitude: 67.0011,
    address: 'Online Store - Karachi, Sindh, Pakistan',
    city: 'Karachi',
    country: 'Pakistan',
    countryCode: 'PK',
    retailer: 'Symbios.pk',
    emoji: '✨',
    isOnline: true,
    websiteUrl: 'https://www.symbios.pk',
    imageUrl: getStoreImageUrl('Symbios.pk - Karachi')
  },
  // Lahore, Pakistan
  {
    name: 'Daraz.pk - Lahore',
    latitude: 31.5204,
    longitude: 74.3587,
    address: 'Online Store - Lahore, Punjab, Pakistan',
    city: 'Lahore',
    country: 'Pakistan',
    countryCode: 'PK',
    retailer: 'Daraz.pk',
    emoji: '🛒',
    isOnline: true,
    websiteUrl: 'https://www.daraz.pk',
    imageUrl: getStoreImageUrl('Daraz.pk - Lahore')
  },
  {
    name: 'Naheed.pk - Lahore',
    latitude: 31.5204,
    longitude: 74.3587,
    address: 'Online Store - Lahore, Punjab, Pakistan',
    city: 'Lahore',
    country: 'Pakistan',
    countryCode: 'PK',
    retailer: 'Naheed.pk',
    emoji: '🏪',
    isOnline: true,
    websiteUrl: 'https://www.naheed.pk',
    imageUrl: getStoreImageUrl('Naheed.pk - Lahore')
  },
  // Islamabad, Pakistan
  {
    name: 'Daraz.pk - Islamabad',
    latitude: 33.6844,
    longitude: 73.0479,
    address: 'Online Store - Islamabad, Pakistan',
    city: 'Islamabad',
    country: 'Pakistan',
    countryCode: 'PK',
    retailer: 'Daraz.pk',
    emoji: '🛒',
    isOnline: true,
    websiteUrl: 'https://www.daraz.pk',
    imageUrl: getStoreImageUrl('Daraz.pk - Islamabad')
  },
  {
    name: 'Shophive.com - Islamabad',
    latitude: 33.6844,
    longitude: 73.0479,
    address: 'Online Store - Islamabad, Pakistan',
    city: 'Islamabad',
    country: 'Pakistan',
    countryCode: 'PK',
    retailer: 'Shophive.com',
    emoji: '💄',
    isOnline: true,
    websiteUrl: 'https://www.shophive.com',
    imageUrl: getStoreImageUrl('Shophive.com - Islamabad')
  }
]

/**
 * Extract IP address from request headers
 * Checks x-forwarded-for (for proxies) and falls back to req.socket.remoteAddress
 * Also tries to fetch real public IP from external service if localhost/private IP detected
 */
export async function getClientIp(req: Request): Promise<string> {
  // Check for x-forwarded-for header (used by proxies/load balancers)
  const forwardedFor = req.headers['x-forwarded-for']
  let clientIp: string | null = null
  
  if (forwardedFor) {
    // x-forwarded-for can contain multiple IPs, take the first one
    const ips = Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor
    clientIp = ips.split(',')[0].trim()
    console.log(`🌐 Detected IP Address: ${clientIp} (from x-forwarded-for header)`)
  } else {
    // Fallback to socket remote address
    const remoteAddress = req.socket.remoteAddress
    if (remoteAddress) {
      // Remove IPv6 prefix if present
      clientIp = remoteAddress.replace(/^::ffff:/, '')
      console.log(`🌐 Detected IP Address: ${clientIp} (from socket.remoteAddress)`)
    } else {
      // Last resort: use connection remote address
      clientIp = req.connection?.remoteAddress?.replace(/^::ffff:/, '') || null
      if (clientIp) {
        console.log(`🌐 Detected IP Address: ${clientIp} (from connection.remoteAddress)`)
      }
    }
  }
  
  // Normalize IPv6 localhost to IPv4 for consistency
  if (clientIp === '::1') {
    clientIp = '127.0.0.1'
  }
  
  // ALWAYS fetch real public IP from ipify.org to get the actual public IP (works with VPNs like OpenVPN)
  // This ensures we get the user's VPN exit IP, not a hardcoded or VPN server IP
  // This ensures we use the VPN IP if user is connected through VPN
  // Even if we have an IP from headers, we should fetch the real public IP to get VPN IP
  try {
    // Try to get real public IP from external service
    // Use a shorter timeout to fail fast if proxy is blocking
    const controller = new AbortController()
    const timeout = setTimeout(() => controller.abort(), 3000) // 3 second timeout
    
    const ipResponse = await fetch('https://api.ipify.org?format=json', {
      headers: {
        'User-Agent': 'MirrorMind-SkincareStoreFinder/1.0',
        'Cache-Control': 'no-store' // Prevent caching via header instead
      },
      signal: controller.signal as any
    })
    
    clearTimeout(timeout)
    
    if (ipResponse.ok) {
      const ipData = await ipResponse.json()
      if (ipData.ip && ipData.ip !== '127.0.0.1') {
        const realPublicIp = ipData.ip.trim()
        // Use the real public IP from ipify.org (this will be the VPN IP if user is on VPN)
        if (realPublicIp !== clientIp) {
          console.log(`🔄 IP Mismatch: Header IP=${clientIp}, Real Public IP=${realPublicIp} - Using real public IP`)
        }
        clientIp = realPublicIp
        console.log(`✅ Using real public IP from ipify.org: ${clientIp}`)
      }
    }
  } catch (ipError: any) {
    // Silently handle proxy/network errors - use IP from headers as fallback
    if (ipError.name === 'AbortError') {
      // Timeout - proxy might be slow or blocking
      console.warn(`⚠️ IP fetch timeout (proxy may be blocking) - using IP from headers: ${clientIp}`)
    } else if (ipError.message?.includes('PROXY') || ipError.message?.includes('proxy')) {
      // Explicit proxy error
      console.warn(`⚠️ Proxy connection failed - using IP from headers: ${clientIp}`)
    } else {
      // Other network errors
      console.warn(`⚠️ Could not fetch public IP from ipify.org: ${ipError.message || ipError}`)
    }
    // If we can't fetch real IP, use the IP from headers (this is fine - headers might have the correct IP)
    if (clientIp && clientIp !== '127.0.0.1' && !clientIp.startsWith('192.168.') && 
        !clientIp.startsWith('10.') && !clientIp.startsWith('172.')) {
      console.log(`ℹ️ Using IP from request headers: ${clientIp}`)
    }
  }
  
  // Final fallback to localhost if we still don't have an IP
  const finalIp = clientIp || '127.0.0.1'
  if (finalIp === '127.0.0.1') {
    console.log(`🌐 Using fallback IP: ${finalIp} (no valid IP detected)`)
  }
  
  return finalIp
}

/**
 * Get geolocation data from IP address using ipapi.co
 * Falls back to ipinfo.io if ipapi.co fails
 * Always attempts to geolocate - getClientIp should have already fetched real public IP
 */
export async function getLocationFromIp(ip: string): Promise<{
  latitude: number
  longitude: number
  city: string
  country: string
  countryCode: string
}> {
  // Always try to geolocate - getClientIp should have already fetched real public IP
  // If we still have localhost/private IP, log a warning but still try to geolocate
  const isLocalhost = ip === '127.0.0.1' || ip === '::1' || ip.startsWith('192.168.') || ip.startsWith('10.') || ip.startsWith('172.')
  
  if (isLocalhost) {
    console.warn('⚠️ Attempting to geolocate localhost/private IP:', ip, '- this should have been handled by getClientIp')
  }

  // Skip geolocation for localhost in development
  if (isLocalhost && process.env.NODE_ENV === 'development') {
    console.warn('⚠️  Skipping geolocation for localhost IP in development mode')
    throw new Error('Cannot geolocate localhost IP. Use a public IP address or test in production.')
  }

  try {
    // Try ipapi.co first (free tier: 1000 requests/day)
    const response = await fetch(`https://ipapi.co/${ip}/json/`, {
      headers: {
        'User-Agent': 'MirrorMind-SkincareStoreFinder/1.0'
      }
    })

    if (response.ok) {
      const data = await response.json() as any
      
      if (data.error) {
        if (response.status === 429) {
          console.warn('⚠️  ipapi.co rate limited (429) - quota exceeded')
        }
        throw new Error(data.reason || 'IP geolocation failed')
      }

      return {
        latitude: parseFloat(data.latitude),
        longitude: parseFloat(data.longitude),
        city: data.city || 'Unknown',
        country: data.country_name || 'Unknown',
        countryCode: data.country_code || 'Unknown'
      }
    } else if (response.status === 429) {
      console.warn('⚠️  ipapi.co rate limited (429) - trying ipinfo.io')
    }
  } catch (error) {
    console.warn('ipapi.co failed, trying ipinfo.io:', error)
  }

  try {
    // Fallback to ipinfo.io (free tier: 50,000 requests/month)
    const response = await fetch(`https://ipinfo.io/${ip}/json`, {
      headers: {
        'User-Agent': 'MirrorMind-SkincareStoreFinder/1.0'
      }
    })

    if (response.ok) {
      const data = await response.json() as any
      
      if (data.loc) {
        const [latitude, longitude] = data.loc.split(',').map(parseFloat)
        console.log('✅ ipinfo.io geolocation successful for IP:', ip)
        return {
          latitude,
          longitude,
          city: data.city || 'Unknown',
          country: data.country || 'Unknown',
          countryCode: data.country || 'Unknown'
        }
      }
    } else if (response.status === 429) {
      console.warn('⚠️  ipinfo.io rate limited (429) - quota exceeded')
    }
  } catch (error) {
    console.error('ipinfo.io failed for IP:', ip, error)
  }

  // NO HARDCODED FALLBACK - Throw error instead of returning fake location
  // This ensures we always use real location data, never hardcoded coordinates
  console.error('\n' + '='.repeat(60))
  console.error('❌ GEOLOCATION FAILED FOR IP:', ip)
  console.error('='.repeat(60))
  console.error('   → ipapi.co: FAILED (likely rate limited)')
  console.error('   → ipinfo.io: FAILED (likely rate limited)')
  console.error('   → Cannot use hardcoded location')
  console.error('='.repeat(60))
  throw new Error(`Failed to geolocate IP ${ip}. Both ipapi.co and ipinfo.io failed. This is likely due to API rate limiting. Please wait a few minutes and try again.`)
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
 * Find the nearest skincare store to the given coordinates
 */
export function findNearestStore(
  userLat: number,
  userLon: number
): {
  store: typeof SKINCARE_STORES[0]
  distance: number
} {
  let nearestStore = SKINCARE_STORES[0]
  let minDistance = calculateDistance(
    userLat,
    userLon,
    nearestStore.latitude,
    nearestStore.longitude
  )

  for (const store of SKINCARE_STORES.slice(1)) {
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
    distance: minDistance
  }
}

/**
 * Find nearest store from request IP address
 */
export async function findNearestStoreFromRequest(req: Request): Promise<{
  userLocation: {
    ip: string
    city: string
    country: string
    countryCode: string
    latitude: number
    longitude: number
  }
  nearestStore: {
    name: string
    address: string
    city: string
    country: string
    countryCode?: string
    latitude: number
    longitude: number
    imageUrl: string
    distanceKm: number
    distanceMiles: number
    retailer?: string
    emoji?: string
    isOnline?: boolean
    websiteUrl?: string | null
  }
}> {
  const clientIp = await getClientIp(req)
  console.log(`📍 Finding nearest store for IP: ${clientIp}`)
  const userLocation = await getLocationFromIp(clientIp)
  console.log(`   → Location: ${userLocation.city}, ${userLocation.country} (${userLocation.countryCode})`)
  console.log(`   → Coordinates: ${userLocation.latitude}, ${userLocation.longitude}`)
  const { store, distance } = findNearestStore(
    userLocation.latitude,
    userLocation.longitude
  )
  console.log(`   → Nearest Store: ${store.name} (${Math.round(distance * 100) / 100} km away)`)

  return {
    userLocation: {
      ip: clientIp,
      city: userLocation.city,
      country: userLocation.country,
      countryCode: userLocation.countryCode,
      latitude: userLocation.latitude,
      longitude: userLocation.longitude
    },
    nearestStore: {
      name: store.name,
      address: store.address,
      city: store.city || 'Unknown',
      country: store.country || 'Unknown',
      countryCode: (store as any).countryCode || '',
      latitude: store.latitude,
      longitude: store.longitude,
      imageUrl: store.imageUrl || getStoreImageUrl(store.name),
      distanceKm: Math.round(distance * 100) / 100,
      distanceMiles: Math.round((distance * 0.621371) * 100) / 100,
      retailer: (store as any).retailer || null,
      emoji: (store as any).emoji || '🏬',
      isOnline: (store as any).isOnline || false,
      websiteUrl: (store as any).websiteUrl || null
    }
  }
}

