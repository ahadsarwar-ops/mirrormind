'use client'

import Link from 'next/link'
import { useState, useEffect, Suspense } from 'react'
import { useSearchParams } from 'next/navigation'
import { toast } from 'sonner'
import ProductCard from '@/components/ProductCard'
import Button from '@/components/ui/Button'

/**
 * Get online store information based on user's IP location and retailer
 * Works internationally - determines best online store based on user's country
 */
function getOnlineStoreInfo(retailer: string, userLocation?: any): any {
  const retailerLower = retailer.toLowerCase()
  const userCountry = userLocation?.country || ''
  const userCountryCode = userLocation?.countryCode || ''
  const countryLower = userCountry.toLowerCase()
  
  // Helper function to get Amazon URL by country
  const getAmazonUrlByCountry = (countryCode: string): string => {
    const codeLower = countryCode.toLowerCase()
    const amazonUrls: Record<string, string> = {
      'uk': 'https://www.amazon.co.uk',
      'gb': 'https://www.amazon.co.uk',
      'ca': 'https://www.amazon.ca',
      'au': 'https://www.amazon.com.au',
      'de': 'https://www.amazon.de',
      'fr': 'https://www.amazon.fr',
      'it': 'https://www.amazon.it',
      'es': 'https://www.amazon.es',
      'in': 'https://www.amazon.in',
      'jp': 'https://www.amazon.co.jp',
      'cn': 'https://www.amazon.cn',
      'mx': 'https://www.amazon.com.mx',
      'br': 'https://www.amazon.com.br'
    }
    return amazonUrls[codeLower] || 'https://www.amazon.com'
  }
  
  // Map countries/regions to their preferred online stores
  const getStoreForLocation = (country: string, countryCode: string): any => {
    const countryLower = country.toLowerCase()
    const codeLower = countryCode.toLowerCase()
    
    // Pakistan
    if (countryLower.includes('pakistan') || codeLower === 'pk') {
      return {
        name: 'Daraz.pk',
        retailer: 'Daraz.pk',
        emoji: '🛒',
        isOnline: true,
        websiteUrl: 'https://www.daraz.pk',
        imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop&q=80',
        serviceArea: 'Pakistan',
        description: 'Shop online at Daraz.pk - Pakistan\'s leading online marketplace'
      }
    }
    
    // United States & Canada
    if (countryLower.includes('united states') || countryLower.includes('usa') || 
        countryLower.includes('canada') || codeLower === 'us' || codeLower === 'ca') {
      return {
        name: 'Sephora',
        retailer: 'Sephora',
        emoji: '💋',
        isOnline: true,
        websiteUrl: codeLower === 'ca' ? 'https://www.sephora.ca' : 'https://www.sephora.com',
        imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80',
        serviceArea: countryLower.includes('canada') ? 'Canada' : 'United States',
        description: 'Shop online at Sephora - Beauty products and cosmetics'
      }
    }
    
    // United Kingdom
    if (countryLower.includes('united kingdom') || countryLower.includes('uk') || 
        countryLower.includes('britain') || codeLower === 'gb') {
      return {
        name: 'Boots',
        retailer: 'Boots',
        emoji: '💄',
        isOnline: true,
        websiteUrl: 'https://www.boots.com',
        imageUrl: 'https://images.unsplash.com/photo-1556228578-af63f50c0bae?w=800&h=600&fit=crop&q=80',
        serviceArea: 'United Kingdom',
        description: 'Shop online at Boots - Beauty and skincare products'
      }
    }
    
    // Australia & New Zealand
    if (countryLower.includes('australia') || countryLower.includes('new zealand') || 
        codeLower === 'au' || codeLower === 'nz') {
      return {
        name: 'Sephora Australia',
        retailer: 'Sephora',
        emoji: '💋',
        isOnline: true,
        websiteUrl: 'https://www.sephora.com.au',
        imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80',
        serviceArea: countryLower.includes('new zealand') ? 'New Zealand' : 'Australia',
        description: 'Shop online at Sephora - Beauty products and cosmetics'
      }
    }
    
    // India
    if (countryLower.includes('india') || codeLower === 'in') {
      return {
        name: 'Nykaa',
        retailer: 'Nykaa',
        emoji: '✨',
        isOnline: true,
        websiteUrl: 'https://www.nykaa.com',
        imageUrl: 'https://images.unsplash.com/photo-1571875257727-256c39da42af?w=800&h=600&fit=crop&q=80',
        serviceArea: 'India',
        description: 'Shop online at Nykaa - India\'s leading beauty destination'
      }
    }
    
    // UAE & Middle East
    if (countryLower.includes('uae') || countryLower.includes('united arab emirates') || 
        countryLower.includes('saudi') || countryLower.includes('qatar') || 
        codeLower === 'ae' || codeLower === 'sa' || codeLower === 'qa') {
      return {
        name: 'Sephora Middle East',
        retailer: 'Sephora',
        emoji: '💋',
        isOnline: true,
        websiteUrl: 'https://www.sephora.ae',
        imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80',
        serviceArea: userCountry || 'Middle East',
        description: 'Shop online at Sephora - Beauty products and cosmetics'
      }
    }
    
    // Europe (France, Germany, Italy, Spain, etc.)
    if (countryLower.includes('france') || countryLower.includes('germany') || 
        countryLower.includes('italy') || countryLower.includes('spain') ||
        codeLower === 'fr' || codeLower === 'de' || codeLower === 'it' || codeLower === 'es') {
      return {
        name: 'Sephora Europe',
        retailer: 'Sephora',
        emoji: '💋',
        isOnline: true,
        websiteUrl: 'https://www.sephora.fr',
        imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80',
        serviceArea: userCountry || 'Europe',
        description: 'Shop online at Sephora - Beauty products and cosmetics'
      }
    }
    
    // Southeast Asia (Singapore, Malaysia, Thailand, etc.)
    if (countryLower.includes('singapore') || countryLower.includes('malaysia') || 
        countryLower.includes('thailand') || countryLower.includes('indonesia') ||
        codeLower === 'sg' || codeLower === 'my' || codeLower === 'th' || codeLower === 'id') {
      return {
        name: 'Sephora Southeast Asia',
        retailer: 'Sephora',
        emoji: '💋',
        isOnline: true,
        websiteUrl: 'https://www.sephora.sg',
        imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80',
        serviceArea: userCountry || 'Southeast Asia',
        description: 'Shop online at Sephora - Beauty products and cosmetics'
      }
    }
    
    // Default: Amazon (available worldwide) - ALL products are on Amazon
    const amazonUrl = getAmazonUrlByCountry(countryCode)
    return {
      name: 'Amazon',
      retailer: 'Amazon',
      emoji: '📦',
      isOnline: true,
      websiteUrl: amazonUrl,
      imageUrl: 'https://images.unsplash.com/photo-1607082349566-187342175e2f?w=800&h=600&fit=crop&q=80',
      serviceArea: 'Worldwide',
      description: 'Shop online at Amazon - All products available internationally'
    }
  }
  
  // First, try to match retailer from products
  const retailerStores: Record<string, any> = {
    'daraz.pk': {
      name: 'Daraz.pk',
      retailer: 'Daraz.pk',
      emoji: '🛒',
      isOnline: true,
      websiteUrl: 'https://www.daraz.pk',
      imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop&q=80',
      serviceArea: userCountry || 'Pakistan',
      description: 'Shop online at Daraz.pk - Pakistan\'s leading online marketplace'
    },
    'daraz': {
      name: 'Daraz.pk',
      retailer: 'Daraz.pk',
      emoji: '🛒',
      isOnline: true,
      websiteUrl: 'https://www.daraz.pk',
      imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop&q=80',
      serviceArea: userCountry || 'Pakistan',
      description: 'Shop online at Daraz.pk - Pakistan\'s leading online marketplace'
    },
    'sephora': {
      name: 'Sephora',
      retailer: 'Sephora',
      emoji: '💋',
      isOnline: true,
      websiteUrl: userCountryCode === 'ca' ? 'https://www.sephora.ca' : 
                   userCountryCode === 'au' ? 'https://www.sephora.com.au' :
                   userCountryCode === 'ae' ? 'https://www.sephora.ae' :
                   userCountryCode === 'sg' ? 'https://www.sephora.sg' :
                   userCountryCode === 'fr' ? 'https://www.sephora.fr' : 'https://www.sephora.com',
      imageUrl: 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=800&h=600&fit=crop&q=80',
      serviceArea: userCountry || 'International',
      description: 'Shop online at Sephora - Beauty products and cosmetics'
    },
    'amazon': {
      name: 'Amazon',
      retailer: 'Amazon',
      emoji: '📦',
      isOnline: true,
      websiteUrl: getAmazonUrlByCountry(userCountryCode),
      imageUrl: 'https://images.unsplash.com/photo-1607082349566-187342175e2f?w=800&h=600&fit=crop&q=80',
      serviceArea: userCountry || 'Worldwide',
      description: 'Shop online at Amazon - Global online marketplace'
    }
  }
  
  // PRIORITY: Determine store based on user's location first (works internationally)
  // This ensures users see the best online store for their country
  if (userCountry || userCountryCode) {
    const locationBasedStore = getStoreForLocation(userCountry, userCountryCode)
    
    // CRITICAL: ALWAYS return location-based store when location is available
    // Ignore retailer from products - location takes priority
    // This ensures US users see Sephora, not Daraz.pk
    console.log(`📍 Location-based store: ${userCountry} (${userCountryCode}) → ${locationBasedStore.name}`)
    return locationBasedStore
  }
  
  // Fallback: Try to match retailer from products if no location
  for (const [key, store] of Object.entries(retailerStores)) {
    if (retailerLower.includes(key.toLowerCase()) || key.toLowerCase().includes(retailerLower)) {
      return store
    }
  }
  
  // Default fallback
  return {
    name: retailer || 'Online Store',
    retailer: retailer || 'Online Store',
    emoji: '🛒',
    isOnline: true,
    websiteUrl: '#',
    imageUrl: 'https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?w=800&h=600&fit=crop&q=80',
    serviceArea: userCountry || 'Online',
    description: `Shop online at ${retailer || 'our recommended store'}`
  }
}

function ResultsContent() {
  const [selectedTab, setSelectedTab] = useState<'overview' | 'details'>('overview')
  const [analysis, setAnalysis] = useState<any>(null)
  const [loading, setLoading] = useState(true)
  const [recommendedProducts, setRecommendedProducts] = useState<any[]>([])
  const [productsLoading, setProductsLoading] = useState(false)
  const [nearestStore, setNearestStore] = useState<any>(null)
  const searchParams = useSearchParams()

  /**
   * REMOVED: Fake product generation function
   * We now ONLY use real products from the backend API via Gemini AI
   * No fake/mock products will be shown to users
   */

  /**
   * Load recommended products based on skin analysis
   * Uses nearby-stores API which automatically filters products by IP address/location
   * This ensures REAL products from the backend using Gemini AI based on user's skin analysis
   */
  const loadRecommendedProducts = async (analysisData: any) => {
    if (!analysisData) return
    
    setProductsLoading(true)
    try {
      // Step 1: Fetch user's real public IP from browser (this gets VPN IP if user is on VPN)
      // This is done client-side so it uses the user's actual network connection (including VPN)
      let userIp: string | null = null
      try {
        const ipResponse = await fetch('https://api.ipify.org?format=json', {
          cache: 'no-store'
        })
        if (ipResponse.ok) {
          const ipData = await ipResponse.json()
          userIp = ipData.ip
          console.log('🌐 Detected user IP from browser:', userIp)
        }
      } catch (ipError) {
        console.warn('⚠️ Could not fetch IP from browser, will use server-detected IP')
      }
      
      // Step 2: Try to get user email from session - CRITICAL for personalized recommendations
      let userEmail = null
      try {
        const sessionResponse = await fetch('/api/auth/session', { credentials: 'include' })
        if (sessionResponse.ok) {
          const sessionData = await sessionResponse.json()
          userEmail = sessionData?.user?.email || null
          console.log('User email for recommendations:', userEmail ? 'Found' : 'Not found')
        }
      } catch (e) {
        console.warn('Session check failed:', e)
      }
      
      // Step 3: Build URL with IP and email for location-based product recommendations
      // The API will detect location from IP and show products from nearest store
      const url = new URL('/api/nearby-stores', window.location.origin)
      
      // Pass user email if available (for personalized recommendations)
      if (userEmail) {
        url.searchParams.set('userEmail', userEmail)
      }
      
      // Pass user IP (CRITICAL - this ensures correct location detection)
      if (userIp) {
        url.searchParams.set('ip', userIp)
        console.log('🌍 Passing user IP to API for location detection:', userIp)
      }
      
      console.log('Fetching location-based products from:', url.toString())
      
      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
        },
        credentials: 'include', // Include session cookie
        cache: 'no-store'
      })
      
      if (response.ok) {
        const data = await response.json()
        console.log('Products API response:', {
          success: data.success,
          productCount: data.products?.length || 0,
          personalized: data.personalized,
          message: data.message
        })
        
        // Priority: Use online store from products if available, otherwise use physical store
        // Online store will be set in the products section above
        // Only set physical store if no products (and thus no online store) were found
        if (!data.products || data.products.length === 0) {
          if (data.nearestStore?.store) {
            setNearestStore(data.nearestStore.store)
            console.log('✅ Physical store found (no products):', data.nearestStore.store.name)
          }
        }
        
        // Check if products exist, even if success is false
        if (data.products && Array.isArray(data.products) && data.products.length > 0) {
          // Ensure all products have valid image URLs
          const productsWithImages = data.products.map((p: any) => {
            return {
              ...p,
              imageUrl: p.imageUrl && typeof p.imageUrl === 'string' && p.imageUrl.trim() !== '' && p.imageUrl.startsWith('http') 
                ? p.imageUrl.trim() 
                : p.imageUrl || 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&h=400&fit=crop&q=80'
            }
          })
          
          console.log(`✅ Loaded ${productsWithImages.length} REAL location-based products`)
          console.log('Products are personalized:', data.personalized)
          
          // CRITICAL: Determine online store based on user's IP location ONLY
          // Location takes priority - ignore retailer from products
          const userLocation = data.nearestStore?.userLocation || data.userLocation
          
          if (userLocation && (userLocation.country || userLocation.countryCode)) {
            // ALWAYS use location-based store selection (ignore product retailer)
            // Pass 'amazon' as retailer so function uses location logic
            const onlineStoreInfo = getOnlineStoreInfo('amazon', userLocation)
            
            if (onlineStoreInfo) {
              setNearestStore(onlineStoreInfo)
              console.log('✅ Online store determined from IP location:', onlineStoreInfo.name)
              console.log('   User location:', userLocation.country || 'Unknown', userLocation.countryCode || '')
              console.log('   Store service area:', onlineStoreInfo.serviceArea)
              console.log('   Store URL:', onlineStoreInfo.websiteUrl)
              console.log('   ⚠️  Ignoring product retailer - using location-based store')
            }
            
            // Log product sources for debugging (but don't use them for store selection)
            const productRetailers = productsWithImages.map((p: any) => p.retailer).filter(Boolean)
            if (productRetailers.length > 0) {
              const uniqueRetailers = Array.from(new Set(productRetailers))
              console.log(`   Products from retailers: ${uniqueRetailers.join(', ')} (not used for store selection)`)
            }
          } else {
            // Fallback: Use retailer from products only if location not available
            console.warn('⚠️  No location data available, using product retailer as fallback')
            const productRetailers = productsWithImages.map((p: any) => p.retailer).filter(Boolean)
            if (productRetailers.length > 0) {
              const retailerCounts: Record<string, number> = {}
              productRetailers.forEach((r: string) => {
                retailerCounts[r] = (retailerCounts[r] || 0) + 1
              })
              const mostCommonRetailer = Object.keys(retailerCounts).reduce((a, b) => 
                retailerCounts[a] > retailerCounts[b] ? a : b
              )
              const onlineStoreInfo = getOnlineStoreInfo(mostCommonRetailer, null)
              if (onlineStoreInfo) {
                setNearestStore(onlineStoreInfo)
                console.log('✅ Online store set from products (no location):', onlineStoreInfo.name)
              }
            }
          }
          
          console.log('Store retailer:', data.nearestStore?.store?.retailer || 'Unknown')
          console.log('API success status:', data.success)
          
          setRecommendedProducts(productsWithImages)
          return // Success, exit early
        } else {
          console.warn('⚠️ API returned but no products')
          console.warn('   Success:', data.success)
          console.warn('   Products array:', data.products ? `exists (length: ${data.products.length})` : 'missing')
          console.warn('   Message:', data.message)
          console.warn('   Error:', data.error)
          // Still set products to empty array to show "no products" state
          setRecommendedProducts([])
        }
      } else {
        // Even if response is not ok, try to get products from error response
        const errorData = await response.json().catch(() => ({}))
        console.warn('⚠️ Nearby stores API error:', response.status, errorData.error || errorData.message)
        
        // Check if error response still has products (sometimes API returns products even with error status)
        if (errorData.products && Array.isArray(errorData.products) && errorData.products.length > 0) {
          console.log('⚠️ Found products in error response, using them anyway')
          const productsWithImages = errorData.products.map((p: any) => ({
            ...p,
            imageUrl: p.imageUrl && typeof p.imageUrl === 'string' && p.imageUrl.trim() !== '' && p.imageUrl.startsWith('http') 
              ? p.imageUrl.trim() 
              : p.imageUrl || 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&h=400&fit=crop&q=80'
          }))
          setRecommendedProducts(productsWithImages)
          if (errorData.nearestStore?.store) {
            setNearestStore(errorData.nearestStore.store)
          }
          return
        }
      }
      
      // FALLBACK: Try backend API directly (if nearby-stores fails)
      if (userEmail) {
        try {
          const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001'
          const backendUrlWithEmail = `${backendUrl}/api/products/recommended?userEmail=${encodeURIComponent(userEmail)}`
          
          console.log('🔄 Trying backend API directly:', backendUrlWithEmail)
          
          const backendResponse = await fetch(backendUrlWithEmail, {
            method: 'GET',
            headers: {
              'Content-Type': 'application/json',
            },
            cache: 'no-store'
          })
          
          if (backendResponse.ok) {
            const backendData = await backendResponse.json()
            // Check for products even if success is false
            if (backendData.products && Array.isArray(backendData.products) && backendData.products.length > 0) {
              const productsWithImages = backendData.products.map((p: any) => ({
                ...p,
                imageUrl: p.imageUrl && typeof p.imageUrl === 'string' && p.imageUrl.trim() !== '' && p.imageUrl.startsWith('http') 
                  ? p.imageUrl.trim() 
                  : p.imageUrl || 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&h=400&fit=crop&q=80'
              }))
              console.log(`✅ Loaded ${productsWithImages.length} products from backend API (fallback)`)
              setRecommendedProducts(productsWithImages)
              // Store nearest store information from backend
              if (backendData.nearestStore?.store) {
                setNearestStore(backendData.nearestStore.store)
              }
              return
            } else {
              console.warn('⚠️ Backend API returned no products')
              console.warn('   Success:', backendData.success)
              console.warn('   Products:', backendData.products ? `array exists (length: ${backendData.products.length})` : 'missing')
              console.warn('   Error:', backendData.error)
              console.warn('   Message:', backendData.message)
            }
          } else {
            const backendError = await backendResponse.json().catch(() => ({}))
            console.warn('⚠️ Backend API error:', backendResponse.status, backendError.error || backendError.message)
          }
        } catch (backendError) {
          console.warn('⚠️ Backend API direct call failed:', backendError)
        }
      } else {
        console.warn('⚠️ No user email available for backend API fallback')
      }
      
      // NO FALLBACK TO FAKE PRODUCTS
      // If all API calls fail, show empty state with message
      console.error('❌ All API calls failed - cannot show fake products. Only real products from backend are allowed.')
      setRecommendedProducts([])
    } catch (error) {
      console.error('Error loading recommended products:', error)
      // NO FALLBACK - Only show real products from API
      console.error('❌ Cannot load products - only real products from backend are allowed. No fake products will be shown.')
      setRecommendedProducts([])
    } finally {
      setProductsLoading(false)
    }
  }

  useEffect(() => {
    const analysisId = searchParams.get('id')
    
    if (analysisId) {
      fetch(`/api/analyses?id=${analysisId}`, {
        credentials: 'include',
      })
        .then(res => res.json())
        .then(data => {
          if (data.success && data.analyses?.length > 0) {
            const found = data.analyses.find((a: any) => a.id === analysisId)
            if (found) {
              setAnalysis(found)
              // Fetch recommended products based on this analysis
              loadRecommendedProducts(found)
            }
          }
          setLoading(false)
        })
        .catch(() => setLoading(false))
    } else {
      const stored = sessionStorage.getItem('lastAnalysis')
      if (stored) {
        const parsedAnalysis = JSON.parse(stored)
        setAnalysis(parsedAnalysis)
        // Fetch recommended products based on stored analysis
        loadRecommendedProducts(parsedAnalysis)
      }
      setLoading(false)
    }
  }, [searchParams])

  // Helper functions - defined before early returns
  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-pastel-green-500'
    if (score >= 60) return 'text-soft-beige-400'
    return 'text-gray-400'
  }

  const getScoreBgColor = (score: number) => {
    if (score >= 80) return 'bg-pastel-green-100'
    if (score >= 60) return 'bg-soft-beige-200'
    return 'bg-gray-100'
  }

  if (loading) {
    return (
      <main className="min-h-screen bg-[#050505] py-16">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center">
            <div className="animate-spin rounded-full h-16 w-16 border-2 border-white/10 border-t-mind-violet mx-auto"></div>
            <p 
              className="mt-6 text-white/60 font-light text-base tracking-wide"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              Loading your analysis...
            </p>
          </div>
        </div>
      </main>
    )
  }

  if (!analysis) {
    return (
      <main className="min-h-screen bg-[#050505] py-16">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center luxury-card p-12">
            <h1 
              className="text-3xl font-bold text-white mb-6 tracking-tight"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              No Analysis Found
            </h1>
            <Link 
              href="/upload" 
              className="text-mind-violet-light hover:text-mind-violet font-semibold text-base tracking-wider transition-colors"
              style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.05em' }}
            >
              Upload a new selfie to get started →
            </Link>
          </div>
        </div>
      </main>
    )
  }

  // Calculate skin health score from metrics if not provided, or use 0 as fallback
  const skinMetrics = analysis.metrics || {}
  const calculateHealthScore = () => {
    // Support both old beautyScore and new healthScore field names for backward compatibility
    const score = analysis.healthScore !== undefined && analysis.healthScore !== null 
      ? analysis.healthScore 
      : analysis.beautyScore !== undefined && analysis.beautyScore !== null
      ? analysis.beautyScore
      : null
    
    if (score !== null) {
      return Math.max(0, Math.min(100, score))
    }
    // Calculate from metrics if available
    const metricValues = Object.values(skinMetrics).filter((v: any) => typeof v === 'number' && !isNaN(v)) as number[]
    if (metricValues.length > 0) {
      return Math.max(0, Math.min(100, Math.round(metricValues.reduce((sum, val) => sum + val, 0) / metricValues.length)))
    }
    return 0
  }
  const healthScore = calculateHealthScore()

  const skinAnalysis = {
    skinType: analysis.skinType || 'Combination',
    concerns: analysis.concerns || [],
    strengths: analysis.strengths || [],
    recommendations: analysis.recommendations || [],
  }

  return (
    <main className="min-h-screen bg-[#050505] py-16 page-enter">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-16 animate-fade-in-up">
          <h1 
            className="text-5xl md:text-6xl lg:text-7xl font-bold text-white mb-6 tracking-tight animate-fade-in-up"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Your Beauty Analysis
          </h1>
          <p 
            className="text-lg text-white/60 font-light animate-fade-in-up"
            style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.02em' }}
          >
            Here's your personalized skin health report
          </p>
          
          {/* Show if text description was used */}
          {analysis.description && analysis.description.trim() && (
            <div className="mt-6 inline-block px-4 py-2 bg-mind-violet/20 border border-mind-violet/30 rounded-xl">
              <p 
                className="text-xs text-mind-violet-light font-semibold tracking-wider"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.05em' }}
              >
                ✨ Analysis includes your text description
              </p>
            </div>
          )}
          
          {analysis.source === 'mock' && (
            <div className="mt-8 inline-block px-4 py-2 bg-amber-400/20 border border-amber-400/30 rounded-xl">
              <p 
                className="text-xs text-amber-300 font-semibold tracking-wider uppercase"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
              >
                ⚠️ Using demo data. Configure API keys for real AI analysis.
              </p>
            </div>
          )}
          {(analysis.source === 'gemini' || analysis.source === 'replicate') && (
            <div className="mt-8 inline-block px-4 py-2 bg-green-400/20 border border-green-400/30 rounded-xl">
              <p 
                className="text-xs text-green-300 font-semibold tracking-wider uppercase"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
              >
                ✅ Powered by {analysis.source === 'gemini' ? 'Google Gemini AI' : 'Replicate AI'} - Real AI analysis
              </p>
            </div>
          )}
        </div>

        {/* User Text Description Display (if provided) */}
        {analysis.description && analysis.description.trim() && (
          <div className="luxury-card p-6 mb-8 animate-fade-in-up border-l-4 border-mind-violet/50">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 bg-mind-violet/20 rounded-full flex items-center justify-center flex-shrink-0 border border-mind-violet/30">
                <svg className="w-5 h-5 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                </svg>
              </div>
              <div className="flex-1">
                <h3 
                  className="text-lg font-semibold text-white mb-2"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Your Additional Information
                </h3>
                <p 
                  className="text-white/70 font-light leading-relaxed"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  "{analysis.description}"
                </p>
                <p 
                  className="text-xs text-white/50 mt-3 italic"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  This information was considered along with your image for a more personalized analysis
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Health Score Card */}
        <div className="luxury-card p-10 md:p-14 mb-10 animate-scale-in">
          <div className="text-center">
            <h2 
              className="text-2xl md:text-3xl font-bold text-white mb-12 tracking-tight animate-fade-in-up"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Overall Health Score
            </h2>
            <div className="relative inline-block mb-10 animate-scale-in">
              <div className="w-48 h-48 rounded-full bg-mind-violet/20 flex items-center justify-center border-2 border-mind-violet/30 hover-scale-smooth">
                <div className="text-center">
                  <div 
                    className={`text-6xl font-bold tracking-tight ${
                      healthScore >= 80 ? 'text-green-300' : healthScore >= 60 ? 'text-mind-violet-light' : 'text-red-300'
                    }`}
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    {healthScore}
                  </div>
                  <div 
                    className="text-white/40 text-xs mt-2 font-light tracking-wider uppercase"
                    style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                  >
                    out of 100
                  </div>
                </div>
              </div>
              <div className="absolute inset-0 flex items-center justify-center">
                <svg className="w-52 h-52 transform -rotate-90">
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    className="text-white/10"
                  />
                  <circle
                    cx="96"
                    cy="96"
                    r="88"
                    stroke="currentColor"
                    strokeWidth="8"
                    fill="none"
                    strokeDasharray={`${(healthScore / 100) * 552.92} 552.92`}
                    className={healthScore >= 80 ? 'text-green-400' : healthScore >= 60 ? 'text-mind-violet' : 'text-red-400'}
                  />
                </svg>
              </div>
            </div>
            <p 
              className="text-lg text-white/60 max-w-2xl mx-auto font-light"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              Great job! Your skin shows excellent overall health with room for minor improvements in hydration.
            </p>
          </div>
        </div>

        {/* Tabs */}
        <div className="luxury-card mb-10">
          <div className="border-b border-white/10">
            <div className="flex">
              <button
                onClick={() => setSelectedTab('overview')}
                className={`flex-1 px-6 py-4 text-center font-semibold transition-colors tracking-wider uppercase ${
                  selectedTab === 'overview'
                    ? 'text-white border-b-2 border-mind-violet bg-white/5'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
              >
                Overview
              </button>
              <button
                onClick={() => setSelectedTab('details')}
                className={`flex-1 px-6 py-4 text-center font-semibold transition-colors tracking-wider uppercase ${
                  selectedTab === 'details'
                    ? 'text-white border-b-2 border-mind-violet bg-white/5'
                    : 'text-white/60 hover:text-white hover:bg-white/5'
                }`}
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
              >
                Detailed Metrics
              </button>
            </div>
          </div>

          <div className="p-10">
            {selectedTab === 'overview' ? (
              <div className="space-y-8">
                <div>
                  <h3 
                    className="text-xl font-bold text-white mb-6 tracking-tight"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Skin Type
                  </h3>
                  <div 
                    className="inline-block px-6 py-3 bg-mind-violet/20 text-mind-violet-light rounded-xl font-semibold text-base border border-mind-violet/30"
                    style={{ fontFamily: 'Inter, sans-serif' }}
                  >
                    {skinAnalysis.skinType}
                  </div>
                </div>

                <div>
                  <h3 
                    className="text-xl font-bold text-white mb-6 tracking-tight"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Strengths
                  </h3>
                  <ul className="space-y-4">
                    {skinAnalysis.strengths.map((strength: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-4 luxury-card p-5">
                        <svg className="w-5 h-5 text-green-300 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                        </svg>
                        <span 
                          className="text-white/80 font-light"
                          style={{ fontFamily: 'Inter, sans-serif' }}
                        >
                          {strength}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 
                    className="text-xl font-bold text-white mb-6 tracking-tight"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Areas for Improvement
                  </h3>
                  <ul className="space-y-4">
                    {skinAnalysis.concerns.map((concern: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-4 luxury-card p-5 border-amber-400/30">
                        <svg className="w-5 h-5 text-amber-300 mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                        </svg>
                        <span 
                          className="text-white/80 font-light"
                          style={{ fontFamily: 'Inter, sans-serif' }}
                        >
                          {concern}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div>
                  <h3 
                    className="text-xl font-bold text-white mb-6 tracking-tight"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Quick Recommendations
                  </h3>
                  <ul className="space-y-4">
                    {skinAnalysis.recommendations.map((rec: string, idx: number) => (
                      <li key={idx} className="flex items-start gap-4 luxury-card p-5">
                        <span 
                          className="text-mind-violet-light mt-1 font-semibold text-lg"
                          style={{ fontFamily: 'Inter, sans-serif' }}
                        >
                          •
                        </span>
                        <span 
                          className="text-white/80 font-light"
                          style={{ fontFamily: 'Inter, sans-serif' }}
                        >
                          {rec}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>
            ) : (
              <div className="grid md:grid-cols-2 gap-8">
                {Object.entries(skinMetrics).map(([key, value]) => {
                  const numValue = value as number
                  return (
                    <div key={key} className="luxury-card p-8">
                      <div className="flex justify-between items-center mb-6">
                        <h4 className="text-base font-light text-white capitalize tracking-wide">
                          {key.replace(/([A-Z])/g, ' $1').trim()}
                        </h4>
                        <span className={`text-3xl font-light ${getScoreColor(numValue)} tracking-tight`}>
                          {numValue}
                        </span>
                      </div>
                      <div className="w-full bg-white/10 rounded-full h-1">
                        <div
                          className={`h-1 rounded-full transition-all ${getScoreBgColor(numValue)}`}
                          style={{ width: `${numValue}%` }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        </div>

        {/* Next Steps Section - Clear button hierarchy (moved before products) */}
        <div className="luxury-card mb-10 animate-fade-in-up border-t border-white/10 pt-8">
          <div className="p-10">
            <h3 
              className="text-2xl font-bold text-white mb-6 tracking-tight"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              What's Next?
            </h3>
            <div className="flex flex-col sm:flex-row gap-4">
              {/* Primary Action */}
              <Button
                href="/products"
                size="lg"
                className="flex-1 bg-mind-violet hover:bg-mind-violet-dark text-white px-8 py-4 text-base font-semibold tracking-wider rounded-xl uppercase transition-all"
                style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
              >
                View All Products
              </Button>
              {/* Secondary Actions */}
              <div className="flex gap-4 flex-1">
                <Button
                  href="/challenge"
                  size="md"
                  variant="outline"
                  className="flex-1 border-2 border-white/20 text-white hover:bg-white/10 px-6 py-4 text-base font-semibold tracking-wider rounded-xl uppercase transition-all"
                  style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                >
                  Start Challenge
                </Button>
                <Button
                  href="/upload"
                  size="md"
                  variant="ghost"
                  className="flex-1 text-white/60 hover:text-white hover:bg-white/5 px-6 py-4 text-base font-semibold tracking-wider rounded-xl uppercase transition-all"
                  style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                >
                  New Analysis
                </Button>
              </div>
            </div>
          </div>
        </div>

        {/* Products Section - Moved to bottom for better hierarchy */}
        <div className="luxury-card mb-10 animate-fade-in-up">
          <div className="p-10">
            <h3 
              className="text-2xl md:text-3xl font-bold text-white mb-6 tracking-tight"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              Recommended Products for You
            </h3>
            
            {/* Nearest Store Information */}
            {nearestStore && (
              <div className="luxury-card p-6 mb-6">
                <div className="flex items-start gap-4">
                  {nearestStore.imageUrl && (
                    <div className="relative w-24 h-24 rounded-lg overflow-hidden flex-shrink-0">
                      <img
                        src={nearestStore.imageUrl}
                        alt={nearestStore.name}
                        className="w-full h-full object-cover"
                        onError={(e) => {
                          (e.target as HTMLImageElement).src = 'https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&h=200&fit=crop&q=80'
                        }}
                      />
                    </div>
                  )}
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-2">
                      <span className="text-2xl">{nearestStore.emoji || '🏬'}</span>
                      <h4 
                        className="text-lg font-semibold text-white"
                        style={{ fontFamily: 'Cormorant Garamond, serif' }}
                      >
                        {nearestStore.name}
                      </h4>
                    </div>
                    {nearestStore.isOnline ? (
                      <>
                        <p className="text-white/60 text-sm mb-1" style={{ fontFamily: 'Inter, sans-serif' }}>
                          {nearestStore.description || 'Online Store'}
                        </p>
                        {nearestStore.serviceArea && (
                          <p className="text-white/60 text-sm mb-2" style={{ fontFamily: 'Inter, sans-serif' }}>
                            🌍 Service Area: {nearestStore.serviceArea}
                          </p>
                        )}
                        {nearestStore.websiteUrl && (
                          <a
                            href={nearestStore.websiteUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-block mt-3 px-4 py-2 bg-mind-violet/20 hover:bg-mind-violet/30 border border-mind-violet/30 rounded-lg text-sm text-mind-violet-light transition-colors"
                          >
                            🛒 Shop Online →
                          </a>
                        )}
                      </>
                    ) : (
                      <>
                        {nearestStore.address && (
                          <p className="text-white/60 text-sm mb-1" style={{ fontFamily: 'Inter, sans-serif' }}>
                            {nearestStore.address}
                          </p>
                        )}
                        {(nearestStore.city || nearestStore.country) && (
                          <p className="text-white/60 text-sm mb-2" style={{ fontFamily: 'Inter, sans-serif' }}>
                            {[nearestStore.city, nearestStore.country].filter(Boolean).join(', ')}
                          </p>
                        )}
                        {nearestStore.distanceKm && (
                          <span className="text-mind-violet-light text-sm font-semibold">
                            📍 {nearestStore.distanceKm.toFixed(2)} km away
                            {nearestStore.distanceMiles && ` (${nearestStore.distanceMiles.toFixed(2)} miles)`}
                          </span>
                        )}
                      </>
                    )}
                  </div>
                </div>
              </div>
            )}
            
            {productsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-2 border-white/10 border-t-mind-violet mx-auto mb-4"></div>
                <p 
                  className="text-white/60 text-sm font-light"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  Loading personalized products...
                </p>
                <p 
                  className="text-white/40 text-xs mt-2"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  Detecting your location and fetching products from nearest store
                </p>
              </div>
            ) : recommendedProducts.length > 0 ? (
              <>
                {nearestStore && (
                  <div className="mb-6 p-3 bg-mind-violet/10 border border-mind-violet/30 rounded-lg">
                    <p className="text-sm text-mind-violet-light" style={{ fontFamily: 'Inter, sans-serif' }}>
                      ✨ Showing real products from <span className="font-semibold">{nearestStore.retailer || nearestStore.name}</span> based on your location and skin analysis
                    </p>
                    {nearestStore.city && nearestStore.country && (
                      <p className="text-xs text-white/50 mt-1" style={{ fontFamily: 'Inter, sans-serif' }}>
                        📍 Nearest store: {nearestStore.city}, {nearestStore.country}
                      </p>
                    )}
                  </div>
                )}
                {/* Show only 3-5 products as preview, link to full page */}
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-6">
                  {recommendedProducts.slice(0, 6).map((product: any, index: number) => {
                    // Calculate price with currency conversion
                    const productCurrency = product.currency || 'USD'
                    const productPrice = product.price || 0
                    let displayPrice = productPrice
                    
                    // Convert PKR to USD for display (approximate rate: 280 PKR = 1 USD)
                    if (productCurrency === 'PKR' && productPrice > 0) {
                      displayPrice = productPrice / 280
                    }
                    
                    return (
                      <div key={product.id || index} className="relative">
                        <ProductCard
                          id={product.id || `product-${index}`}
                          name={product.name}
                          brand={product.brand || 'MirrorMind'}
                          price={displayPrice}
                          imageUrl={product.imageUrl || 'https://images.unsplash.com/photo-1608571423902-eed4a5ad8108?w=400&h=400&fit=crop&q=80'}
                          rating={4.5}
                          compatibilityScore={product.compatibilityScore || 85}
                          index={index}
                          affiliateUrl={product.affiliateUrl || product.productUrl}
                        />
                        {product.retailer && (
                          <div className="absolute top-2 right-2 bg-mind-violet/90 text-white text-xs px-2 py-1 rounded-full font-semibold z-10">
                            {product.retailer}
                          </div>
                        )}
                      </div>
                    )
                  })}
                </div>
                {recommendedProducts.length > 6 && (
                  <div className="text-center">
                    <Button
                      href="/products"
                      size="lg"
                      variant="outline"
                      className="w-full sm:w-auto"
                    >
                      View All {recommendedProducts.length} Products →
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <div className="text-center py-16">
                <div className="w-32 h-32 mx-auto mb-8 bg-mind-violet/10 rounded-full flex items-center justify-center animate-pulse">
                  <svg className="w-20 h-20 text-mind-violet-light" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                  </svg>
                </div>
                <h4 
                  className="text-2xl font-semibold text-white mb-4"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  Finding Your Perfect Products
                </h4>
                <p 
                  className="text-white/60 mb-8 max-w-md mx-auto font-light text-base leading-relaxed"
                  style={{ fontFamily: 'Inter, sans-serif' }}
                >
                  We're analyzing your skin profile to recommend the best products for you. This usually takes just a moment.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md mx-auto">
                  <Button
                    onClick={() => {
                      if (analysis) {
                        setProductsLoading(true)
                        loadRecommendedProducts(analysis)
                      }
                    }}
                    variant="outline"
                    size="md"
                    className="border-2 border-white/20 text-white hover:bg-white/10 px-6 py-3"
                  >
                    🔄 Try Again
                  </Button>
                  <Button
                    href="/products"
                    variant="primary"
                    size="md"
                    className="bg-mind-violet hover:bg-mind-violet-dark text-white px-6 py-3"
                  >
                    Browse All Products
                  </Button>
                </div>
              </div>
            )}
          </div>
        </div>

      </div>
    </main>
  )
}

export default function ResultsPage() {
  return (
    <Suspense fallback={
      <main className="min-h-screen bg-[#050505] py-12">
        <div className="container mx-auto px-4 max-w-6xl">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-4 border-white/10 border-t-mind-violet mx-auto"></div>
            <p className="mt-4 text-white/60 font-light">Loading your analysis...</p>
          </div>
        </div>
      </main>
    }>
      <ResultsContent />
    </Suspense>
  )
}
