import { NextRequest, NextResponse } from 'next/server'

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url)
    const productId = searchParams.get('productId') || searchParams.get('id')
    const country = searchParams.get('country') || searchParams.get('locale') || searchParams.get('region') || 'us'

    if (!productId) {
      return NextResponse.json(
        { error: 'productId parameter is required. You can also use "id" parameter.' },
        { status: 400 }
      )
    }

    if (!process.env.RAPIDAPI_KEY) {
      return NextResponse.json(
        { error: 'RapidAPI key not configured. Add RAPIDAPI_KEY to your .env.local file.' },
        { status: 500 }
      )
    }

    // Build URL with both parameters (RapidAPI shows "Params(2)")
    const params = new URLSearchParams()
    params.append('productId', productId)
    // Add second parameter - common options: country, locale, region
    // Update this once you confirm the exact parameter name from RapidAPI docs
    if (country && country !== 'us') {
      params.append('country', country)
    }
    
    const detailUrl = `https://sephora.p.rapidapi.com/us/products/v2/detail?${params.toString()}`
    
    const response = await fetch(detailUrl, {
      method: 'GET',
      headers: {
        'x-rapidapi-host': 'sephora.p.rapidapi.com',
        'x-rapidapi-key': process.env.RAPIDAPI_KEY,
      },
    })

    // Handle 204 No Content response
    if (response.status === 204) {
      return NextResponse.json({
        success: true,
        message: 'API endpoint is accessible but returned no content. The productId may not exist or the endpoint may require different parameters.',
        status: 204,
        product: null,
      })
    }

    if (!response.ok) {
      const errorText = await response.text()
      return NextResponse.json(
        { 
          error: `Sephora API error: ${response.status}`,
          details: errorText,
        },
        { status: response.status }
      )
    }

    // Try to parse JSON, but handle empty responses
    let data: any = {}
    const responseText = await response.text()
    
    if (responseText && responseText.trim()) {
      try {
        data = JSON.parse(responseText)
      } catch {
        // If not JSON, return as text
        return NextResponse.json({
          success: true,
          message: 'Received non-JSON response',
          rawResponse: responseText.substring(0, 500),
        })
      }
    }
    
    // Parse product detail response (handle different response structures)
    const product = data.product || data.data || data
    
    const productDetail = {
      id: product.productId || product.id || productId,
      name: product.productName || product.name || 'Unknown Product',
      brand: product.brandName || product.brand || 'Unknown Brand',
      price: parseFloat(product.currentSku?.listPrice || product.price || product.listPrice || '0'),
      imageUrl: product.imageUrl || product.heroImage || product.primaryImage || null,
      retailer: 'Sephora',
      rating: parseFloat(product.rating || product.averageRating || '0'),
      description: product.longDescription || product.shortDescription || product.description || '',
      affiliateUrl: product.productUrl || `https://www.sephora.com/product/${product.productId || product.id}`,
      category: product.category || 'skincare',
      ingredients: product.ingredients || [],
      reviews: product.reviews || [],
      sku: product.currentSku?.skuId || product.sku,
      raw: data,
    }

    return NextResponse.json({
      success: true,
      product: productDetail,
    })
  } catch (error: any) {
    console.error('Sephora product detail error:', error)
    return NextResponse.json(
      { 
        error: 'Failed to fetch product details',
        details: error.message,
      },
      { status: 500 }
    )
  }
}
