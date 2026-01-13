import { NextRequest, NextResponse } from 'next/server'

/**
 * POST /api/store-products
 * 
 * Fetch real products available at a specific store with real prices and images
 * Uses multiple sources: Google Shopping API, Sephora API, Amazon Product API
 */
export async function POST(request: NextRequest) {
  try {
    const { storeName, storeRetailer, latitude, longitude, searchQuery } = await request.json()

    if (!storeName && !storeRetailer) {
      return NextResponse.json(
        { error: 'Store name or retailer is required' },
        { status: 400 }
      )
    }

    const products: any[] = []

    // 1. Try Sephora API if store is Sephora (highest priority for real products)
    if (storeRetailer?.toLowerCase().includes('sephora') || storeName?.toLowerCase().includes('sephora')) {
      try {
        const sephoraProducts = await fetchSephoraProducts(searchQuery || 'skincare')
        products.push(...sephoraProducts)
        console.log(`✅ Fetched ${sephoraProducts.length} products from Sephora API`)
      } catch (error: any) {
        console.warn('Sephora API error:', error.message)
      }
    }

    // 2. Try backend product recommendations API (uses real scraping and APIs)
    if (products.length < 5) {
      try {
        const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001'
        const backendResponse = await fetch(`${backendUrl}/api/products/recommended`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
          },
          cache: 'no-store'
        })
        
        if (backendResponse.ok) {
          const backendData = await backendResponse.json()
          if (backendData.success && backendData.products && Array.isArray(backendData.products)) {
            // Filter products that match the store retailer or are general
            const storeProducts = backendData.products
              .filter((p: any) => {
                const productRetailer = (p.retailer || '').toLowerCase()
                const storeRetailerLower = (storeRetailer || storeName || '').toLowerCase()
                return !storeRetailerLower || 
                       productRetailer.includes(storeRetailerLower) ||
                       storeRetailerLower.includes(productRetailer) ||
                       !productRetailer // Include products without specific retailer
              })
              .slice(0, 10)
            
            products.push(...storeProducts)
            console.log(`✅ Fetched ${storeProducts.length} products from backend API`)
          }
        }
      } catch (error: any) {
        console.warn('Backend products API error:', error.message)
      }
    }

    // 3. Try Google Shopping API for real products with prices (if Custom Search Engine is configured)
    if (products.length < 5) {
      try {
        const googleShoppingProducts = await fetchGoogleShoppingProducts(
          searchQuery || 'skincare products',
          storeRetailer || storeName
        )
        products.push(...googleShoppingProducts)
      } catch (error: any) {
        console.warn('Google Shopping API error:', error.message)
      }
    }

    // Remove duplicates and limit results
    const uniqueProducts = Array.from(
      new Map(products.map(p => [p.id || p.name, p])).values()
    ).slice(0, 10)

    return NextResponse.json({
      success: true,
      products: uniqueProducts,
      count: uniqueProducts.length,
      store: storeName || storeRetailer
    })
  } catch (error: any) {
    console.error('Store products API error:', error)
    return NextResponse.json(
      { error: 'Failed to fetch store products', details: error.message },
      { status: 500 }
    )
  }
}

/**
 * Fetch products from Google Shopping API
 */
async function fetchGoogleShoppingProducts(query: string, retailer?: string): Promise<any[]> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY || process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
  
  if (!apiKey) {
    return []
  }

  try {
    // Use Google Custom Search API for Shopping (requires Custom Search Engine ID)
    // For now, we'll use a different approach - Google Shopping doesn't have a direct public API
    // We'll use the Google Merchant Center or scrape approach
    
    // Alternative: Use Google Search API with shopping filter
    const searchUrl = new URL('https://www.googleapis.com/customsearch/v1')
    searchUrl.searchParams.set('key', apiKey)
    searchUrl.searchParams.set('cx', process.env.GOOGLE_CUSTOM_SEARCH_ENGINE_ID || '') // Custom Search Engine ID
    searchUrl.searchParams.set('q', `${query} ${retailer ? `site:${retailer}.com` : ''}`)
    searchUrl.searchParams.set('searchType', 'image')
    
    // Note: This requires a Custom Search Engine ID
    // For production, you'd need to set up Google Custom Search
    return []
  } catch (error) {
    return []
  }
}

/**
 * Fetch products from Sephora API
 */
async function fetchSephoraProducts(query: string): Promise<any[]> {
  if (!process.env.RAPIDAPI_KEY) {
    return []
  }

  try {
    const searchUrl = `https://sephora.p.rapidapi.com/us/products/v2/search?q=${encodeURIComponent(query)}&pageSize=10`
    
    const response = await fetch(searchUrl, {
      headers: {
        'x-rapidapi-host': 'sephora.p.rapidapi.com',
        'x-rapidapi-key': process.env.RAPIDAPI_KEY,
      },
    })

    if (!response.ok) {
      return []
    }

    const data = await response.json()
    const products = data.products || data.data || data.items || []

    return products.slice(0, 10).map((p: any) => ({
      id: p.productId || p.id,
      name: p.productName || p.name,
      brand: p.brandName || p.brand?.name || 'Unknown',
      price: parseFloat(p.currentSku?.listPrice || p.price || p.listPrice || '0'),
      imageUrl: p.heroImage || p.primaryImage || p.imageUrl || '',
      retailer: 'Sephora',
      affiliateUrl: p.productUrl || `https://www.sephora.com/product/${p.productId || p.id}`,
      category: p.category || 'Skincare',
      rating: parseFloat(p.rating || p.averageRating || '0'),
      inStock: p.inStock !== false
    }))
  } catch (error) {
    return []
  }
}

/**
 * Fetch products from Amazon (using Product Advertising API or scraping)
 */
async function fetchAmazonProducts(query: string, retailer?: string): Promise<any[]> {
  // Amazon Product Advertising API requires AWS credentials
  // For now, return empty array - can be implemented with AWS SDK
  // Alternative: Use Amazon affiliate API or scraping
  
  return []
}

