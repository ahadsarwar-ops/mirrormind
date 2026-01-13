/**
 * Google Places API utility functions
 * Used to find nearby stores related to product recommendations
 */

interface GooglePlace {
  place_id: string
  name: string
  vicinity?: string
  formatted_address?: string
  geometry: {
    location: {
      lat: number
      lng: number
    }
  }
  rating?: number
  user_ratings_total?: number
  types?: string[]
  opening_hours?: {
    open_now?: boolean
  }
  photos?: Array<{
    photo_reference: string
    height: number
    width: number
  }>
  website?: string
  international_phone_number?: string
}

interface NearbySearchResponse {
  results: GooglePlace[]
  status: string
  error_message?: string
}

interface PlaceDetailsResponse {
  result: GooglePlace & {
    website?: string
    international_phone_number?: string
    opening_hours?: {
      open_now?: boolean
      weekday_text?: string[]
    }
  }
  status: string
  error_message?: string
}

/**
 * Search for nearby stores using Google Places API
 * @param latitude User's latitude
 * @param longitude User's longitude
 * @param radius Search radius in meters (default: 5000 = 5km)
 * @param keywords Product-related keywords (e.g., "skincare", "beauty", "cosmetics")
 * @returns Array of nearby stores
 */
export async function searchNearbyStores(
  latitude: number,
  longitude: number,
  radius: number = 5000,
  keywords: string[] = ['skincare', 'beauty store', 'cosmetics']
): Promise<Array<{
  placeId: string
  name: string
  address: string
  latitude: number
  longitude: number
  rating?: number
  ratingCount?: number
  isOpen?: boolean
  website?: string
  phone?: string
  imageUrl?: string
  distance?: number
}>> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

  if (!apiKey) {
    console.warn('⚠️ Google Places API key not found. Falling back to hardcoded stores.')
    return []
  }

  const stores: Array<{
    placeId: string
    name: string
    address: string
    latitude: number
    longitude: number
    rating?: number
    ratingCount?: number
    isOpen?: boolean
    website?: string
    phone?: string
    imageUrl?: string
    distance?: number
  }> = []

  try {
    // Optimized search: Use only top keywords and place types to reduce API calls
    // Limit to top 3 keywords and top 3 place types to avoid excessive API calls
    const topKeywords = keywords.slice(0, 3) // Only use top 3 keywords
    const placeTypes = ['beauty_salon', 'pharmacy', 'store'] // Reduced from 5 to 3, removed duplicates
    
    // Track seen place IDs to avoid duplicates early
    const seenPlaceIds = new Set<string>()
    const maxStores = 10 // Target number of stores
    
    // Search with optimized strategy: prioritize most relevant combinations
    for (const keyword of topKeywords) {
      // Early exit if we already have enough stores
      if (stores.length >= maxStores) {
        break
      }
      
      for (const placeType of placeTypes) {
        // Early exit if we already have enough stores
        if (stores.length >= maxStores) {
          break
        }
        
        const searchUrl = new URL('https://maps.googleapis.com/maps/api/place/nearbysearch/json')
        searchUrl.searchParams.set('location', `${latitude},${longitude}`)
        searchUrl.searchParams.set('radius', radius.toString())
        searchUrl.searchParams.set('keyword', keyword)
        searchUrl.searchParams.set('type', placeType)
        searchUrl.searchParams.set('key', apiKey)

        // Create abort controller for timeout
        const abortController = new AbortController()
        let timeoutId: NodeJS.Timeout | null = null
        
        try {
          timeoutId = setTimeout(() => abortController.abort(), 5000) // 5 second timeout per request
          
          const response = await fetch(searchUrl.toString(), {
            cache: 'no-store',
            signal: abortController.signal
          })
          
          if (timeoutId) {
            clearTimeout(timeoutId)
            timeoutId = null
          }

          if (!response.ok) {
            console.warn(`⚠️ Google Places API request failed for keyword "${keyword}" type "${placeType}": ${response.statusText}`)
            continue
          }

          const data: NearbySearchResponse = await response.json()

          if (data.status !== 'OK' && data.status !== 'ZERO_RESULTS') {
            console.warn(`⚠️ Google Places API error for keyword "${keyword}" type "${placeType}": ${data.status} - ${data.error_message || ''}`)
            continue
          }

          if (data.results && data.results.length > 0) {
            console.log(`✅ Found ${data.results.length} places for keyword "${keyword}" with type "${placeType}"`)
            
            // Process results without calling place details (to save API calls and time)
            // Only get basic info from nearby search results
            for (const place of data.results.slice(0, 5)) { // Increased from 3 to 5 since we're not calling details
              // Skip if we've already seen this place
              if (seenPlaceIds.has(place.place_id)) {
                continue
              }
              
              // Early exit if we have enough stores
              if (stores.length >= maxStores) {
                break
              }
              
              seenPlaceIds.add(place.place_id)
              
              // Calculate distance
              const distance = calculateDistance(
                latitude,
                longitude,
                place.geometry.location.lat,
                place.geometry.location.lng
              )

              // Get photo URL if available (no additional API call needed)
              let imageUrl: string | undefined
              if (place.photos && place.photos.length > 0) {
                const photo = place.photos[0]
                imageUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${photo.photo_reference}&key=${apiKey}`
              }

              stores.push({
                placeId: place.place_id,
                name: place.name,
                address: place.vicinity || place.formatted_address || 'Address not available',
                latitude: place.geometry.location.lat,
                longitude: place.geometry.location.lng,
                rating: place.rating,
                ratingCount: place.user_ratings_total,
                isOpen: place.opening_hours?.open_now,
                // Skip website and phone to avoid additional API calls - can be added later if needed
                imageUrl,
                distance
              })
            }
          }
        } catch (fetchError: any) {
          // Ensure timeout is cleared
          if (timeoutId) {
            clearTimeout(timeoutId)
            timeoutId = null
          }
          
          if (fetchError.name === 'AbortError' || fetchError.name === 'TimeoutError') {
            console.warn(`⚠️ Request timeout for keyword "${keyword}" type "${placeType}"`)
          } else {
            console.warn(`⚠️ Error fetching places for keyword "${keyword}" type "${placeType}":`, fetchError.message)
          }
          continue
        }
      }
    }

    // Remove duplicates based on place_id and sort by distance
    const uniqueStores = Array.from(
      new Map(stores.map(store => [store.placeId, store])).values()
    ).sort((a, b) => (a.distance || 0) - (b.distance || 0))

    return uniqueStores.slice(0, maxStores) // Return top stores
  } catch (error) {
    console.error('❌ Error searching nearby stores with Google Places API:', error)
    return []
  }
}

/**
 * Get detailed information about a place
 */
async function getPlaceDetails(placeId: string, apiKey: string): Promise<PlaceDetailsResponse | null> {
  try {
    const detailsUrl = new URL('https://maps.googleapis.com/maps/api/place/details/json')
    detailsUrl.searchParams.set('place_id', placeId)
    detailsUrl.searchParams.set('fields', 'formatted_address,website,international_phone_number,opening_hours,rating,user_ratings_total')
    detailsUrl.searchParams.set('key', apiKey)

    const response = await fetch(detailsUrl.toString(), {
      cache: 'no-store'
    })

    if (!response.ok) {
      return null
    }

    const data: PlaceDetailsResponse = await response.json()
    return data.status === 'OK' ? data : null
  } catch (error) {
    console.warn('⚠️ Error fetching place details:', error)
    return null
  }
}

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
  return R * c // Distance in kilometers
}

/**
 * Get product-related search keywords based on product categories
 */
export function getProductKeywords(products: Array<{ category?: string; brand?: string }>): string[] {
  const keywords = new Set<string>(['skincare', 'beauty store', 'cosmetics', 'beauty salon', 'pharmacy', 'cosmetic store'])

  // Add keywords based on product categories
  products.forEach(product => {
    if (product.category) {
      const category = product.category.toLowerCase()
      if (category.includes('serum') || category.includes('moisturizer') || category.includes('cleanser')) {
        keywords.add('skincare')
        keywords.add('beauty products')
        keywords.add('cosmetic store')
      }
      if (category.includes('sunscreen')) {
        keywords.add('sunscreen store')
        keywords.add('skincare')
        keywords.add('pharmacy')
      }
      if (category.includes('treatment')) {
        keywords.add('skincare clinic')
        keywords.add('beauty store')
        keywords.add('beauty salon')
      }
    }
  })

  return Array.from(keywords)
}

