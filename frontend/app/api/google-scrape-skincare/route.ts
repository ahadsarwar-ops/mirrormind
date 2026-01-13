/**
 * Frontend API Route: Google Search-Based Skincare Scraper
 * 
 * GET /api/google-scrape-skincare
 * 
 * Proxies request to backend API
 */

import { NextRequest, NextResponse } from 'next/server'

const BACKEND_URL = process.env.BACKEND_URL || 'http://localhost:3001'

export async function GET(request: NextRequest) {
  try {
    // Get user IP from request
    const forwarded = request.headers.get('x-forwarded-for')
    const userIp = forwarded ? forwarded.split(',')[0] : request.ip || undefined
    
    // Get location coordinates from query params (browser geolocation)
    const { searchParams } = new URL(request.url)
    const lat = searchParams.get('lat')
    const lng = searchParams.get('lng')
    
    // Build backend URL with location params if available
    const backendUrl = new URL(`${BACKEND_URL}/api/google-scrape-skincare`)
    if (lat && lng) {
      backendUrl.searchParams.set('lat', lat)
      backendUrl.searchParams.set('lng', lng)
    }
    
    // Forward request to backend
    const backendResponse = await fetch(backendUrl.toString(), {
      method: 'GET',
      headers: {
        'x-forwarded-for': userIp || '',
        'Content-Type': 'application/json',
      },
    })
    
    const data = await backendResponse.json()
    
    return NextResponse.json(data, {
      status: backendResponse.status,
    })
  } catch (error: any) {
    return NextResponse.json(
      {
        success: false,
        error: error.message || 'Failed to scrape products',
        products: [],
      },
      { status: 500 }
    )
  }
}

