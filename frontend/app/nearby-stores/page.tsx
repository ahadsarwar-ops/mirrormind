'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'

/**
 * Nearby Stores Page
 * 
 * This page automatically detects the user's location
 * and displays nearby skincare stores.
 * 
 * Features:
 * - Automatic location detection
 * - Display of nearest skincare store with distance
 * - Clean, professional UI with loading states
 */
interface Location {
  city: string
  region: string
  country: string
  countryCode: string
  latitude: number
  longitude: number
  timezone: string
}

interface Store {
  name: string
  address?: string
  city?: string
  country?: string
  latitude: number
  longitude: number
  imageUrl?: string
  distanceKm: number
  distanceMiles: number
  isOnline?: boolean
  websiteUrl?: string | null
}

interface NearbyStoresData {
  success: boolean
  nearestStore: {
    store: Store & {
      city?: string
      country?: string
    }
  } | null
  nearbyStores?: Array<Store & {
    city?: string
    country?: string
    distanceKm?: number
    distanceMiles?: number
    rating?: number
    ratingCount?: number
    isOpen?: boolean
    website?: string
    phone?: string
    placeId?: string
    isOnline?: boolean
    websiteUrl?: string
  }>
  storeRetailer?: string
  storeEmoji?: string
  personalized: boolean
  message: string
  isRealData?: boolean
  isFallback?: boolean
}

/**
 * Get emoji for retailer name - uses data from API if available
 */
function getRetailerEmoji(retailer: string | null | undefined, storeEmoji?: string): string {
  // Use emoji from store data if available
  if (storeEmoji) return storeEmoji
  if (!retailer) return '🏬'
  // Fallback to default if no store emoji provided
  return '🏬'
}


export default function NearbyStoresPage() {
  const { data: session } = useSession()
  const [loading, setLoading] = useState(true)
  const [storesData, setStoresData] = useState<NearbyStoresData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [imageLoading, setImageLoading] = useState<Record<string, boolean>>({})
  const [imageError, setImageError] = useState<Record<string, boolean>>({})

  useEffect(() => {
    /**
     * Load nearby stores
     * This runs automatically when the page loads
     */
    async function loadStores() {
      try {
        setLoading(true)
        setError(null)

        // Step 1: Fetch user's real public IP from browser (this gets VPN IP if user is on VPN)
        // This is done client-side so it uses the user's actual network connection (including VPN)
        let vpnIp: string | null = null
        try {
          const ipResponse = await fetch('https://api.ipify.org?format=json', {
            cache: 'no-store'
          })
          if (ipResponse.ok) {
            const ipData = await ipResponse.json()
            vpnIp = ipData.ip
            console.log('🌐 Detected VPN/Public IP from browser:', vpnIp)
          }
        } catch (ipError) {
          console.warn('⚠️ Could not fetch IP from browser, will use server-detected IP')
        }

        // Step 2: Get nearby stores
        // Pass the VPN IP to the API so it uses the correct IP for geolocation
        const url = new URL(session?.user?.email 
          ? `/api/nearby-stores?userEmail=${encodeURIComponent(session.user.email)}`
          : '/api/nearby-stores', window.location.origin)
        
        // Pass the VPN IP if we detected it
        if (vpnIp) {
          url.searchParams.set('ip', vpnIp)
        }
        
        // Add timeout to prevent hanging (30 seconds should be enough for API response)
        // Increased from 15s to 30s to handle Google Places API calls
        const controller = new AbortController()
        const timeoutId = setTimeout(() => controller.abort(), 30000) // 30 second timeout
        
        try {
          const response = await fetch(url.toString(), {
            credentials: 'include', // Include session cookie
            signal: controller.signal,
            cache: 'no-store' // Prevent caching to ensure fresh IP detection
          })
          
          clearTimeout(timeoutId)
          
          if (!response.ok) {
            // Try to get error details from response
            let errorMessage = `API returned ${response.status}: ${response.statusText}`
            let errorDetails: any = null
            
            try {
              errorDetails = await response.json()
              if (errorDetails.message) {
                errorMessage = errorDetails.message
              } else if (errorDetails.error) {
                errorMessage = errorDetails.error
              }
              
              // Log detailed error for debugging
              console.error('❌ Nearby stores API error:', {
                status: response.status,
                error: errorDetails.error,
                message: errorDetails.message,
                details: errorDetails.details,
                troubleshooting: errorDetails.troubleshooting
              })
            } catch (jsonError) {
              // Response is not JSON, use status text
              console.error('❌ Nearby stores API error (non-JSON):', response.status, response.statusText)
            }
            
            throw new Error(errorMessage)
          }
          
          const result = await response.json()

          // Accept response if we have store information
          if (result.success || (result.nearestStore && result.nearestStore.store)) {
            setStoresData(result)
            // Reset image states when new data loads
            if (result.nearestStore?.store?.imageUrl) {
              const imageKey = result.nearestStore.store.imageUrl
              setImageError(prev => ({ ...prev, [imageKey]: false }))
              setImageLoading(prev => ({ ...prev, [imageKey]: true }))
            }
          } else {
            throw new Error(result.message || 'Failed to load store information')
          }
        } catch (fetchError: any) {
          clearTimeout(timeoutId)
          if (fetchError.name === 'AbortError') {
            throw new Error('Request timed out. Please try again.')
          }
          throw fetchError
        }

      } catch (err: any) {
        setError(err.message || 'Failed to load stores')
      } finally {
        setLoading(false)
      }
    }

    // Call the function when component mounts or session changes
    loadStores()
  }, [session])

  // Reset image loading state when store data changes
  useEffect(() => {
    if (storesData?.nearestStore?.store?.imageUrl) {
      const imageUrl = storesData.nearestStore.store.imageUrl
      // Set loading to true when new image URL is received
      setImageLoading(prev => {
        if (!prev[imageUrl]) {
          return { ...prev, [imageUrl]: true }
        }
        return prev
      })
      // Reset error state for new image
      setImageError(prev => ({ ...prev, [imageUrl]: false }))
    }
  }, [storesData?.nearestStore?.store?.imageUrl])

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-mind-violet mb-4"></div>
          <p className="text-white/60" style={{ fontFamily: 'Inter, sans-serif' }}>Loading nearby stores...</p>
        </div>
      </div>
    )
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 
            className="text-2xl font-semibold text-white mb-2"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Unable to Load Stores
          </h2>
          <p className="text-white/60 mb-6" style={{ fontFamily: 'Inter, sans-serif' }}>{error}</p>
          
          {/* Troubleshooting tips */}
          <div className="bg-white/5 rounded-lg p-4 mb-6 text-left">
            <p className="text-sm font-semibold text-white/80 mb-2" style={{ fontFamily: 'Inter, sans-serif' }}>
              Troubleshooting:
            </p>
            <ul className="text-sm text-white/60 space-y-1" style={{ fontFamily: 'Inter, sans-serif' }}>
              <li>• Check your internet connection</li>
              <li>• The geolocation service may be temporarily unavailable</li>
              <li>• Try refreshing the page in a few moments</li>
              <li>• If you're on a VPN, try disconnecting temporarily</li>
            </ul>
          </div>
          
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-xl transition-colors uppercase tracking-wider"
            style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  // Show warning if using fallback/fake data
  const isUsingFakeData = storesData?.isFallback === true || storesData?.isRealData === false

  return (
    <div className="min-h-screen bg-[#050505]">
      {/* Header Section */}
      <div className="bg-[#1A1A1A] border-b border-white/10">
        <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <h1 
            className="text-3xl md:text-4xl font-bold text-white mb-2"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Nearby Skincare Stores
          </h1>
        </div>
      </div>

      <div className="container mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Warning banner if using fake data */}
        {isUsingFakeData && (
          <div className="luxury-card border-l-4 border-yellow-400/50 p-4 mb-6 rounded-r-lg">
            <div className="flex">
              <div className="flex-shrink-0">
                <span className="text-yellow-400 text-xl">⚠️</span>
              </div>
              <div className="ml-3">
                <p className="text-sm text-white/80" style={{ fontFamily: 'Inter, sans-serif' }}>
                  <strong>Location Detection Issue:</strong> We couldn't detect your exact location. 
                  Showing sample store data. Please check your internet connection or try refreshing the page.
                </p>
                {storesData?.nearestStore?.store && (
                  <p className="text-xs text-white/60 mt-1" style={{ fontFamily: 'Inter, sans-serif' }}>
                    If this persists, check the backend terminal logs for IP detection details.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Nearest Store Card */}
        {storesData?.nearestStore && (
          <div className="luxury-card p-6 mb-8">
            <div className="flex items-start justify-between mb-4">
              <div>
                <h2 
                  className="text-2xl font-semibold text-white mb-2"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Nearest Store to You
                </h2>
                <p 
                  className="text-sm text-white/60"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  Based on your location
                </p>
              </div>
              {storesData.isRealData === false && (
                <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs font-medium">
                  Approximate Location
                </span>
              )}
              {storesData.isRealData === true && (
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs font-medium">
                  ✓ Real Location
                </span>
              )}
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {/* Store Information */}
              <div>
                {/* Store Logo/Image */}
                <div className="mb-4">
                  <div className="relative w-full h-48 rounded-lg overflow-hidden mb-3 shadow-md bg-gradient-to-br from-pastel-green-100 to-pastel-green-200">
                    {(() => {
                      const imageUrl = storesData.nearestStore.store.imageUrl
                      const isLoading = imageUrl ? (imageLoading[imageUrl] ?? true) : false
                      const hasError = imageUrl ? (imageError[imageUrl] ?? false) : true
                      const storeEmoji = storesData.storeEmoji || getRetailerEmoji(storesData.storeRetailer, storesData.storeEmoji)
                      
                      return (
                        <>
                          {imageUrl && (
                            <img
                              key={imageUrl}
                              src={imageUrl}
                              alt={storesData.nearestStore.store.name}
                              className={`w-full h-full object-cover transition-opacity duration-300 ${isLoading || hasError ? 'opacity-0 absolute' : 'opacity-100'}`}
                              loading="eager"
                              onError={(e) => {
                                setImageError(prev => ({ ...prev, [imageUrl]: true }))
                                setImageLoading(prev => ({ ...prev, [imageUrl]: false }))
                              }}
                              onLoad={(e) => {
                                const img = e.target as HTMLImageElement
                                if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                                  setImageError(prev => ({ ...prev, [imageUrl]: false }))
                                  setImageLoading(prev => ({ ...prev, [imageUrl]: false }))
                                }
                              }}
                            />
                          )}
                          {(isLoading || hasError || !imageUrl) && (
                            <div className="absolute inset-0 w-full h-full flex items-center justify-center bg-gradient-to-br from-pastel-green-100 to-pastel-green-200 z-10">
                              {isLoading && !hasError && imageUrl && (
                                <div className="text-center">
                                  <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-pastel-green-500 mb-2"></div>
                                  <p className="text-xs text-gray-600">Loading image...</p>
                                </div>
                              )}
                              {(hasError || !imageUrl) && (
                                <div className="text-center">
                                  <div className="text-4xl mb-2" role="img" aria-label={`${storesData.storeRetailer || 'Store'} emoji`}>
                                    {storeEmoji}
                                  </div>
                                  <p className="text-xs text-gray-600 font-medium">{storesData.nearestStore.store.name}</p>
                                  {hasError && imageUrl && (
                                    <p className="text-xs text-red-500 mt-1">Image failed to load</p>
                                  )}
                                </div>
                              )}
                            </div>
                          )}
                        </>
                      )
                    })()}
                  </div>
                </div>
                <h3 
                  className="text-xl font-medium text-white mb-3"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  {storesData.nearestStore.store.name}
                </h3>
                <div 
                  className="space-y-2 text-sm text-white/70"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  {/* For online stores, don't show address - show location info instead */}
                  {storesData.nearestStore.store.isOnline ? (
                    <>
                      {storesData.nearestStore.store.city && storesData.nearestStore.store.country && (
                        <p>
                          <span className="font-medium">Service Area:</span>{' '}
                          <span className="text-white/60">
                            {storesData.nearestStore.store.city}, {storesData.nearestStore.store.country}
                          </span>
                        </p>
                      )}
                      <p>
                        <span className="font-medium">Type:</span>{' '}
                        <span className="text-white/60">Online Store</span>
                      </p>
                    </>
                  ) : (
                    <>
                      {/* For physical stores, show full address */}
                      {storesData.nearestStore.store.address && (
                        <p>
                          <span className="font-medium">Address:</span>{' '}
                          <span className="text-white/60">{storesData.nearestStore.store.address}</span>
                        </p>
                      )}
                      {storesData.nearestStore.store.city && storesData.nearestStore.store.country && (
                        <p>
                          <span className="font-medium">Location:</span>{' '}
                          <span className="text-white/60">
                            {storesData.nearestStore.store.city}, {storesData.nearestStore.store.country}
                          </span>
                        </p>
                      )}
                    </>
                  )}
                  <div className="flex items-center gap-4 pt-2">
                    <div>
                      <span className="font-medium">Distance:</span>{' '}
                      <span className="text-mind-violet-light font-semibold">
                        {storesData.nearestStore.store.distanceKm.toFixed(2)} km
                      </span>
                      {' '}({storesData.nearestStore.store.distanceMiles.toFixed(2)} miles)
                    </div>
                  </div>
                  {storesData.storeRetailer && (
                    <p className="pt-2">
                      <span className="font-medium">Retailer:</span>{' '}
                      <span className="text-mind-violet-light font-semibold">{storesData.storeRetailer}</span>
                    </p>
                  )}
                </div>
                {/* Show appropriate button based on store type - using data from API */}
                {storesData.nearestStore.store.isOnline && storesData.nearestStore.store.websiteUrl ? (
                  // For online stores, show "Visit Website" button
                  <a
                    href={storesData.nearestStore.store.websiteUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-pastel-green-500 text-white rounded-lg hover:bg-pastel-green-600 transition-colors mt-4"
                  >
                    <span>🌐</span>
                    <span>Visit Website</span>
                  </a>
                ) : (
                  // For physical stores, show "Get Directions" button
                  <a
                    href={`https://www.google.com/maps/search/?api=1&query=${storesData.nearestStore.store.latitude},${storesData.nearestStore.store.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 px-4 py-2 bg-pastel-green-500 text-white rounded-lg hover:bg-pastel-green-600 transition-colors mt-4"
                  >
                    <span>📍</span>
                    <span>Get Directions</span>
                  </a>
                )}
              </div>

            </div>
          </div>
        )}

        {/* Nearby Stores Section - Show all nearby stores */}
        {storesData?.nearbyStores && storesData.nearbyStores.length > 1 && (
          <div className="mt-8">
            <h2 
              className="text-2xl font-semibold text-white mb-6"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Nearby Stores ({storesData.nearbyStores.length})
            </h2>
            <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {storesData.nearbyStores.slice(0, 9).map((store, index) => {
                const imageUrl = store.imageUrl
                const isLoading = imageUrl ? (imageLoading[imageUrl] ?? true) : false
                const hasError = imageUrl ? (imageError[imageUrl] ?? false) : true
                
                return (
                  <div key={store.placeId || index} className="luxury-card p-4">
                    {/* Store Image */}
                    <div className="relative w-full h-40 rounded-lg overflow-hidden mb-3 shadow-md bg-gradient-to-br from-pastel-green-100 to-pastel-green-200">
                      {imageUrl && (
                        <img
                          src={imageUrl}
                          alt={store.name}
                          className={`w-full h-full object-cover transition-opacity duration-300 ${isLoading || hasError ? 'opacity-0 absolute' : 'opacity-100'}`}
                          loading="lazy"
                          onError={(e) => {
                            setImageError(prev => ({ ...prev, [imageUrl]: true }))
                            setImageLoading(prev => ({ ...prev, [imageUrl]: false }))
                          }}
                          onLoad={(e) => {
                            const img = e.target as HTMLImageElement
                            if (img.naturalWidth > 0 && img.naturalHeight > 0) {
                              setImageError(prev => ({ ...prev, [imageUrl]: false }))
                              setImageLoading(prev => ({ ...prev, [imageUrl]: false }))
                            }
                          }}
                        />
                      )}
                      {(isLoading || hasError || !imageUrl) && (
                        <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-br from-pastel-green-100 to-pastel-green-200">
                          <span className="text-4xl">{store.emoji || '🏬'}</span>
                        </div>
                      )}
                    </div>
                    
                    {/* Store Info */}
                    <h3 className="text-lg font-semibold text-white mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                      {store.name}
                    </h3>
                    
                    {store.address && (
                      <p className="text-sm text-white/60 mb-2" style={{ fontFamily: 'Inter, sans-serif' }}>
                        {store.address}
                      </p>
                    )}
                    
                    <div className="flex items-center justify-between mt-3">
                      {store.distanceKm !== undefined && (
                        <span className="text-xs text-white/50" style={{ fontFamily: 'Inter, sans-serif' }}>
                          📍 {store.distanceKm.toFixed(1)} km away
                        </span>
                      )}
                      {store.rating && (
                        <span className="text-xs text-white/50" style={{ fontFamily: 'Inter, sans-serif' }}>
                          ⭐ {store.rating.toFixed(1)}
                        </span>
                      )}
                    </div>
                    
                    {/* Action Button */}
                    <a
                      href={`https://www.google.com/maps/search/?api=1&query=${store.latitude},${store.longitude}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-2 px-3 py-2 bg-pastel-green-500 text-white rounded-lg hover:bg-pastel-green-600 transition-colors mt-3 w-full justify-center text-sm"
                    >
                      <span>📍</span>
                      <span>Get Directions</span>
                    </a>
                  </div>
                )
              })}
            </div>
          </div>
        )}


        {/* Info Messages */}
        {storesData?.message && (
          <div className="mt-6 luxury-card border-mind-violet/30 rounded-lg p-4">
            <p className="text-sm text-white/90" style={{ fontFamily: 'Inter, sans-serif' }}>
              {storesData.message}
            </p>
          </div>
        )}

        {/* Global Location Detection Info */}
        <div className="mt-6 luxury-card border-mind-violet/30 rounded-lg p-4">
          <div className="flex items-start gap-3">
            <span className="text-2xl">🌍</span>
            <div>
              <h4 
                className="font-semibold text-white mb-2"
                style={{ fontFamily: 'Cormorant Garamond, serif' }}
              >
                Global Store Finder
              </h4>
              <p className="text-sm text-white/80" style={{ fontFamily: 'Inter, sans-serif' }}>
                Our system automatically detects your location from anywhere in the world. 
                We find the nearest skincare store from our global database. 
                Works worldwide - no matter where you are!
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

