'use client'

import { useState, useEffect } from 'react'

interface Product {
  name: string
  description: string
  price: string
  originalPrice: number
  currency: string
  imageUrl: string
  productUrl: string
  retailer: string
}

interface Location {
  country: string
  currency: string
}

export default function ShopPage() {
  const [products, setProducts] = useState<Product[]>([])
  const [location, setLocation] = useState<Location | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    fetchProducts()
  }, [])

  const getBrowserLocation = (): Promise<{ lat: number; lng: number } | null> => {
    return new Promise((resolve) => {
      if (!navigator.geolocation) {
        console.warn('⚠️ Browser geolocation not supported')
        resolve(null)
        return
      }

      navigator.geolocation.getCurrentPosition(
        (position) => {
          console.log('📍 Browser location detected:', {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
          resolve({
            lat: position.coords.latitude,
            lng: position.coords.longitude,
          })
        },
        (error) => {
          console.warn('⚠️ Browser location permission denied or error:', error.message)
          resolve(null)
        },
        {
          enableHighAccuracy: true,
          timeout: 10000,
          maximumAge: 0,
        }
      )
    })
  }

  const fetchProducts = async () => {
    try {
      setLoading(true)
      setError(null)
      setProducts([]) // Clear any previous products

      console.log('🛍️ Fetching products from Google scraper...')
      
      // Request browser location permission
      console.log('📍 Requesting browser location permission...')
      const browserLocation = await getBrowserLocation()
      
      // Build API URL with location query params if available
      const apiUrl = new URL('/api/google-scrape-skincare', window.location.origin)
      if (browserLocation) {
        apiUrl.searchParams.set('lat', browserLocation.lat.toString())
        apiUrl.searchParams.set('lng', browserLocation.lng.toString())
        console.log('✅ Using browser location for search')
      } else {
        console.log('ℹ️ Using IP-based location (browser location not available)')
      }
      
      // Use Google search-based scraper (NO hardcoded products - ONLY scraped)
      const response = await fetch(apiUrl.toString(), {
        cache: 'no-store', // Always fetch fresh data
      })
      
      if (!response.ok) {
        throw new Error(`API returned ${response.status}: ${response.statusText}`)
      }
      
      const data = await response.json()
      console.log('📦 API Response:', {
        success: data.success,
        productCount: data.products?.length || 0,
        location: data.location,
      })

      if (data.success) {
        // ONLY use scraped products - NO fallback to hardcoded
        if (data.products && data.products.length > 0) {
          console.log(`✅ Loaded ${data.products.length} scraped products`)
          setProducts(data.products)
          setLocation(data.location)
        } else {
          // No products found - show message (NO hardcoded fallback)
          console.warn('⚠️ No products scraped - showing empty state')
          setProducts([])
          setLocation(data.location)
          setError('No products found. The scraper is searching for nearby skincare retailers. Please try again in a moment.')
        }
      } else {
        setError(data.error || 'Failed to scrape products from nearby locations')
        setProducts([]) // Ensure no products shown on error
      }
    } catch (err: any) {
      console.error('❌ Error fetching products:', err)
      setError(err.message || 'Failed to load products. Please check your connection and try again.')
      setProducts([]) // Ensure no products shown on error
    } finally {
      setLoading(false)
    }
  }

  const exportData = (format: 'json' | 'csv') => {
    if (products.length === 0) return

    if (format === 'json') {
      const jsonData = {
        scrapedAt: new Date().toISOString(),
        location,
        products,
        total: products.length,
      }
      const json = JSON.stringify(jsonData, null, 2)
      const blob = new Blob([json], { type: 'application/json' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'skincare-products.json'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    } else if (format === 'csv') {
      const csvRows = [
        ['Name', 'Description', 'Price', 'Currency', 'Original Price', 'Image URL', 'Product URL', 'Retailer'],
        ...products.map(p => [
          p.name,
          p.description,
          p.price,
          p.currency,
          p.originalPrice,
          p.imageUrl,
          p.productUrl,
          p.retailer,
        ]),
      ]
      const csv = csvRows
        .map(row => row.map(cell => `"${String(cell).replace(/"/g, '""')}"`).join(','))
        .join('\n')
      const blob = new Blob([csv], { type: 'text/csv' })
      const url = URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = 'skincare-products.csv'
      document.body.appendChild(a)
      a.click()
      document.body.removeChild(a)
      URL.revokeObjectURL(url)
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="flex items-center justify-center min-h-[60vh]">
            <div className="text-center">
              <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mb-4"></div>
              <p className="text-lg text-gray-600">Requesting location permission...</p>
              <p className="text-sm text-gray-500 mt-2">
                Please allow location access to find nearby skincare products
              </p>
              <p className="text-xs text-gray-400 mt-4">
                Then searching Google for skincare websites... (30-90 seconds)
              </p>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="bg-red-50 border border-red-200 rounded-lg p-6 text-center">
            <h2 className="text-xl font-semibold text-red-800 mb-2">Error Loading Products</h2>
            <p className="text-red-600 mb-4">{error}</p>
            <button
              onClick={fetchProducts}
              className="px-6 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
            >
              Try Again
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <h1 className="text-2xl font-bold text-gray-900">Skincare Shop</h1>
            <p className="text-xs text-gray-500 mt-1">Powered by Google Search - Real products from discovered websites</p>
            <div className="flex items-center gap-4 flex-wrap">
              {location && (
                <div className="text-sm text-gray-600">
                  <span className="font-medium">📍 {location.country}</span>
                  <span className="mx-2">•</span>
                  <span className="font-medium">💵 {location.currency}</span>
                </div>
              )}
              {products.length > 0 && (
                <div className="flex gap-2">
                  <button
                    onClick={() => exportData('json')}
                    className="px-3 py-1.5 text-sm bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
                  >
                    Export JSON
                  </button>
                  <button
                    onClick={() => exportData('csv')}
                    className="px-3 py-1.5 text-sm bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                  >
                    Export CSV
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Info Banner */}
        {location && (
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-8">
            <p className="text-sm text-blue-800">
              <strong>📍 Your Location:</strong> {location.country} | 
              <strong> 💵 Currency:</strong> All prices displayed in {location.currency}
            </p>
          </div>
        )}

        {/* Products Grid */}
        {products.length === 0 ? (
          <div className="text-center py-12">
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-6 max-w-2xl mx-auto">
              <h3 className="text-lg font-semibold text-yellow-800 mb-2">
                🔍 Searching for Nearby Skincare Products
              </h3>
              <p className="text-yellow-700 mb-4">
                {error || 'The scraper is searching Google for skincare retailers near your location. This may take 30-90 seconds.'}
              </p>
              <p className="text-sm text-yellow-600 mb-4">
                <strong>Note:</strong> Only real products scraped from discovered websites are shown. No hardcoded products.
              </p>
              <button
                onClick={fetchProducts}
                className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
              >
                🔄 Try Again
              </button>
            </div>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <h2 className="text-xl font-semibold text-gray-900">
                Found {products.length} Skincare Products
              </h2>
              <p className="text-gray-600 text-sm mt-1">
                Prices converted to your local currency ({location?.currency})
              </p>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {products.map((product, index) => (
                <ProductCard key={index} product={product} />
              ))}
            </div>
          </>
        )}
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-12 py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-sm text-gray-600">
          <p>🛍️ Products discovered via Google search and scraped from real skincare websites</p>
          <p className="mt-2">💱 Prices are converted to your local currency for convenience</p>
          <p className="mt-1 text-xs text-gray-400">No hardcoded retailers - All products scraped dynamically</p>
        </div>
      </footer>
    </div>
  )
}

function ProductCard({ product }: { product: Product }) {
  const [imageError, setImageError] = useState(false)

  return (
    <div className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col">
      {/* Product Image */}
      <div className="relative w-full h-64 bg-gray-100 overflow-hidden">
        {!imageError && product.imageUrl ? (
          <img
            src={product.imageUrl}
            alt={product.name}
            className="w-full h-full object-cover"
            onError={() => setImageError(true)}
            loading="lazy"
          />
        ) : (
          <div className="w-full h-full flex items-center justify-center bg-gray-200">
            <svg
              className="w-16 h-16 text-gray-400"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"
              />
            </svg>
          </div>
        )}
      </div>

      {/* Product Info */}
      <div className="p-4 flex flex-col flex-grow">
        <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">
          {product.name}
        </h3>
        
        <p className="text-sm text-gray-600 mb-3 line-clamp-2 flex-grow">
          {product.description}
        </p>

        <div className="mt-auto">
          <div className="flex items-center justify-between mb-3">
            <span className="text-2xl font-bold text-purple-600">
              {product.price}
            </span>
            <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded">
              {product.retailer}
            </span>
          </div>

          <a
            href={product.productUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="block w-full text-center px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium"
          >
            View Product →
          </a>
        </div>
      </div>
    </div>
  )
}

