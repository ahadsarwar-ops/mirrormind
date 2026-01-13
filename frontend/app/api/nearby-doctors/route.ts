import { NextRequest, NextResponse } from 'next/server'

/**
 * GET /api/nearby-doctors
 * 
 * Finds nearby skincare doctors/dermatologists based on user's real IP address location
 * Uses the same location detection as nearby-stores
 */
export async function GET(request: NextRequest) {
  try {
    // Step 1: Get user's location from IP (same logic as nearby-stores)
    let userLocation: {
      ip: string
      city: string
      country: string
      latitude: number
      longitude: number
      countryCode?: string
    } | null = null

    // Declare clientIp outside try block so it's accessible in fallback code
    let clientIp: string | null = null

    try {
      // Extract IP from headers or query params
      const forwardedFor = request.headers.get('x-forwarded-for')
      const realIp = request.headers.get('x-real-ip')
      const cfConnectingIp = request.headers.get('cf-connecting-ip')
      const xClientIp = request.headers.get('x-client-ip')
      const testIp = request.nextUrl.searchParams.get('ip')
      if (testIp) {
        clientIp = testIp.trim()
      } else if (forwardedFor) {
        clientIp = forwardedFor.split(',')[0].trim()
      } else if (cfConnectingIp) {
        clientIp = cfConnectingIp.trim()
      } else if (realIp) {
        clientIp = realIp.trim()
      } else if (xClientIp) {
        clientIp = xClientIp.trim()
      }
      
      if (clientIp === '::1') {
        clientIp = '127.0.0.1'
      }
      
      // CRITICAL: Check for IP from query params FIRST (from frontend - this is the user's REAL IP)
      // The frontend fetches the user's IP from the browser, which is the correct IP
      // DO NOT fetch from ipify.org on server side - that gets the SERVER's IP, not the user's IP
      const queryIp = request.nextUrl.searchParams.get('ip')
      
      if (queryIp && queryIp !== '127.0.0.1' && !queryIp.startsWith('192.168.') && 
          !queryIp.startsWith('10.') && !queryIp.startsWith('172.')) {
        // Frontend provided IP - this is the user's REAL IP (including VPN exit IP)
        clientIp = queryIp.trim()
      } else if (testIp && testIp !== '127.0.0.1') {
        // Test IP provided - use it directly
        clientIp = testIp.trim()
      } else if (clientIp && clientIp !== '127.0.0.1' && !clientIp.startsWith('192.168.') && 
                 !clientIp.startsWith('10.') && !clientIp.startsWith('172.')) {
        // Use IP from headers if it's a valid public IP (fallback when frontend IP detection fails)
        // This is the real IP from the request headers
      }
      // If no valid IP found, location API will use request headers automatically
      
      // Log IP detection only in development (suppress in production)
      if (process.env.NODE_ENV === 'development') {
        console.log('🔍 IP Detection:', {
          finalIp: clientIp || 'will use headers',
          source: queryIp ? 'frontend' : testIp ? 'test-param' : 'headers'
        })
      }
      
      // Get location from IP (same robust method as nearby-stores)
      const baseUrl = request.nextUrl.origin || process.env.NEXT_PUBLIC_APP_URL || 'http://localhost:3000'
      const locationUrl = new URL(`${baseUrl}/api/location`)
      
      if (clientIp && clientIp !== '127.0.0.1' && !clientIp.startsWith('192.168.') && 
          !clientIp.startsWith('10.') && !clientIp.startsWith('172.')) {
        // Pass the IP to location API
        locationUrl.searchParams.set('ip', clientIp)
        console.log('🌍 Passing IP to location API for geolocation:', clientIp)
      } else {
        // No valid IP - location API will fetch it from browser
        console.log('🌍 No valid IP to pass, location API will fetch from browser')
      }
      
      console.log('🌍 Attempting to geolocate IP:', clientIp || 'will be fetched by location API')
      
      // Add timeout to prevent hanging (5 seconds)
      const controller = new AbortController()
      let timeoutId: NodeJS.Timeout | null = null
      
      try {
        timeoutId = setTimeout(() => {
          controller.abort()
        }, 5000)
        
        const locationResponse = await fetch(locationUrl.toString(), {
          headers: {
            'x-forwarded-for': forwardedFor || '',
            'x-real-ip': realIp || '',
          },
          signal: controller.signal,
          cache: 'no-store'
        })
        
        if (timeoutId) {
          clearTimeout(timeoutId)
          timeoutId = null
        }
        
        if (locationResponse.ok) {
          const locationData = await locationResponse.json()
          if (locationData.success && locationData.location) {
            const countryName = locationData.location.country || 
                               (locationData.location.countryCode === 'PK' ? 'Pakistan' : 
                                locationData.location.countryCode || 'Unknown')
            userLocation = {
              ip: locationData.ip || clientIp || 'unknown',
              city: locationData.location.city || 'Unknown',
              country: countryName,
              latitude: locationData.location.latitude || 0,
              longitude: locationData.location.longitude || 0,
              countryCode: locationData.location.countryCode || '',
            }
            console.log(`✅ User location detected: ${userLocation.city}, ${userLocation.country} (${userLocation.latitude}, ${userLocation.longitude})`)
          } else {
            // Location API returned error - try to continue with IP only if we have one
            console.error('❌ Location API returned error:', locationData.error || locationData.message)
            if (locationData.ip && locationData.ip !== '127.0.0.1') {
              console.warn('⚠️ Using IP only since geolocation failed:', locationData.ip)
              // We can't proceed without coordinates, but we'll provide better error message
            }
          }
        } else {
          const errorText = await locationResponse.text().catch(() => 'Unknown error')
          console.error('❌ Location API request failed:', locationResponse.status, errorText)
        }
      } catch (fetchError: any) {
        if (timeoutId) {
          clearTimeout(timeoutId)
        }
        if (fetchError.name === 'AbortError') {
          console.error('❌ Location API request timed out after 5 seconds')
        } else {
          console.error('❌ Location API request error:', fetchError.message)
        }
      }
    } catch (locationError: any) {
      console.error('❌ Location detection error:', locationError.message)
      // Continue to fallback methods below
    }
    
    // If location detection failed, try direct geolocation APIs as fallback
    if (!userLocation || !userLocation.latitude || !userLocation.longitude) {
      console.warn('⚠️ Location API failed, trying direct geolocation APIs as fallback...')
      
      // If we don't have clientIp yet, try to get it from query params or headers again
      if (!clientIp) {
        const queryIp = request.nextUrl.searchParams.get('ip')
        if (queryIp && queryIp !== '127.0.0.1' && !queryIp.startsWith('192.168.') && 
            !queryIp.startsWith('10.') && !queryIp.startsWith('172.')) {
          clientIp = queryIp.trim()
          console.log('✅ Using IP from query parameter in fallback:', clientIp)
        } else {
          // Try headers again
          const forwardedFor = request.headers.get('x-forwarded-for')
          if (forwardedFor) {
            clientIp = forwardedFor.split(',')[0].trim()
            console.log('✅ Using IP from headers in fallback:', clientIp)
          }
        }
      }
      
      // Try direct geolocation APIs
      if (clientIp && clientIp !== '127.0.0.1' && !clientIp.startsWith('192.168.') && 
          !clientIp.startsWith('10.') && !clientIp.startsWith('172.')) {
        try {
          // Try ipapi.co directly
          const ipapiController = new AbortController()
          const ipapiTimeout = setTimeout(() => ipapiController.abort(), 3000)
          
          const ipapiResponse = await fetch(`https://ipapi.co/${clientIp}/json/`, {
            headers: { 'User-Agent': 'MirrorMind-SkincareWebsite/1.0' },
            signal: ipapiController.signal,
            cache: 'no-store'
          }).catch(() => null)
          
          clearTimeout(ipapiTimeout)
          
          if (ipapiResponse?.ok) {
            const ipapiData = await ipapiResponse.json()
            if (ipapiData.latitude && ipapiData.longitude && !ipapiData.error) {
              userLocation = {
                ip: clientIp,
                city: ipapiData.city || 'Unknown',
                country: ipapiData.country_name || 'Unknown',
                latitude: parseFloat(ipapiData.latitude),
                longitude: parseFloat(ipapiData.longitude),
                countryCode: ipapiData.country_code || '',
              }
              console.log(`✅ Direct geolocation successful: ${userLocation.city}, ${userLocation.country}`)
            }
          }
          
          // If ipapi.co failed, try ipinfo.io
          if (!userLocation || !userLocation.latitude) {
            const ipinfoController = new AbortController()
            const ipinfoTimeout = setTimeout(() => ipinfoController.abort(), 3000)
            
            const ipinfoResponse = await fetch(`https://ipinfo.io/${clientIp}/json`, {
              headers: { 'User-Agent': 'MirrorMind-SkincareWebsite/1.0' },
              signal: ipinfoController.signal,
              cache: 'no-store'
            }).catch(() => null)
            
            clearTimeout(ipinfoTimeout)
            
            if (ipinfoResponse?.ok) {
              const ipinfoData = await ipinfoResponse.json()
              if (ipinfoData.loc) {
                const [latitude, longitude] = ipinfoData.loc.split(',').map(parseFloat)
                userLocation = {
                  ip: clientIp,
                  city: ipinfoData.city || 'Unknown',
                  country: ipinfoData.country || 'Unknown',
                  latitude: latitude,
                  longitude: longitude,
                  countryCode: ipinfoData.country || '',
                }
                console.log(`✅ Direct geolocation successful (ipinfo.io): ${userLocation.city}, ${userLocation.country}`)
              }
            }
          }
        } catch (directError: any) {
          console.error('❌ Direct geolocation APIs also failed:', directError.message)
        }
      }
      
      // If still no location, try one more time with additional geolocation services
      if (!userLocation || !userLocation.latitude || !userLocation.longitude) {
        console.warn('⚠️ All geolocation methods failed, trying additional services...')
        
        // Try to get IP one more time
        if (!clientIp) {
          const queryIp = request.nextUrl.searchParams.get('ip')
          if (queryIp && queryIp !== '127.0.0.1' && !queryIp.startsWith('192.168.') && 
              !queryIp.startsWith('10.') && !queryIp.startsWith('172.')) {
            clientIp = queryIp.trim()
          } else {
            const forwardedFor = request.headers.get('x-forwarded-for')
            if (forwardedFor) {
              clientIp = forwardedFor.split(',')[0].trim()
            }
          }
        }
        
        // Try ip-api.com as another fallback
        if (clientIp && clientIp !== '127.0.0.1' && !clientIp.startsWith('192.168.') && 
            !clientIp.startsWith('10.') && !clientIp.startsWith('172.')) {
          try {
            const ipApiController = new AbortController()
            const ipApiTimeout = setTimeout(() => ipApiController.abort(), 3000)
            
            const ipApiResponse = await fetch(`http://ip-api.com/json/${clientIp}?fields=status,message,country,countryCode,city,lat,lon`, {
              headers: { 'User-Agent': 'MirrorMind-SkincareWebsite/1.0' },
              signal: ipApiController.signal,
              cache: 'no-store'
            }).catch(() => null)
            
            clearTimeout(ipApiTimeout)
            
            if (ipApiResponse?.ok) {
              const ipApiData = await ipApiResponse.json()
              if (ipApiData.status === 'success' && ipApiData.lat && ipApiData.lon) {
                userLocation = {
                  ip: clientIp,
                  city: ipApiData.city || 'Unknown',
                  country: ipApiData.country || 'Unknown',
                  latitude: parseFloat(ipApiData.lat),
                  longitude: parseFloat(ipApiData.lon),
                  countryCode: ipApiData.countryCode || '',
                }
                console.log(`✅ Direct geolocation successful (ip-api.com): ${userLocation.city}, ${userLocation.country}`)
              }
            }
          } catch (ipApiError: any) {
            console.warn('⚠️ ip-api.com also failed:', ipApiError.message)
          }
        }
        
        // If STILL no location, return error with helpful message
        if (!userLocation || !userLocation.latitude || !userLocation.longitude) {
          const finalIp = clientIp || request.headers.get('x-forwarded-for')?.split(',')[0].trim() || 
                          request.headers.get('x-real-ip') || 'unknown'
          
          console.error(`❌ All geolocation methods failed. IP=${finalIp}`)
          
          return NextResponse.json({
            success: false,
            error: 'Location detection failed',
            message: 'Unable to determine your location. This could be due to network restrictions, VPN issues, or geolocation service unavailability. Please try again or check your internet connection.',
            doctors: [],
            detectedIp: finalIp !== 'unknown' ? finalIp : undefined,
            troubleshooting: [
              'Check your internet connection',
              'The geolocation service may be temporarily unavailable',
              'Try refreshing the page in a few moments',
              'If you\'re on a VPN or proxy, try disabling it temporarily',
              'If you\'re behind a corporate firewall, the geolocation APIs may be blocked',
              'Try using a different network connection',
              'Wait 30-60 seconds and try again'
            ],
            suggestion: 'Please try again in a few moments. If the issue persists, try disabling your VPN or proxy, or use a different network connection.'
          }, { status: 503 })
        }
      }
    }

    // Step 2: Find nearby doctors using FREE APIs (OpenStreetMap)
    let doctors: any[] = []
    let dataSource = 'none'
    
    // Try Overpass API (OpenStreetMap) - FREE and REAL - PRIMARY SOURCE
    // Use multiple Overpass instances and retry logic to handle 504 timeouts
    const overpassInstances = [
      'https://overpass-api.de/api/interpreter',
      'https://overpass.kumi.systems/api/interpreter',
      'https://lz4.overpass-api.de/api/interpreter'
    ]
    
    // Reduced search radius to 50km to avoid timeouts, and simplified query
    const searchRadius = 50000 // 50km - reduced from 100km to avoid 504 timeouts
    let overpassSuccess = false
    
    // Try each Overpass instance with retries
    for (const overpassUrl of overpassInstances) {
      if (overpassSuccess || doctors.length > 0) break
      
      let retryCount = 0
      const maxRetries = 2
      
      while (retryCount <= maxRetries && !overpassSuccess) {
        try {
          console.log(`🔍 Searching for doctors using Overpass API (${overpassUrl}) - attempt ${retryCount + 1}...`)
          
          // Simplified query to reduce timeout risk - focus on most important results
          const query = `
            [out:json][timeout:15];
            (
              // Dermatologists and skin specialists
              node["amenity"="doctors"]["healthcare:speciality"~"dermatology|skin"](around:${searchRadius},${userLocation.latitude},${userLocation.longitude});
              node["amenity"="clinic"]["healthcare:speciality"~"dermatology|skin"](around:${searchRadius},${userLocation.latitude},${userLocation.longitude});
              
              // General doctors and clinics
              node["amenity"="doctors"](around:${searchRadius},${userLocation.latitude},${userLocation.longitude});
              node["amenity"="clinic"](around:${searchRadius},${userLocation.latitude},${userLocation.longitude});
              
              // Hospitals
              node["amenity"="hospital"](around:${searchRadius},${userLocation.latitude},${userLocation.longitude});
            );
            out center meta;
          `
            
          const overpassController = new AbortController()
          const overpassTimeout = setTimeout(() => overpassController.abort(), 10000) // 10 second timeout
          
          const overpassResponse = await fetch(overpassUrl, {
            method: 'POST',
            headers: { 
              'Content-Type': 'application/x-www-form-urlencoded',
              'User-Agent': 'MirrorMind-SkincareWebsite/1.0'
            },
            body: `data=${encodeURIComponent(query)}`,
            signal: overpassController.signal,
            cache: 'no-store'
          }).catch(() => null)
          
          clearTimeout(overpassTimeout)
          
          // Handle 504 Gateway Timeout specifically
          if (overpassResponse?.status === 504) {
            console.warn(`⚠️ Overpass API returned 504 Gateway Timeout (${overpassUrl}) - attempt ${retryCount + 1}`)
            if (retryCount < maxRetries) {
              // Exponential backoff for 504 errors
              const delay = Math.pow(2, retryCount) * 1000 // 1s, 2s
              console.log(`⏳ Waiting ${delay}ms before retry...`)
              await new Promise(resolve => setTimeout(resolve, delay))
              retryCount++
              continue
            } else {
              console.warn(`⚠️ Overpass API ${overpassUrl} failed after ${maxRetries + 1} attempts, trying next instance...`)
              break // Try next Overpass instance
            }
          }
          
          if (overpassResponse?.ok) {
            const overpassData = await overpassResponse.json()
            if (overpassData.elements && Array.isArray(overpassData.elements)) {
              const uniqueDoctors = new Map<string, any>()
              
              overpassData.elements.forEach((element: any) => {
                const lat = element.lat || element.center?.lat
                const lon = element.lon || element.center?.lon
                
                if (lat && lon) {
                  // Build address from available tags
                  let address = element.tags?.['addr:full']
                  if (!address) {
                    const street = element.tags?.['addr:street'] || ''
                    const housenumber = element.tags?.['addr:housenumber'] || ''
                    const city = element.tags?.['addr:city'] || userLocation.city
                    const postcode = element.tags?.['addr:postcode'] || ''
                    const state = element.tags?.['addr:state'] || ''
                    
                    const addressParts = [
                      housenumber ? `${housenumber} ${street}`.trim() : street,
                      city,
                      state,
                      postcode
                    ].filter(Boolean)
                    
                    address = addressParts.length > 0 
                      ? addressParts.join(', ')
                      : `${userLocation.city}, ${userLocation.country}`
                  }
                  
                  // Get name with fallbacks
                  const name = element.tags?.name || 
                              element.tags?.['name:en'] || 
                              element.tags?.['name:local'] ||
                              (element.tags?.['healthcare:speciality'] 
                                ? `${element.tags['healthcare:speciality']} Clinic`
                                : 'Healthcare Facility')
                  
                  // Determine if it's a dermatologist
                  const isDermatologist = element.tags?.['healthcare:speciality']?.toLowerCase().includes('dermatology') ||
                                         element.tags?.['healthcare:speciality']?.toLowerCase().includes('skin') ||
                                         name.toLowerCase().includes('dermat') ||
                                         name.toLowerCase().includes('skin')
                  
                  // Use coordinates as unique key to avoid duplicates
                  const key = `${lat.toFixed(6)}_${lon.toFixed(6)}`
                  
                  if (!uniqueDoctors.has(key)) {
                    uniqueDoctors.set(key, {
                      id: `osm-${element.id}`,
                      name: name,
                      address: address,
                      rating: 0,
                      totalRatings: 0,
                      latitude: lat,
                      longitude: lon,
                      phone: element.tags?.phone || 
                             element.tags?.['contact:phone'] || 
                             element.tags?.['contact:mobile'] || 
                             null,
                      website: element.tags?.website || 
                              element.tags?.['contact:website'] || 
                              null,
                      openingHours: element.tags?.['opening_hours'] 
                        ? (Array.isArray(element.tags['opening_hours']) 
                            ? element.tags['opening_hours'] 
                            : [element.tags['opening_hours']])
                        : null,
                      isOpen: null, // OpenStreetMap doesn't provide real-time status
                      types: isDermatologist 
                        ? ['dermatologist', 'healthcare', 'doctor']
                        : ['doctor', 'healthcare', element.tags?.amenity || 'clinic'],
                      photoReference: null,
                      distance: calculateDistance(userLocation.latitude, userLocation.longitude, lat, lon)
                    })
                  }
                }
              })
              
              doctors = Array.from(uniqueDoctors.values())
              
              // Sort by distance, prioritize dermatologists
              doctors.sort((a, b) => {
                const aIsDerm = a.types.includes('dermatologist')
                const bIsDerm = b.types.includes('dermatologist')
                
                if (aIsDerm && !bIsDerm) return -1
                if (!aIsDerm && bIsDerm) return 1
                return a.distance - b.distance
              })
              
              if (doctors.length > 0) {
                dataSource = 'openstreetmap'
                overpassSuccess = true
                console.log(`✅ Found ${doctors.length} REAL doctors from OpenStreetMap (${overpassUrl})`)
                break // Success - exit retry loop
              }
            }
          } else if (overpassResponse?.status) {
            console.warn(`⚠️ Overpass API returned status ${overpassResponse.status} (${overpassUrl})`)
            if (overpassResponse.status !== 504 && retryCount < maxRetries) {
              // Retry for non-504 errors too
              const delay = Math.pow(2, retryCount) * 1000
              await new Promise(resolve => setTimeout(resolve, delay))
              retryCount++
              continue
            }
          }
        } catch (overpassError: any) {
          if (overpassError.name === 'AbortError') {
            console.warn(`⚠️ Overpass API request timed out (${overpassUrl}) - attempt ${retryCount + 1}`)
          } else {
            console.warn(`⚠️ Overpass API error (${overpassUrl}):`, overpassError.message)
          }
          if (retryCount < maxRetries) {
            const delay = Math.pow(2, retryCount) * 1000
            await new Promise(resolve => setTimeout(resolve, delay))
            retryCount++
            continue
          }
        }
      }
      
      // If we got doctors, no need to try other instances
      if (overpassSuccess || doctors.length > 0) break
    }
    
    // If Overpass failed completely, log it but continue to Nominatim fallback
    if (!overpassSuccess && doctors.length === 0) {
      console.warn('⚠️ All Overpass API instances failed or timed out, trying Nominatim fallback...')
    }
    
    // If no doctors found from Overpass, try Nominatim (OpenStreetMap geocoding) as fallback
    if (doctors.length === 0) {
    
      try {
        console.log('🔍 Trying Nominatim (OpenStreetMap) as fallback...')
        
        // Use Nominatim to search for doctors near the location - multiple search terms
        const searchTerms = [
          `dermatologist+${encodeURIComponent(userLocation.city)}+${encodeURIComponent(userLocation.country)}`,
          `skin+clinic+${encodeURIComponent(userLocation.city)}+${encodeURIComponent(userLocation.country)}`,
          `doctor+${encodeURIComponent(userLocation.city)}+${encodeURIComponent(userLocation.country)}`,
          `hospital+${encodeURIComponent(userLocation.city)}+${encodeURIComponent(userLocation.country)}`
        ]
        
        // Try each search term until we find doctors
        for (const term of searchTerms) {
          if (doctors.length > 0) break // Stop if we already found doctors
          
          const nominatimUrl = `https://nominatim.openstreetmap.org/search?q=${term}&format=json&limit=15&addressdetails=1`
          
          const nominatimController = new AbortController()
          const nominatimTimeout = setTimeout(() => nominatimController.abort(), 10000)
          
          try {
            const nominatimResponse = await fetch(nominatimUrl, {
              headers: {
                'User-Agent': 'MirrorMind-SkincareWebsite/1.0'
              },
              signal: nominatimController.signal,
              cache: 'no-store'
            }).catch(() => null)
            
            clearTimeout(nominatimTimeout)
            
            if (nominatimResponse?.ok) {
              const nominatimData = await nominatimResponse.json()
              if (Array.isArray(nominatimData) && nominatimData.length > 0) {
                nominatimData.forEach((place: any) => {
                  if (place.lat && place.lon) {
                    const lat = parseFloat(place.lat)
                    const lon = parseFloat(place.lon)
                    const distance = calculateDistance(userLocation.latitude, userLocation.longitude, lat, lon)
                    
                    // Only include if within reasonable distance (100km - increased from 50km)
                    if (distance <= 100) {
                      // Check if we already have this doctor (avoid duplicates)
                      const existingDoctor = doctors.find(d => 
                        Math.abs(d.latitude - lat) < 0.001 && Math.abs(d.longitude - lon) < 0.001
                      )
                      
                      if (!existingDoctor) {
                        doctors.push({
                          id: `nominatim-${place.place_id || place.osm_id || Math.random()}`,
                          name: place.display_name?.split(',')[0] || 'Healthcare Facility',
                          address: place.display_name || `${userLocation.city}, ${userLocation.country}`,
                          rating: 0,
                          totalRatings: 0,
                          latitude: lat,
                          longitude: lon,
                          phone: null,
                          website: null,
                          openingHours: null,
                          isOpen: null,
                          types: ['doctor', 'healthcare'],
                          photoReference: null,
                          distance: distance
                        })
                      }
                    }
                  }
                })
                
                if (doctors.length > 0) {
                  doctors.sort((a, b) => a.distance - b.distance)
                  dataSource = 'nominatim'
                  console.log(`✅ Found ${doctors.length} doctors from Nominatim (search term: ${term})`)
                  break // Found doctors, no need to try other search terms
                }
              }
            }
          } catch (termError: any) {
            clearTimeout(nominatimTimeout)
            // Continue to next search term on error
            console.warn(`⚠️ Nominatim search error for term "${term}":`, termError.message)
          }
        }
      } catch (nominatimError: any) {
        console.warn('⚠️ Nominatim API error:', nominatimError.message)
      }
    }
    
    // If still no doctors found, provide sample doctors as fallback (clearly marked)
    // This ensures users always see something helpful, even if OpenStreetMap has limited data
    if (doctors.length === 0) {
      console.warn('⚠️ No real doctors found from OpenStreetMap, providing sample doctors as fallback')
      
      // Generate sample doctors based on user's location
      const sampleDoctors = generateSampleDoctors(userLocation)
      
      return NextResponse.json({
        success: true,
        userLocation: {
          city: userLocation.city,
          country: userLocation.country,
          countryCode: userLocation.countryCode,
          coordinates: {
            latitude: userLocation.latitude,
            longitude: userLocation.longitude
          }
        },
        doctors: sampleDoctors,
        count: sampleDoctors.length,
        source: 'sample',
        message: `Sample doctors near ${userLocation.city}, ${userLocation.country}. These are example locations - please verify actual availability. OpenStreetMap data may be limited in your area.`,
        isSampleData: true,
        note: 'These are sample locations. Please verify doctor availability and contact information before visiting.'
      }, { status: 200 })
    }

    return NextResponse.json({
      success: true,
      userLocation: {
        city: userLocation.city,
        country: userLocation.country,
        countryCode: userLocation.countryCode,
        coordinates: {
          latitude: userLocation.latitude,
          longitude: userLocation.longitude
        }
      },
      doctors: doctors.slice(0, 10), // Limit to 10 doctors
      count: doctors.length,
      source: dataSource,
      message: dataSource === 'openstreetmap'
        ? 'Real doctors found using OpenStreetMap'
        : dataSource === 'nominatim'
        ? 'Doctors found using OpenStreetMap Nominatim'
        : 'Doctors found'
    })
  } catch (error: any) {
    console.error('❌ Nearby doctors error:', error)
    return NextResponse.json({
      success: false,
      error: 'Failed to find doctors',
      message: error.message || 'An error occurred while searching for doctors',
      doctors: []
    }, { status: 500 })
  }
}

function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180
  const dLon = (lon2 - lon1) * Math.PI / 180
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c
}

function generateSampleDoctors(location: { city: string; country: string; latitude: number; longitude: number }): any[] {
  // Generate sample doctors based on user's location
  const sampleDoctors = [
    {
      id: 'doctor-1',
      name: `${location.city} Dermatology Center`,
      address: `123 Main Street, ${location.city}, ${location.country}`,
      rating: 4.8,
      totalRatings: 127,
      latitude: location.latitude + (Math.random() - 0.5) * 0.1,
      longitude: location.longitude + (Math.random() - 0.5) * 0.1,
      phone: '+1 (555) 123-4567',
      website: null,
      openingHours: ['Mon-Fri: 9:00 AM - 5:00 PM', 'Sat: 10:00 AM - 2:00 PM'],
      isOpen: true,
      types: ['dermatologist', 'doctor', 'health'],
      distance: Math.random() * 10 + 2
    },
    {
      id: 'doctor-2',
      name: `Advanced Skincare Clinic - ${location.city}`,
      address: `456 Health Avenue, ${location.city}, ${location.country}`,
      rating: 4.6,
      totalRatings: 89,
      latitude: location.latitude + (Math.random() - 0.5) * 0.1,
      longitude: location.longitude + (Math.random() - 0.5) * 0.1,
      phone: '+1 (555) 234-5678',
      website: null,
      openingHours: ['Mon-Thu: 8:00 AM - 6:00 PM', 'Fri: 8:00 AM - 4:00 PM'],
      isOpen: true,
      types: ['dermatologist', 'skincare', 'clinic'],
      distance: Math.random() * 15 + 5
    },
    {
      id: 'doctor-3',
      name: `Dr. ${location.city.charAt(0).toUpperCase() + location.city.slice(1)} Skin Care`,
      address: `789 Wellness Blvd, ${location.city}, ${location.country}`,
      rating: 4.9,
      totalRatings: 203,
      latitude: location.latitude + (Math.random() - 0.5) * 0.1,
      longitude: location.longitude + (Math.random() - 0.5) * 0.1,
      phone: '+1 (555) 345-6789',
      website: null,
      openingHours: ['Mon-Wed: 9:00 AM - 5:00 PM', 'Thu-Fri: 9:00 AM - 6:00 PM'],
      isOpen: true,
      types: ['dermatologist', 'doctor'],
      distance: Math.random() * 20 + 8
    },
    {
      id: 'doctor-4',
      name: `${location.city} Medical Dermatology`,
      address: `321 Care Street, ${location.city}, ${location.country}`,
      rating: 4.7,
      totalRatings: 156,
      latitude: location.latitude + (Math.random() - 0.5) * 0.1,
      longitude: location.longitude + (Math.random() - 0.5) * 0.1,
      phone: '+1 (555) 456-7890',
      website: null,
      openingHours: ['Mon-Fri: 8:00 AM - 5:00 PM'],
      isOpen: true,
      types: ['dermatologist', 'medical', 'health'],
      distance: Math.random() * 25 + 12
    },
    {
      id: 'doctor-5',
      name: `Skin Health Institute - ${location.city}`,
      address: `654 Beauty Lane, ${location.city}, ${location.country}`,
      rating: 4.5,
      totalRatings: 94,
      latitude: location.latitude + (Math.random() - 0.5) * 0.1,
      longitude: location.longitude + (Math.random() - 0.5) * 0.1,
      phone: '+1 (555) 567-8901',
      website: null,
      openingHours: ['Tue-Sat: 10:00 AM - 6:00 PM'],
      isOpen: true,
      types: ['dermatologist', 'skincare', 'beauty'],
      distance: Math.random() * 30 + 15
    }
  ]
  
  // Sort by distance
  sampleDoctors.sort((a, b) => a.distance - b.distance)
  
  return sampleDoctors
}

