'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'
import Link from 'next/link'
import { motion } from 'framer-motion'
import ProductCard from '@/components/ProductCard'
import NearestStore from '@/components/NearestStore'
import { getCurrentPosition, isGeolocationSupported } from '@/lib/geolocation'
import { findNearestPhysicalStore, findNearestStoreWithGooglePlaces } from '@/lib/store-finder-client'

/**
 * Products Page
 * Displays recommended skincare products based on user's skin analysis
 * Uses browser geolocation to find nearest physical store
 */
export default function ProductsPage() {
  const { data: session } = useSession()
  const [loading, setLoading] = useState(true)
  const [products, setProducts] = useState<any[]>([])
  const [error, setError] = useState<string | null>(null)
  const [nearestStore, setNearestStore] = useState<any>(null)
  const [storeLoading, setStoreLoading] = useState(true)
  const [storeError, setStoreError] = useState<string | null>(null)

  // Load products (separate from store finding)
  useEffect(() => {
    async function loadProducts() {
      try {
        setLoading(true)
        setError(null)

        // Get user's IP for location detection (fallback for products)
        let userIp: string | null = null
        try {
          const ipResponse = await fetch('https://api.ipify.org?format=json', {
            cache: 'no-store'
          })
          if (ipResponse.ok) {
            const ipData = await ipResponse.json()
            userIp = ipData.ip
          }
        } catch (ipError) {
          console.warn('Could not fetch IP')
        }
        
        // Use Google scraper API to get products from nearby locations (NO hardcoded products)
        console.log('🛍️ Loading products from Google scraper (location-aware)...')
        const response = await fetch('/api/google-scrape-skincare', {
          cache: 'no-store', // Always fetch fresh scraped data
          credentials: 'include',
        })
        
        if (!response.ok) {
          // Try to get error message from response
          let errorMessage = `Failed to scrape products: ${response.statusText}`
          try {
            const errorData = await response.json()
            if (errorData.message) {
              errorMessage = errorData.message
            } else if (errorData.error) {
              errorMessage = errorData.error
            }
          } catch {
            // If response is not JSON, use status text
          }
          throw new Error(errorMessage)
        }
        
        const data = await response.json()
        
        if (data.success && data.products && data.products.length > 0) {
          console.log(`✅ Loaded ${data.products.length} scraped products from nearby locations`)
          // Convert scraped products to the format expected by ProductCard
          const formattedProducts = data.products.map((p: any, index: number) => ({
            id: `scraped-${index}`,
            name: p.name,
            brand: p.retailer || 'Skincare',
            price: p.convertedPrice || p.originalPrice || 0,
            imageUrl: p.imageUrl || '',
            retailer: p.retailer,
            affiliateUrl: p.productUrl,
            reason: p.description || p.name,
            category: 'Skincare',
            currency: p.currency || data.location?.currency || 'USD',
          }))
          setProducts(formattedProducts)
        } else {
          console.warn('⚠️ No products scraped - showing empty state')
          setProducts([])
          throw new Error('No products found. The scraper is searching for nearby skincare retailers. Please try again.')
        }
        
        // Store the nearest store from API response as fallback
        // This will be used if browser geolocation fails
        if (data.nearestStore?.store && !data.nearestStore.store.isOnline) {
          console.log('📍 Store from API (will use as fallback):', data.nearestStore.store.name)
          // Don't set it yet - let browser geolocation try first
          // We'll use this in the catch block of the geolocation attempt
        }
      } catch (err: any) {
        setError(err.message || 'Failed to load products')
      } finally {
        setLoading(false)
      }
    }

    loadProducts()
  }, [session])

  // Find nearest store using IP address detection + Google Places API
  useEffect(() => {
    async function findNearestStore() {
      setStoreLoading(true)
      setStoreError(null)

      try {
        // Step 1: Detect user's IP address from browser
        let userIp: string | null = null
        try {
          const ipResponse = await fetch('https://api.ipify.org?format=json', {
            cache: 'no-store'
          })
          if (ipResponse.ok) {
            const ipData = await ipResponse.json()
            userIp = ipData.ip
            console.log('🌐 Detected IP address:', userIp)
          }
        } catch (ipError) {
          console.warn('⚠️ Could not fetch IP from browser')
        }

        // Step 2: Get user's location from IP address
        const locationUrl = new URL('/api/location', window.location.origin)
        if (userIp) {
          locationUrl.searchParams.set('ip', userIp)
        }

        const locationResponse = await fetch(locationUrl.toString(), {
          cache: 'no-store'
        })

        if (!locationResponse.ok) {
          throw new Error('Failed to detect location from IP address')
        }

        const locationData = await locationResponse.json()

        if (!locationData.success || !locationData.location) {
          throw new Error('Location data not available')
        }

        const { latitude, longitude, city, country } = locationData.location
        console.log(`📍 Location detected from IP: ${city}, ${country} (${latitude}, ${longitude})`)

        // Step 3: Find nearest store using Google Places API with IP-detected location
        let result = await findNearestStoreWithGooglePlaces(
          latitude,
          longitude
        )

        if (result) {
          setNearestStore({
            ...result.store,
            distanceKm: result.distanceKm,
            distanceMiles: result.distanceMiles
          })
          console.log('✅ Nearest store found via Google Places API:', result.store.name, `${result.distanceKm} km away`)
          
          // If products are included in the result, use them
          if (result.products && result.products.length > 0) {
            console.log(`✅ Found ${result.products.length} real products at store`)
            setProducts(result.products)
          }
        } else {
          // No Google Places results - check if API key is configured
          const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || 
                         process.env.NEXT_PUBLIC_GOOGLE_PLACES_API_KEY
          if (!apiKey) {
            setStoreError('Google Places API key not configured. Please configure NEXT_PUBLIC_GOOGLE_MAPS_API_KEY to find real-time nearby stores.')
          } else {
            setStoreError('No nearby stores found via Google Places API. Please try selecting a city manually.')
          }
        }
      } catch (err: any) {
        console.error('❌ IP-based location detection failed:', err)
        setStoreError(err.message || 'Failed to detect location from IP address. Please try selecting a city manually.')
      } finally {
        setStoreLoading(false)
      }
    }

    findNearestStore()
  }, [])

  if (loading) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-2 border-white/10 border-t-mind-violet mb-4"></div>
          <p 
            className="text-white/60"
            style={{ fontFamily: 'Inter, sans-serif' }}
          >
            Loading products...
          </p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-[#050505] flex items-center justify-center px-4">
        <div className="text-center max-w-md luxury-card p-8">
          <div className="text-6xl mb-4">⚠️</div>
          <h2 
            className="text-2xl font-bold text-white mb-2"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Unable to Load Products
          </h2>
          <p 
            className="text-white/60 mb-6"
            style={{ fontFamily: 'Inter, sans-serif' }}
          >
            {error}
          </p>
          <button
            onClick={() => window.location.reload()}
            className="px-6 py-3 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-xl font-semibold tracking-wider uppercase transition-colors"
            style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
          >
            Try Again
          </button>
        </div>
      </div>
    )
  }

  return (
    <main className="min-h-screen bg-[#050505]">
      {/* Background Gradient - Matching Landing Page */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-mind-violet/10 via-transparent to-transparent" />
        
        {/* Animated Background Blobs - Matching Landing Page */}
        <motion.div
          className="absolute top-20 right-20 w-96 h-96 bg-mind-violet/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.3, 0.5, 0.3],
            x: [0, 30, 0],
            y: [0, 20, 0],
          }}
          transition={{
            duration: 8,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
        <motion.div
          className="absolute bottom-20 left-20 w-80 h-80 bg-mind-violet-light/10 rounded-full blur-3xl"
          animate={{
            scale: [1, 1.3, 1],
            opacity: [0.2, 0.4, 0.2],
            x: [0, -20, 0],
            y: [0, -30, 0],
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut",
          }}
        />
      </div>

      {/* Header Section - Matching Landing Page Style */}
      <section className="relative py-16 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-7xl relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center mb-12"
          >
            <h1 
              className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 tracking-tight"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Recommended Skincare Products
            </h1>
            <p 
              className="text-lg text-white/60 font-light max-w-2xl mx-auto"
              style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.02em' }}
            >
              Personalized product recommendations based on your skin analysis
            </p>
          </motion.div>
        </div>
      </section>

      {/* Nearest Store Section - Uses Browser Geolocation */}
      <NearestStore
        store={nearestStore}
        isLoading={storeLoading}
        error={storeError}
        onRetry={() => {
          setStoreError(null)
          setStoreLoading(true)
          // Retry finding nearest store
          async function retryFindStore() {
            try {
              const position = await getCurrentPosition({
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0 // Don't use cache on retry
              })
              const result = await findNearestStoreWithGooglePlaces(
                position.latitude,
                position.longitude
              )
              if (result) {
                setNearestStore({
                  ...result.store,
                  distanceKm: result.distanceKm,
                  distanceMiles: result.distanceMiles
                })
                setStoreError(null)
              } else {
                setStoreError('No nearby stores found.')
              }
            } catch (err: any) {
              setStoreError(err.message || 'Failed to find nearest store.')
            } finally {
              setStoreLoading(false)
            }
          }
          retryFindStore()
        }}
      />

      {/* Products Section */}
      <section className="relative py-12 px-4 sm:px-6 lg:px-8">
        <div className="container mx-auto max-w-7xl relative z-10">
          {/* Info message for non-logged-in users */}
          {!session && (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="mb-8 luxury-card border-mind-violet/30 p-6"
            >
              <p 
                className="text-sm text-white/80"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                💡 <strong>Tip:</strong> <Link href="/upload" className="text-mind-violet-light hover:text-mind-violet underline">Sign in and analyze your skin</Link> to get personalized product recommendations based on your skin type and concerns!
              </p>
            </motion.div>
          )}

          {/* Products Grid */}
          {products.length > 0 ? (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.3 }}
              className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6"
            >
              {products.map((product, index) => (
                <motion.div
                  key={product.id}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.5, delay: 0.1 * index }}
                >
                  <ProductCard
                    id={product.id}
                    name={product.name}
                    brand={product.brand || 'MirrorMind'}
                    price={product.price || 0}
                    imageUrl={product.imageUrl || 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&h=400&fit=crop&q=80'}
                    rating={4.5}
                    compatibilityScore={85}
                    index={index}
                    affiliateUrl={product.affiliateUrl}
                  />
                </motion.div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.6 }}
              className="luxury-card p-12 text-center"
            >
              <p 
                className="text-white/60 mb-6"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                No products available at this time.
              </p>
              {!session && (
                <Link
                  href="/upload"
                  className="inline-block px-8 py-4 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-xl font-semibold tracking-wider uppercase transition-colors"
                  style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                >
                  Analyze Your Skin
                </Link>
              )}
            </motion.div>
          )}
        </div>
      </section>
    </main>
  )
}

