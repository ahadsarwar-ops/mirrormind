'use client'

import { useState } from 'react'
import { motion } from 'framer-motion'

interface Product {
  id: string
  name: string
  brand: string
  price: number
  imageUrl: string
  retailer: string
  affiliateUrl: string
  reason: string
  category: string
}

interface TestResult {
  success: boolean
  products: Product[]
  nearestStore?: any
  storeRetailer?: string
  personalized: boolean
  message: string
  source?: string
  error?: string
  errorReasons?: string[]
  errorHint?: string
  errorDebug?: any
}

export default function TestProductsPage() {
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState<TestResult | null>(null)
  const [skinType, setSkinType] = useState('normal')
  const [userEmail, setUserEmail] = useState('')
  const [testIp, setTestIp] = useState('')

  const testProducts = async () => {
    setLoading(true)
    setResult(null)

    try {
      // Get user's IP address
      let vpnIp: string | null = null
      try {
        const ipResponse = await fetch('https://api.ipify.org?format=json', {
          cache: 'no-store'
        })
        if (ipResponse.ok) {
          const ipData = await ipResponse.json()
          vpnIp = ipData.ip
          setTestIp(vpnIp || '')
          console.log('🌐 Detected IP:', vpnIp)
        }
      } catch (ipError) {
        console.warn('⚠️ Could not fetch IP')
      }

      // Build API URL - Call test-scraper endpoint (WEB SCRAPING ONLY)
      // Use environment variable or default to localhost:3001
      const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001'
      const url = new URL(`${backendUrl}/api/test-scraper`)
      
      // Pass parameters for web scraping
      url.searchParams.set('skinType', skinType)
      if (vpnIp) {
        // Try to get country from IP (optional)
        url.searchParams.set('ip', vpnIp)
      }

      console.log('🔍 Testing WEB SCRAPING ONLY (no fallbacks)...')
      console.log('   Backend URL:', url.toString())
      console.log('   IP:', vpnIp || 'Not detected')
      console.log('   Skin Type:', skinType)
      console.log('   ⚠️  This will ONLY use web scraping - no Sephora API, no Gemini AI, no database fallback')

      const response = await fetch(url.toString(), {
        method: 'GET',
        headers: {
          'Content-Type': 'application/json',
          'x-forwarded-for': vpnIp || '',
          'x-real-ip': vpnIp || '',
        },
        cache: 'no-store'
      })

      const data = await response.json()
      
      // Check if request was successful
      if (!response.ok || !data.success) {
        // Show detailed error information
        const errorMessage = data.message || data.error || 'Failed to fetch products'
        const errorReasons = data.reasons || []
        const errorHint = data.hint || ''
        const errorDebug = data.debug || {}
        
        setResult({
          success: false,
          products: [],
          personalized: false,
          message: errorMessage,
          error: errorMessage,
          source: data.source || 'Web Scraping',
          errorReasons: errorReasons,
          errorHint: errorHint,
          errorDebug: errorDebug
        })
        return
      }
      
      // Determine source based on product IDs
      let source = data.source || 'Unknown'
      if (data.products && data.products.length > 0) {
        const firstProduct = data.products[0]
        if (firstProduct.id?.startsWith('scraped-')) {
          source = 'Web Scraping (Real Products from Websites)'
        } else if (firstProduct.id?.startsWith('sephora-') || firstProduct.retailer === 'Sephora') {
          source = 'Sephora API (Real Products)'
        } else if (firstProduct.id?.startsWith('gemini-')) {
          source = 'Gemini AI (Generated Recommendations)'
        } else {
          source = 'Database Fallback'
        }
      }

      setResult({
        ...data,
        source
      })

      console.log('✅ Products fetched:', data.products?.length || 0)
      console.log('   Source:', source)
    } catch (error: any) {
      console.error('❌ Error:', error)
      setResult({
        success: false,
        products: [],
        personalized: false,
        message: 'Failed to fetch products',
        error: error.message || 'Unknown error'
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#050505] py-16 px-4 sm:px-6 lg:px-8">
      {/* Background Gradient */}
      <div className="fixed inset-0 -z-10">
        <div className="absolute inset-0 bg-gradient-to-br from-mind-violet/10 via-transparent to-transparent" />
      </div>

      <div className="container mx-auto max-w-6xl relative z-10">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6 }}
          className="text-center mb-12"
        >
          <h1 
            className="text-4xl md:text-5xl font-bold text-white mb-4 tracking-tight"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Real Products Test Page
          </h1>
          <p 
            className="text-lg text-white/60"
            style={{ fontFamily: 'Inter, sans-serif' }}
          >
            Test fetching real products from retailer websites
          </p>
        </motion.div>

        {/* Test Controls */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="luxury-card p-6 mb-8 border-mind-violet/30"
        >
          <div className="space-y-4">
            <div>
              <label className="block text-white/80 mb-2 text-sm" style={{ fontFamily: 'Inter, sans-serif' }}>
                Skin Type (for personalized recommendations)
              </label>
              <select
                value={skinType}
                onChange={(e) => setSkinType(e.target.value)}
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white focus:outline-none focus:border-mind-violet"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                <option value="normal">Normal</option>
                <option value="oily">Oily</option>
                <option value="dry">Dry</option>
                <option value="combination">Combination</option>
                <option value="sensitive">Sensitive</option>
              </select>
            </div>

            <div>
              <label className="block text-white/80 mb-2 text-sm" style={{ fontFamily: 'Inter, sans-serif' }}>
                User Email (optional - for personalized recommendations)
              </label>
              <input
                type="email"
                value={userEmail}
                onChange={(e) => setUserEmail(e.target.value)}
                placeholder="user@example.com"
                className="w-full px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-white placeholder-white/40 focus:outline-none focus:border-mind-violet"
                style={{ fontFamily: 'Inter, sans-serif' }}
              />
            </div>

            {testIp && (
              <div className="text-sm text-white/60" style={{ fontFamily: 'Inter, sans-serif' }}>
                🌐 Detected IP: <span className="text-mind-violet-light">{testIp}</span>
              </div>
            )}

            <button
              onClick={testProducts}
              disabled={loading}
              className="w-full px-6 py-3 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-lg font-semibold transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              {loading ? 'Testing...' : 'Test Real Products'}
            </button>
          </div>
        </motion.div>

        {/* Results */}
        {result && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="space-y-6"
          >
            {/* Source Info */}
            {result.source && (
              <div className="luxury-card p-6 border-mind-violet/30">
                <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Product Source
                </h2>
                <div className="flex items-center gap-3">
                  <div className={`px-4 py-2 rounded-lg ${
                    result.source.includes('Web Scraping') || result.source.includes('Sephora API')
                      ? 'bg-green-500/20 text-green-400'
                      : result.source.includes('Gemini AI')
                      ? 'bg-blue-500/20 text-blue-400'
                      : 'bg-yellow-500/20 text-yellow-400'
                  }`}>
                    {result.source.includes('Web Scraping') || result.source.includes('Sephora API') ? '✅' : 
                     result.source.includes('Gemini AI') ? '🤖' : '📦'} {result.source}
                  </div>
                </div>
              </div>
            )}

            {/* Error Message */}
            {result.error && (
              <div className="luxury-card p-6 border-red-500/30 bg-red-500/10">
                <h2 className="text-xl font-bold text-red-400 mb-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Error
                </h2>
                <p className="text-red-300 mb-4" style={{ fontFamily: 'Inter, sans-serif' }}>
                  {result.error}
                </p>
                
                {result.errorReasons && result.errorReasons.length > 0 && (
                  <div className="mb-4">
                    <h3 className="text-lg font-semibold text-red-300 mb-2" style={{ fontFamily: 'Inter, sans-serif' }}>
                      Possible Reasons:
                    </h3>
                    <ul className="list-disc list-inside space-y-1 text-red-200" style={{ fontFamily: 'Inter, sans-serif' }}>
                      {result.errorReasons.map((reason, idx) => (
                        <li key={idx}>{reason}</li>
                      ))}
                    </ul>
                  </div>
                )}
                
                {result.errorHint && (
                  <div className="mb-4 p-3 bg-yellow-500/20 border border-yellow-500/30 rounded">
                    <p className="text-yellow-200 text-sm" style={{ fontFamily: 'Inter, sans-serif' }}>
                      💡 <strong>Hint:</strong> {result.errorHint}
                    </p>
                  </div>
                )}
                
                {result.errorDebug && Object.keys(result.errorDebug).length > 0 && (
                  <details className="mt-4">
                    <summary className="text-red-200 cursor-pointer text-sm" style={{ fontFamily: 'Inter, sans-serif' }}>
                      Debug Information
                    </summary>
                    <pre className="mt-2 p-3 bg-black/30 rounded text-xs text-red-200 overflow-auto" style={{ fontFamily: 'monospace' }}>
                      {JSON.stringify(result.errorDebug, null, 2)}
                    </pre>
                  </details>
                )}
              </div>
            )}

            {/* Store Info */}
            {result.nearestStore && (
              <div className="luxury-card p-6 border-mind-violet/30">
                <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Nearest Store
                </h2>
                <div className="space-y-2 text-white/80" style={{ fontFamily: 'Inter, sans-serif' }}>
                  <p><strong>Name:</strong> {result.nearestStore.store?.name || 'N/A'}</p>
                  <p><strong>Address:</strong> {result.nearestStore.store?.address || 'N/A'}</p>
                  <p><strong>City:</strong> {result.nearestStore.store?.city || 'N/A'}</p>
                  <p><strong>Country:</strong> {result.nearestStore.store?.country || 'N/A'}</p>
                  {result.storeRetailer && (
                    <p><strong>Retailer:</strong> {result.storeRetailer}</p>
                  )}
                </div>
              </div>
            )}

            {/* Products */}
            {result.products && result.products.length > 0 ? (
              <div>
                <h2 className="text-2xl font-bold text-white mb-6" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                  Products ({result.products.length})
                </h2>
                <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
                  {result.products.map((product, index) => (
                    <motion.div
                      key={product.id || index}
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, delay: index * 0.1 }}
                      className="luxury-card p-6 border-mind-violet/30 hover:border-mind-violet/50 transition-colors"
                    >
                      {/* Product Image */}
                      <div className="mb-4 aspect-square rounded-lg overflow-hidden bg-white/5">
                        <img
                          src={product.imageUrl || 'https://via.placeholder.com/400x400'}
                          alt={product.name}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x400'
                          }}
                        />
                      </div>

                      {/* Product Info */}
                      <div className="space-y-2">
                        <div className="flex items-start justify-between gap-2">
                          <h3 className="text-lg font-semibold text-white flex-1" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                            {product.name}
                          </h3>
                        </div>

                        <p className="text-white/60 text-sm" style={{ fontFamily: 'Inter, sans-serif' }}>
                          {product.brand}
                        </p>

                        <div className="flex items-center justify-between">
                          <span className="text-xl font-bold text-mind-violet-light" style={{ fontFamily: 'Inter, sans-serif' }}>
                            ${product.price?.toFixed(2) || '0.00'}
                          </span>
                          <span className="px-2 py-1 bg-mind-violet/20 text-mind-violet-light rounded text-xs" style={{ fontFamily: 'Inter, sans-serif' }}>
                            {product.retailer}
                          </span>
                        </div>

                        {product.category && (
                          <p className="text-white/40 text-xs" style={{ fontFamily: 'Inter, sans-serif' }}>
                            Category: {product.category}
                          </p>
                        )}

                        {product.reason && (
                          <p className="text-white/60 text-sm mt-2" style={{ fontFamily: 'Inter, sans-serif' }}>
                            {product.reason}
                          </p>
                        )}

                        {product.affiliateUrl && (
                          <a
                            href={product.affiliateUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="block mt-4 px-4 py-2 bg-mind-violet hover:bg-mind-violet-dark text-white text-center rounded-lg transition-colors text-sm"
                            style={{ fontFamily: 'Inter, sans-serif' }}
                          >
                            View Product →
                          </a>
                        )}

                        <div className="mt-2 text-xs text-white/40" style={{ fontFamily: 'Inter, sans-serif' }}>
                          ID: {product.id}
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </div>
            ) : (
              result.success && (
                <div className="luxury-card p-6 border-yellow-500/30 bg-yellow-500/10">
                  <p className="text-yellow-300" style={{ fontFamily: 'Inter, sans-serif' }}>
                    No products found. This might mean:
                    <ul className="list-disc list-inside mt-2 space-y-1">
                      <li>Web scraping is not available (Puppeteer not installed)</li>
                      <li>Sephora API key is not configured</li>
                      <li>Gemini AI is not configured</li>
                      <li>All fallback methods failed</li>
                    </ul>
                  </p>
                </div>
              )
            )}

            {/* Message */}
            {result.message && (
              <div className="luxury-card p-4 border-mind-violet/30">
                <p className="text-white/80" style={{ fontFamily: 'Inter, sans-serif' }}>
                  {result.message}
                </p>
              </div>
            )}
          </motion.div>
        )}

        {/* Instructions */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
          className="luxury-card p-6 mt-8 border-mind-violet/30"
        >
          <h2 className="text-xl font-bold text-white mb-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            How to Test
          </h2>
          <ol className="list-decimal list-inside space-y-2 text-white/80" style={{ fontFamily: 'Inter, sans-serif' }}>
            <li>Click "Test Real Products" to fetch products based on your IP location</li>
            <li>Check the "Product Source" to see which method was used:
              <ul className="list-disc list-inside ml-6 mt-1 space-y-1">
                <li><strong>Web Scraping</strong> - Real products scraped from retailer websites (BEST)</li>
                <li><strong>Sephora API</strong> - Real products from Sephora API</li>
                <li><strong>Gemini AI</strong> - AI-generated recommendations</li>
                <li><strong>Database Fallback</strong> - Hardcoded products (LAST RESORT)</li>
              </ul>
            </li>
            <li>Verify products have real names, prices, and working URLs</li>
            <li>Check that products match your location (nearest store)</li>
          </ol>
        </motion.div>
      </div>
    </main>
  )
}

