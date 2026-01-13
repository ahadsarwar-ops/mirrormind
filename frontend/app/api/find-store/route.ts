import { NextRequest, NextResponse } from 'next/server'

/**
 * POST /api/find-store
 * 
 * Server-side endpoint to find nearest store using Google Places API
 * This avoids CORS issues by making the API call from the server
 */
export async function POST(request: NextRequest) {
  try {
    const { latitude, longitude } = await request.json()

    if (!latitude || !longitude) {
      return NextResponse.json(
        { error: 'Latitude and longitude are required' },
        { status: 400 }
      )
    }

    // Get API key from server-side environment variable
    const apiKey = process.env.GOOGLE_PLACES_API_KEY || 
                   process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY

    if (!apiKey) {
      return NextResponse.json(
        { error: 'Google Places API key not configured' },
        { status: 500 }
      )
    }

    // Call Google Places API from server (no CORS issues)
    const searchUrl = new URL('https://maps.googleapis.com/maps/api/place/nearbysearch/json')
    searchUrl.searchParams.set('location', `${latitude},${longitude}`)
    searchUrl.searchParams.set('radius', '5000') // 5km radius
    searchUrl.searchParams.set('keyword', 'skincare beauty cosmetics')
    searchUrl.searchParams.set('type', 'store')
    searchUrl.searchParams.set('key', apiKey)

    const response = await fetch(searchUrl.toString(), {
      cache: 'no-store'
    })

    if (!response.ok) {
      return NextResponse.json(
        { error: `Google Places API request failed: ${response.status}` },
        { status: response.status }
      )
    }

    const data = await response.json()

    if (data.status === 'OK' && data.results && data.results.length > 0) {
      // Get the nearest result (first one is closest)
      const place = data.results[0]
      
      // Calculate distance using Haversine formula
      const R = 6371 // Earth's radius in kilometers
      const dLat = toRadians(place.geometry.location.lat - latitude)
      const dLon = toRadians(place.geometry.location.lng - longitude)
      const a =
        Math.sin(dLat / 2) * Math.sin(dLat / 2) +
        Math.cos(toRadians(latitude)) *
          Math.cos(toRadians(place.geometry.location.lat)) *
          Math.sin(dLon / 2) *
          Math.sin(dLon / 2)
      const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
      const distance = R * c

      // Try to fetch products available at this store
      let storeProducts: any[] = []
      try {
        const productsResponse = await fetch(`${request.nextUrl.origin}/api/store-products`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify({
            storeName: place.name,
            storeRetailer: place.name,
            latitude: place.geometry.location.lat,
            longitude: place.geometry.location.lng,
            searchQuery: 'skincare beauty cosmetics'
          }),
        })
        
        if (productsResponse.ok) {
          const productsData = await productsResponse.json()
          storeProducts = productsData.products || []
        }
      } catch (productsError) {
        // Silently fail - products are optional
        console.warn('Failed to fetch store products:', productsError)
      }

      return NextResponse.json({
        success: true,
        store: {
          name: place.name,
          latitude: place.geometry.location.lat,
          longitude: place.geometry.location.lng,
          address: place.vicinity || place.formatted_address || 'Address not available',
          city: place.vicinity?.split(',')[0] || 'Unknown',
          country: 'Unknown',
          retailer: place.name,
          emoji: '🏬',
          isOnline: false,
          imageUrl: place.photos?.[0] 
            ? `https://maps.googleapis.com/maps/api/place/photo?maxwidth=800&photoreference=${place.photos[0].photo_reference}&key=${apiKey}`
            : undefined
        },
        distanceKm: Math.round(distance * 100) / 100,
        distanceMiles: Math.round((distance * 0.621371) * 100) / 100,
        products: storeProducts
      })
    }

    // No results found
    return NextResponse.json(
      { error: 'No nearby stores found', success: false },
      { status: 404 }
    )
  } catch (error: any) {
    console.error('Error finding store:', error)
    return NextResponse.json(
      { error: 'Failed to find store', details: error.message },
      { status: 500 }
    )
  }
}

function toRadians(degrees: number): number {
  return degrees * (Math.PI / 180)
}

