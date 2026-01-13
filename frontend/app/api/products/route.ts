import { NextRequest, NextResponse } from 'next/server'
import { getServerSession } from 'next-auth'
import { authOptions } from '@/lib/auth'

/**
 * GET /api/products
 * 
 * Get recommended skincare products
 * This endpoint redirects to /api/nearby-stores which includes product recommendations
 * or can be used to get products directly from the backend
 */
export async function GET(request: NextRequest) {
  try {
    // Get user email from session or query params
    let userEmail: string | null = null
    try {
      const session = await getServerSession(authOptions)
      userEmail = session?.user?.email || null
    } catch (sessionError) {
      // Session check failed, try query param
      userEmail = request.nextUrl.searchParams.get('userEmail')
    }
    
    // If no user email from session, try query param
    if (!userEmail) {
      userEmail = request.nextUrl.searchParams.get('userEmail')
    }

    const backendUrl = process.env.NEXT_PUBLIC_BACKEND_URL || 'http://localhost:3001'
    
    try {
      // Try to get products from backend API
      const backendUrlWithEmail = userEmail 
        ? `${backendUrl}/api/products/recommended?userEmail=${encodeURIComponent(userEmail)}`
        : `${backendUrl}/api/products/recommended`
      
      // Add timeout to prevent hanging
      const controller = new AbortController()
      const timeoutId = setTimeout(() => {
        controller.abort()
      }, 3000)
      
      try {
        const backendResponse = await fetch(backendUrlWithEmail, {
          headers: {
            'x-forwarded-for': request.headers.get('x-forwarded-for') || '',
            'x-real-ip': request.headers.get('x-real-ip') || '',
          },
          cache: 'no-store',
          signal: controller.signal
        })
        
        clearTimeout(timeoutId)
        
        if (backendResponse.ok) {
          const backendData = await backendResponse.json()
          if (backendData.success && backendData.products && backendData.products.length > 0) {
            return NextResponse.json({
              success: true,
              products: backendData.products,
              personalized: backendData.personalized || false,
              message: backendData.personalized 
                ? 'Personalized product recommendations based on your skin analysis'
                : 'Product recommendations'
            })
          }
        }
      } catch (fetchError: any) {
        clearTimeout(timeoutId)
        if (fetchError.name !== 'AbortError') {
          console.warn('Backend products API unavailable, using nearby-stores fallback')
        }
      } finally {
        clearTimeout(timeoutId)
      }
    } catch (backendError) {
      // Fall through to nearby-stores API
    }

    // Fallback: Use nearby-stores API which includes products
    const baseUrl = request.nextUrl.origin || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
    const nearbyStoresUrl = new URL(`${baseUrl}/api/nearby-stores`)
    if (userEmail) {
      nearbyStoresUrl.searchParams.set('userEmail', userEmail)
    }
    
    try {
      const nearbyResponse = await fetch(nearbyStoresUrl.toString(), {
        headers: {
          'x-forwarded-for': request.headers.get('x-forwarded-for') || '',
          'x-real-ip': request.headers.get('x-real-ip') || '',
        },
        cache: 'no-store'
      })
      
      if (nearbyResponse.ok) {
        const nearbyData = await nearbyResponse.json()
        if (nearbyData.success && nearbyData.products) {
          return NextResponse.json({
            success: true,
            products: nearbyData.products,
            personalized: nearbyData.personalized || false,
            message: nearbyData.message || (nearbyData.personalized 
              ? 'Personalized product recommendations based on your skin analysis'
              : 'Product recommendations')
          })
        } else {
          // If nearby-stores API returned success:false, return that error
          return NextResponse.json({
            success: false,
            error: nearbyData.error || 'Failed to load products',
            message: nearbyData.message || 'Unable to fetch product recommendations'
          }, { status: nearbyResponse.status || 500 })
        }
      } else {
        // If nearby-stores API returned an error, try to get the error message
        try {
          const errorData = await nearbyResponse.json()
          return NextResponse.json({
            success: false,
            error: errorData.error || 'Failed to load products',
            message: errorData.message || 'Unable to fetch product recommendations'
          }, { status: nearbyResponse.status || 500 })
        } catch {
          // If response is not JSON, return generic error
          return NextResponse.json({
            success: false,
            error: 'Failed to load products',
            message: `Unable to fetch product recommendations: ${nearbyResponse.statusText}`
          }, { status: nearbyResponse.status || 500 })
        }
      }
    } catch (nearbyError: any) {
      // If fetch itself failed, return error
      return NextResponse.json({
        success: false,
        error: 'Service unavailable',
        message: 'Unable to connect to the product recommendation service. Please try again later.'
      }, { status: 503 })
    }

    // If all else fails, return error
    return NextResponse.json({
      success: false,
      error: 'Failed to load products',
      message: 'Unable to fetch product recommendations at this time'
    }, { status: 500 })
    
  } catch (error: any) {
    console.error('Products API error:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to get products',
      message: error.message || 'Unknown error occurred'
    }, { status: 500 })
  }
}

