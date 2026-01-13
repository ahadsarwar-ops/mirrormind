import { NextRequest, NextResponse } from 'next/server'

/**
 * GET /api/location
 * 
 * Detects user's location from anywhere in the world using free geolocation APIs
 * This endpoint extracts the IP from request headers and uses ipapi.co or ipinfo.io
 * to get the user's approximate location (city, country, coordinates)
 * 
 * Supports IP detection from ANY country worldwide:
 * - Uses ipapi.co (supports all countries globally)
 * - Falls back to ipinfo.io (supports all countries globally)
 * - Works with IPs from any country, region, or location
 */
export async function GET(request: NextRequest) {
  try {
    // Step 1: Extract IP address from request headers or query params
    // Check multiple headers for IP detection (works with various proxies/CDNs)
    const forwardedFor = request.headers.get('x-forwarded-for')
    const realIp = request.headers.get('x-real-ip')
    const cfConnectingIp = request.headers.get('cf-connecting-ip') // Cloudflare
    const xClientIp = request.headers.get('x-client-ip')
    const testIp = request.nextUrl.searchParams.get('ip') // Allow testing with specific IP
    
    let clientIp: string | null = null
    
    // Determine the actual client IP (prioritize test IP from query parameter, then various headers)
    // If test IP is provided via query parameter, use it directly (from nearby-stores API)
    // This ensures we use the VPN IP that nearby-stores API already fetched
    if (testIp) {
      // Test IP provided - use it directly (this is the VPN IP from nearby-stores API)
      clientIp = testIp.trim()
      console.log('✅ Using IP from query parameter (passed from nearby-stores):', clientIp)
    } else if (forwardedFor) {
      // x-forwarded-for can contain multiple IPs, take the first one (client IP)
      clientIp = forwardedFor.split(',')[0].trim()
    } else if (cfConnectingIp) {
      // Cloudflare header
      clientIp = cfConnectingIp.trim()
    } else if (realIp) {
      clientIp = realIp.trim()
    } else if (xClientIp) {
      clientIp = xClientIp.trim()
    }
    
    // Normalize IPv6 localhost to IPv4 for consistency
    if (clientIp === '::1') {
      clientIp = '127.0.0.1'
    }
    
    // CRITICAL: Check if IP was provided via query parameter (from frontend or nearby-stores API)
    // This is the CORRECT IP - the user's real IP from their browser
    // DO NOT fetch from ipify.org on server side - that gets the SERVER's IP, not the user's IP
    const hasValidPublicIp = clientIp && clientIp !== '127.0.0.1' && clientIp !== '::1' && 
                            !clientIp.startsWith('192.168.') && !clientIp.startsWith('10.') && 
                            !clientIp.startsWith('172.')
    
    if (testIp && testIp !== '127.0.0.1' && !testIp.startsWith('192.168.') && 
        !testIp.startsWith('10.') && !testIp.startsWith('172.')) {
      // IP provided via query parameter - this is the user's REAL IP (from frontend)
      clientIp = testIp.trim()
      console.log('✅ Using IP from query parameter (user\'s real IP from frontend):', clientIp)
    } else if (hasValidPublicIp) {
      // We have a valid public IP from headers - this is the user's IP (including VPN IP)
      console.log('✅ Using IP from request headers (user\'s public IP, including VPN):', clientIp)
    } else {
      // No valid IP - this should not happen if frontend is working correctly
      // Log warning but don't fetch from ipify.org (that gets server IP)
      console.warn('⚠️ No valid public IP found in headers or query params')
      console.warn('   This might indicate the frontend is not passing the IP correctly')
      console.warn('   Headers:', { forwardedFor, realIp, cfConnectingIp, xClientIp })
      console.warn('   Query IP:', testIp)
    }
    
    // NEVER return mock data - always try to geolocate the IP
    // Even if it's localhost, we should have gotten the public IP from ipify.org above
    // If we still have localhost, it means we're truly in a local environment
    // In that case, we'll still try to geolocate it (will fail gracefully)
    
    // Check if this is STILL a private/localhost IP AFTER trying to fetch real IP
    // This check happens AFTER we've tried to get the real IP from ipify.org
    const isLocalhost = !clientIp || clientIp === '127.0.0.1' || 
                       clientIp === '::1' || 
                       clientIp.startsWith('192.168.') || 
                       clientIp.startsWith('10.') || 
                       clientIp.startsWith('172.')
    
    // Log the final IP we're using for geolocation
    if (process.env.NODE_ENV === 'development') {
      console.log('🌍 Attempting to geolocate IP:', clientIp || 'unknown', isLocalhost ? '(localhost/private)' : '(public IP)')
    }

    // Step 2: Get geolocation from IP using free APIs
    // Skip geolocation for localhost/private IPs in development to avoid API spam
    if (isLocalhost && process.env.NODE_ENV === 'development') {
      console.warn('⚠️  Skipping geolocation for localhost IP in development mode')
      console.warn('   To test geolocation, use a public IP or deploy to production')
      return NextResponse.json({
        success: false,
        error: 'Geolocation not available for localhost',
        message: 'Cannot geolocate localhost IP. In development, please use a public IP address or test in production.',
        ip: clientIp,
        isLocalhost: true,
        isRealData: false,
        suggestion: 'Use a public IP address or test the feature in production environment'
      }, { status: 400 })
    }

    let locationData = null
    
    // Try ipapi.co first (free tier: 1000 requests/day)
    // Add retry logic for better reliability
    let ipapiAttempts = 0
    const maxIpapiAttempts = 2
    
    while (!locationData && ipapiAttempts < maxIpapiAttempts) {
      ipapiAttempts++
      try {
        const ipapiController = new AbortController()
        const ipapiTimeout = setTimeout(() => ipapiController.abort(), 5000) // 5 second timeout
        
        const ipapiResponse = await fetch(`https://ipapi.co/${clientIp}/json/`, {
          headers: {
            'User-Agent': 'MirrorMind-SkincareWebsite/1.0'
          },
          signal: ipapiController.signal
        })
        
        clearTimeout(ipapiTimeout)
        
        if (ipapiResponse.ok) {
          const data = await ipapiResponse.json()
          
          // Check if API returned an error
          if (!data.error) {
            locationData = {
              city: data.city || 'Unknown',
              region: data.region || data.region_code || 'Unknown',
              country: data.country_name || 'Unknown',
              countryCode: data.country_code || 'Unknown',
              latitude: parseFloat(data.latitude) || 0,
              longitude: parseFloat(data.longitude) || 0,
              timezone: data.timezone || 'Unknown',
              postal: data.postal || null
            }
            break // Success - exit retry loop
          } else {
            console.warn(`ipapi.co attempt ${ipapiAttempts} returned error:`, data.error, data.reason)
            if (ipapiAttempts < maxIpapiAttempts) {
              await new Promise(resolve => setTimeout(resolve, 500)) // Wait 500ms before retry
            }
          }
        } else {
          const status = ipapiResponse.status
          console.warn(`ipapi.co attempt ${ipapiAttempts} returned status ${status}`)
          
          if (status === 429) {
            // Rate limited - wait longer with exponential backoff
            const waitTime = Math.min(2000 * ipapiAttempts, 5000) // Max 5 seconds
            console.warn(`   ⚠️  Rate limit (429) - waiting ${waitTime}ms before retry...`)
            if (ipapiAttempts < maxIpapiAttempts) {
              await new Promise(resolve => setTimeout(resolve, waitTime))
            } else {
              // Max attempts reached, skip to next API
              break
            }
          } else if (status >= 500) {
            // Server error - retry with delay
            if (ipapiAttempts < maxIpapiAttempts) {
              await new Promise(resolve => setTimeout(resolve, 1000))
            }
          } else {
            // Other errors (400, 401, etc.) - don't retry
            break
          }
        }
      } catch (ipapiError: any) {
        if (ipapiError.name !== 'AbortError') {
          console.warn(`ipapi.co attempt ${ipapiAttempts} failed:`, ipapiError.message || ipapiError)
        } else {
          console.warn(`ipapi.co attempt ${ipapiAttempts} timeout`)
        }
        if (ipapiAttempts < maxIpapiAttempts) {
          await new Promise(resolve => setTimeout(resolve, 500)) // Wait before retry
        }
      }
    }
    
    if (!locationData) {
      console.warn('ipapi.co failed after retries, trying ipinfo.io')
    }
    
    // Fallback to ipinfo.io if ipapi.co failed (free tier: 50,000 requests/month)
    if (!locationData) {
      try {
        const ipinfoController = new AbortController()
        const ipinfoTimeout = setTimeout(() => ipinfoController.abort(), 5000) // 5 second timeout
        
        const ipinfoResponse = await fetch(`https://ipinfo.io/${clientIp}/json`, {
          headers: {
            'User-Agent': 'MirrorMind-SkincareWebsite/1.0'
          },
          signal: ipinfoController.signal
        })
        
        clearTimeout(ipinfoTimeout)
        
        if (ipinfoResponse.ok) {
          const data = await ipinfoResponse.json()
          
          if (data.loc) {
            const [latitude, longitude] = data.loc.split(',').map(parseFloat)
            locationData = {
              city: data.city || 'Unknown',
              region: data.region || 'Unknown',
              country: data.country || 'Unknown',
              countryCode: data.country || 'Unknown',
              latitude: latitude || 0,
              longitude: longitude || 0,
              timezone: data.timezone || 'Unknown',
              postal: data.postal || null
            }
            console.log('✅ ipinfo.io geolocation successful')
          } else {
            console.warn('ipinfo.io response missing location data')
          }
        } else {
          const status = ipinfoResponse.status
          console.warn(`ipinfo.io returned status ${status}`)
          if (status === 429) {
            console.warn('   ⚠️  ipinfo.io rate limited (429) - API quota exceeded')
          }
        }
      } catch (ipinfoError: any) {
        if (ipinfoError.name !== 'AbortError') {
          console.error('ipinfo.io error:', ipinfoError.message || ipinfoError)
        } else {
          console.error('ipinfo.io timeout - both APIs failed')
        }
      }
    }
    
    // Final fallback: return error if all APIs failed
    if (!locationData) {
      // Log detailed error information
      console.error('\n' + '='.repeat(60))
      console.error('❌ ALL GEOLOCATION APIs FAILED')
      console.error('='.repeat(60))
      console.error('   IP Address:', clientIp)
      console.error('   → ipapi.co: FAILED (likely rate limited)')
      console.error('   → ipinfo.io: FAILED (likely rate limited)')
      console.error('   → This indicates API rate limiting or network issues')
      console.error('='.repeat(60))
      
      // Check if it's a rate limit issue
      const isRateLimit = true // Assume rate limit if both failed
      
      if (clientIp && clientIp !== '127.0.0.1' && !clientIp.startsWith('192.168.') && 
          !clientIp.startsWith('10.') && !clientIp.startsWith('172.')) {
        // Valid public IP but geolocation failed
        return NextResponse.json({
          success: false,
          error: 'Geolocation service temporarily unavailable',
          message: 'The geolocation APIs are currently rate-limited. Please try again in a few minutes.',
          ip: clientIp,
          isRealData: false,
          isFallback: true,
          isRateLimited: isRateLimit,
          troubleshooting: [
            'The free geolocation APIs (ipapi.co and ipinfo.io) have rate limits',
            'ipapi.co: 1,000 requests/day (free tier)',
            'ipinfo.io: 50,000 requests/month (free tier)',
            'Please wait a few minutes and try again',
            'Or consider upgrading to a paid API plan for higher limits'
          ]
        }, { status: 503 }) // Service Unavailable
      } else {
        // Localhost/private IP
        return NextResponse.json({
          success: false,
          error: 'Geolocation not available',
          message: 'Cannot geolocate localhost or private IP addresses. Please use a public IP address.',
          ip: clientIp,
          isLocalhost: true,
          isRealData: false,
          isFallback: true
        }, { status: 400 }) // Bad Request
      }
    } else {
      // Log successful geolocation
      console.log('\n' + '='.repeat(60))
      console.log('✅ GEOLOCATION SUCCESSFUL')
      console.log('='.repeat(60))
      console.log('   IP Address:', clientIp)
      console.log('   Location:', `${locationData.city}, ${locationData.country}`)
      console.log('   Coordinates:', `(${locationData.latitude}, ${locationData.longitude})`)
      console.log('='.repeat(60) + '\n')
    }
    
    // Determine if this is real data or fallback
    // Real data means: has valid location data AND is not localhost
    // Since we always try to get real IP from ipify.org, localhost should be rare
    const isRealData = !isLocalhost && 
                       locationData.city !== 'Unknown' &&
                       locationData.country !== 'Unknown' &&
                       locationData.latitude !== 0 &&
                       locationData.longitude !== 0
    
    return NextResponse.json({
      success: true,
      ip: clientIp,
      location: locationData,
      isLocalhost: false,
      isRealData: isRealData,
      isFallback: !isRealData
    })
    
  } catch (error: any) {
    console.error('Location detection error:', error)
    
    // Return error response - NEVER return fake/hardcoded data
    return NextResponse.json({
      success: false,
      error: 'Failed to detect location',
      message: error.message || 'Unknown error occurred. Please try again later.',
      isRealData: false,
      isFallback: true
    }, { status: 500 })
  }
}

