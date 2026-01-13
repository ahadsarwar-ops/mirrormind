'use client'

import { useState, useEffect } from 'react'
import { useSession } from 'next-auth/react'

/**
 * Nearby Doctors Page
 * 
 * This page automatically detects the user's location from their real IP address
 * and displays nearby skincare doctors/dermatologists.
 * 
 * Features:
 * - Automatic location detection from IP
 * - Display of nearby dermatologists
 * - Doctor details (name, address, rating, distance)
 * - Clean, professional UI with loading states
 */

interface Doctor {
  id: string
  name: string
  address: string
  rating: number
  totalRatings: number
  latitude: number
  longitude: number
  phone: string | null
  website: string | null
  openingHours: string[] | null
  isOpen: boolean | null
  types: string[]
  distance: number
  photoReference?: string | null
}

interface NearbyDoctorsData {
  success: boolean
  userLocation?: {
    city: string
    country: string
    countryCode?: string
    coordinates: {
      latitude: number
      longitude: number
    }
  }
  doctors: Doctor[]
  count: number
  source: string
  message: string
  error?: string
}

export default function DoctorsPage() {
  const { data: session } = useSession()
  const [loading, setLoading] = useState(true)
  const [doctors, setDoctors] = useState<Doctor[]>([])
  const [userLocation, setUserLocation] = useState<NearbyDoctorsData['userLocation'] | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [source, setSource] = useState<string>('')
  const [selectedDoctor, setSelectedDoctor] = useState<Doctor | null>(null)
  const [isSampleData, setIsSampleData] = useState<boolean>(false)

  useEffect(() => {
    loadDoctors()
  }, [])

  const loadDoctors = async () => {
    try {
      setLoading(true)
      setError(null)

      // Step 1: Fetch user's real public IP from browser (this gets VPN IP if user is on VPN)
      // This is done client-side so it uses the user's actual network connection (including VPN)
      // Try multiple IP detection services as fallbacks
      let vpnIp: string | null = null
      
      // Try multiple IP detection services silently (suppress proxy errors)
      const ipServices = [
        'https://api.ipify.org?format=json',
        'https://api64.ipify.org?format=json',
        'https://ipapi.co/ip/',
        'https://api.ip.sb/ip',
        'https://icanhazip.com'
      ]
      
      for (const service of ipServices) {
        let timeoutId: NodeJS.Timeout | null = null
        try {
          const controller = new AbortController()
          timeoutId = setTimeout(() => controller.abort(), 2000) // 2 second timeout per service
          
          let ipResponse: Response | null = null
          
          if (service.includes('ipify') || service.includes('ipapi.co')) {
            // JSON response
            ipResponse = await fetch(service, {
              cache: 'no-store',
              signal: controller.signal
            }).catch(() => null) // Silently catch proxy errors
            if (ipResponse?.ok) {
              const ipData = await ipResponse.json()
              vpnIp = ipData.ip || ipData
              if (vpnIp) {
                clearTimeout(timeoutId)
                break
              }
            }
          } else {
            // Plain text response
            ipResponse = await fetch(service, {
              cache: 'no-store',
              signal: controller.signal
            }).catch(() => null) // Silently catch proxy errors
            if (ipResponse?.ok) {
              const ipText = await ipResponse.text()
              vpnIp = ipText.trim()
              if (vpnIp && vpnIp.match(/^\d+\.\d+\.\d+\.\d+$/)) {
                clearTimeout(timeoutId)
                break
              }
            }
          }
          
          if (timeoutId) clearTimeout(timeoutId)
        } catch (ipError: any) {
          // Silently continue to next service - don't log proxy errors
          if (timeoutId) clearTimeout(timeoutId)
        }
      }
      
      // Silently fallback to server-detected IP - no console warnings

      // Step 2: Get nearby doctors
      // Pass the VPN IP to the API so it uses the correct IP for geolocation
      const url = new URL('/api/nearby-doctors', window.location.origin)
      
      // Pass the VPN IP if we detected it
      if (vpnIp) {
        url.searchParams.set('ip', vpnIp)
      }
      
      // Add timeout to prevent hanging (15 seconds should be enough for API response)
      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 15000) // 15 second timeout
      
      try {
        const response = await fetch(url.toString(), {
          credentials: 'include',
          signal: controller.signal,
          cache: 'no-store' // Prevent caching to ensure fresh IP detection
        })
        
        clearTimeout(timeoutId)
        
        if (!response.ok) {
          // Try to get error details from response
          let errorMessage = `API returned ${response.status}: ${response.statusText}`
          let errorDetails: any = null
          
          try {
            errorDetails = await response.json()
            if (errorDetails.message) {
              errorMessage = errorDetails.message
            } else if (errorDetails.error) {
              errorMessage = errorDetails.error
            }
            
            // Log detailed error for debugging
            console.error('❌ Nearby doctors API error:', {
              status: response.status,
              error: errorDetails.error,
              message: errorDetails.message,
              details: errorDetails.details,
              troubleshooting: errorDetails.troubleshooting
            })
          } catch (jsonError) {
            // Response is not JSON, use status text
            console.error('❌ Nearby doctors API error (non-JSON):', response.status, response.statusText)
          }
          
          throw new Error(errorMessage)
        }

      const data: NearbyDoctorsData = await response.json()

      if (data.success && data.doctors) {
        setDoctors(data.doctors)
        setUserLocation(data.userLocation || null)
        setSource(data.source || '')
        const isSample = (data as any).isSampleData === true
        setIsSampleData(isSample)
        console.log(`✅ Loaded ${data.doctors.length} doctors from ${data.source}${isSample ? ' (sample data)' : ''}`)
        
        // If sample data, show a notice but don't set error
        if (isSample) {
          console.log('ℹ️ Showing sample doctors - OpenStreetMap data may be limited in your area')
        }
      } else {
        // Get detailed error message with troubleshooting
        const errorMessage = data.error || data.message || 'Failed to load doctors'
        const troubleshooting = (data as any).troubleshooting || []
        const suggestion = (data as any).suggestion || ''
        
        let fullError = errorMessage
        if (troubleshooting.length > 0 || suggestion) {
          fullError = `${errorMessage}\n\n${suggestion ? suggestion + '\n\n' : ''}${troubleshooting.length > 0 ? 'Troubleshooting tips available below.' : ''}`
        }
        
        setError(fullError)
        setDoctors([])
      }
        } catch (fetchError: any) {
          clearTimeout(timeoutId)
          if (fetchError.name === 'AbortError') {
            throw new Error('Request timed out. Please try again.')
          }
          throw fetchError
        }
    } catch (err: any) {
      console.error('Error loading doctors:', err)
      setError(err.message || 'An error occurred while loading doctors')
      setDoctors([])
    } finally {
      setLoading(false)
    }
  }

  const formatDistance = (distance: number): string => {
    if (distance < 1) {
      return `${Math.round(distance * 1000)}m away`
    }
    return `${distance.toFixed(1)} km away`
  }

  const getRatingColor = (rating: number): string => {
    if (rating >= 4.5) return 'text-green-400'
    if (rating >= 4.0) return 'text-yellow-400'
    return 'text-gray-400'
  }

  const getDirectionsUrl = (doctor: Doctor): string => {
    if (userLocation) {
      return `https://www.google.com/maps/dir/?api=1&origin=${userLocation.coordinates.latitude},${userLocation.coordinates.longitude}&destination=${doctor.latitude},${doctor.longitude}&travelmode=driving`
    }
    return `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(doctor.name + ' ' + doctor.address)}`
  }

  const getMapUrl = (doctor: Doctor): string => {
    return `https://www.google.com/maps/embed/v1/place?key=${process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || ''}&q=${doctor.latitude},${doctor.longitude}`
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
              Finding nearby skincare doctors...
            </p>
            <p 
              className="mt-2 text-white/40 text-sm"
              style={{ fontFamily: 'Inter, sans-serif' }}
            >
              Detecting your location from IP address
            </p>
          </div>
        </div>
      </main>
    )
  }

  if (error) {
    // Try to get detailed error info from the API response
    const errorData = error.includes('Location detection failed') 
      ? {
          message: 'Location detection failed',
          troubleshooting: [
            'Check your internet connection',
            'The geolocation service may be temporarily unavailable',
            'Try refreshing the page in a few moments',
            'If you\'re on a VPN, make sure it\'s working properly',
            'If the issue persists, the geolocation APIs may be rate-limited'
          ],
          suggestion: 'Please try again in a few moments. The geolocation service should recover shortly.'
        }
      : null

    return (
      <main className="min-h-screen bg-[#050505] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="text-6xl mb-4">⚠️</div>
          <h2
            className="text-2xl font-semibold text-white mb-2"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Unable to Load Doctors
          </h2>
          <p className="text-white/60 mb-6" style={{ fontFamily: 'Inter, sans-serif' }}>
            {error}
          </p>
          
          {errorData && (
            <div className="text-left text-white/70 text-sm mb-6 bg-white/5 p-4 rounded-lg" style={{ fontFamily: 'Inter, sans-serif' }}>
              <p className="font-semibold mb-2 text-white/90">Possible causes:</p>
              <ul className="list-disc list-inside space-y-1">
                {errorData.troubleshooting.map((tip, idx) => (
                  <li key={idx}>{tip}</li>
                ))}
              </ul>
              {errorData.suggestion && (
                <p className="mt-3 text-mind-violet-light italic">{errorData.suggestion}</p>
              )}
            </div>
          )}
          
          <button
            onClick={loadDoctors}
            className="px-6 py-3 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-xl transition-colors uppercase tracking-wider"
            style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
          >
            Try Again
          </button>
        </div>
      </main>
    )
  }

  return (
    <main className="min-h-screen bg-[#050505] py-16">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 
            className="text-5xl md:text-6xl font-bold text-white mb-4 tracking-tight"
            style={{ fontFamily: 'Cormorant Garamond, serif' }}
          >
            Find Nearby Skincare Doctors
          </h1>
          <p 
            className="text-lg text-white/60 font-light"
            style={{ fontFamily: 'Inter, sans-serif' }}
          >
            {userLocation 
              ? `Showing dermatologists near ${userLocation.city}, ${userLocation.country}`
              : 'Finding doctors in your area...'
            }
          </p>
          {userLocation && doctors.length > 0 && (
            <div className="mt-4 inline-block px-4 py-2 bg-mind-violet/20 border border-mind-violet/30 rounded-xl">
              <p 
                className="text-xs text-mind-violet-light font-semibold tracking-wider"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                📍 Your location: {userLocation.city}, {userLocation.country}
              </p>
            </div>
          )}
          {isSampleData && (
            <div className="mt-4 inline-block px-4 py-2 bg-amber-400/20 border border-amber-400/30 rounded-xl">
              <p 
                className="text-xs text-amber-300 font-semibold tracking-wider"
                style={{ fontFamily: 'Inter, sans-serif' }}
              >
                ⚠️ Sample locations shown. These are example doctors based on your area. Please verify availability before visiting.
              </p>
            </div>
          )}
        </div>

        {/* Nearest Doctor Highlight */}
        {doctors.length > 0 && userLocation && (
          <div className="mb-8 luxury-card p-6 border-2 border-mind-violet/50 bg-mind-violet/10">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <span className="text-2xl">🏥</span>
                  <h2 
                    className="text-2xl font-bold text-white"
                    style={{ fontFamily: 'Cormorant Garamond, serif' }}
                  >
                    Nearest Doctor
                  </h2>
                </div>
                <h3 
                  className="text-xl font-semibold text-white mb-2"
                  style={{ fontFamily: 'Cormorant Garamond, serif' }}
                >
                  {doctors[0].name}
                </h3>
                <p className="text-white/70 mb-2" style={{ fontFamily: 'Inter, sans-serif' }}>
                  {doctors[0].address}
                </p>
                <div className="flex items-center gap-4">
                  <span className="text-white/60 text-sm">
                    📍 {formatDistance(doctors[0].distance)} from your location
                  </span>
                  <div className="flex items-center gap-1">
                    <span className={`text-lg font-semibold ${getRatingColor(doctors[0].rating)}`}>
                      {doctors[0].rating.toFixed(1)}
                    </span>
                    <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                      <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                    </svg>
                    <span className="text-white/50 text-sm">({doctors[0].totalRatings} reviews)</span>
                  </div>
                </div>
              </div>
              <div className="flex flex-col gap-3">
                <a
                  href={getDirectionsUrl(doctors[0])}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="px-6 py-3 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-lg text-center font-semibold transition-colors uppercase tracking-wider text-sm flex items-center justify-center gap-2"
                  style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                  </svg>
                  Get Directions
                </a>
                {doctors[0].website && (
                  <a
                    href={doctors[0].website}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-6 py-3 bg-white/10 hover:bg-white/20 text-white rounded-lg text-center font-semibold transition-colors uppercase tracking-wider text-sm border border-white/20"
                    style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                  >
                    Visit Website
                  </a>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Doctors List */}
        {doctors.length > 0 ? (
          <div className="space-y-6">
            {doctors.map((doctor, index) => (
              <div
                key={doctor.id}
                className="luxury-card p-6 hover:bg-white/5 transition-all"
              >
                <div className="flex flex-col md:flex-row gap-6">
                  {/* Doctor Info */}
                  <div className="flex-1">
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 
                          className="text-2xl font-bold text-white mb-2"
                          style={{ fontFamily: 'Cormorant Garamond, serif' }}
                        >
                          {doctor.name}
                        </h3>
                        <div className="flex items-center gap-4 mb-3">
                          <div className="flex items-center gap-1">
                            <span className={`text-lg font-semibold ${getRatingColor(doctor.rating)}`}>
                              {doctor.rating.toFixed(1)}
                            </span>
                            <svg className="w-4 h-4 text-yellow-400" fill="currentColor" viewBox="0 0 20 20">
                              <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                            </svg>
                            <span className="text-white/50 text-sm">
                              ({doctor.totalRatings} reviews)
                            </span>
                          </div>
                          <span className="text-white/50 text-sm">
                            {formatDistance(doctor.distance)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="space-y-2">
                      <p className="text-white/70 flex items-start gap-2">
                        <svg className="w-5 h-5 text-mind-violet-light mt-0.5 flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                        </svg>
                        <span style={{ fontFamily: 'Inter, sans-serif' }}>{doctor.address}</span>
                      </p>

                      {doctor.phone && (
                        <p className="text-white/70 flex items-center gap-2">
                          <svg className="w-5 h-5 text-mind-violet-light flex-shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                          </svg>
                          <a 
                            href={`tel:${doctor.phone}`}
                            className="hover:text-mind-violet-light transition-colors"
                            style={{ fontFamily: 'Inter, sans-serif' }}
                          >
                            {doctor.phone}
                          </a>
                        </p>
                      )}

                      {doctor.openingHours && doctor.openingHours.length > 0 && (
                        <div className="mt-3">
                          <p className="text-white/60 text-sm mb-1" style={{ fontFamily: 'Inter, sans-serif' }}>
                            Hours:
                          </p>
                          <ul className="space-y-1">
                            {doctor.openingHours.map((hours, idx) => (
                              <li key={idx} className="text-white/70 text-sm" style={{ fontFamily: 'Inter, sans-serif' }}>
                                {hours}
                              </li>
                            ))}
                          </ul>
                        </div>
                      )}

                      {doctor.isOpen !== null && (
                        <div className="mt-3">
                          <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${
                            doctor.isOpen 
                              ? 'bg-green-400/20 text-green-300 border border-green-400/30' 
                              : 'bg-red-400/20 text-red-300 border border-red-400/30'
                          }`}>
                            {doctor.isOpen ? 'Open Now' : 'Closed'}
                          </span>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="flex flex-col gap-3 md:w-48">
                    {doctor.website && (
                      <a
                        href={doctor.website}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="px-4 py-2 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-lg text-center font-semibold transition-colors uppercase tracking-wider text-sm"
                        style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                      >
                        Visit Website
                      </a>
                    )}
                    <a
                      href={getDirectionsUrl(doctor)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-4 py-2 bg-white/10 hover:bg-white/20 text-white rounded-lg text-center font-semibold transition-colors uppercase tracking-wider text-sm border border-white/20 flex items-center justify-center gap-2"
                      style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
                    >
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 20l-5.447-2.724A1 1 0 013 16.382V5.618a1 1 0 011.447-.894L9 7m0 13l6-3m-6 3V7m6 10l4.553 2.276A1 1 0 0021 18.382V7.618a1 1 0 00-.553-.894L15 4m0 13V4m0 0L9 7" />
                      </svg>
                      Get Directions
                    </a>
                  </div>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center luxury-card p-12">
            <div className="text-6xl mb-4">🏥</div>
            <h2 
              className="text-2xl font-bold text-white mb-4"
              style={{ fontFamily: 'Cormorant Garamond, serif' }}
            >
              No Doctors Found
            </h2>
            <p className="text-white/60 mb-6" style={{ fontFamily: 'Inter, sans-serif' }}>
              We couldn't find any dermatologists in your area.
            </p>
            <button
              onClick={loadDoctors}
              className="px-6 py-3 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-xl transition-colors uppercase tracking-wider"
              style={{ fontFamily: 'Inter, sans-serif', letterSpacing: '0.1em' }}
            >
              Try Again
            </button>
          </div>
        )}
      </div>
    </main>
  )
}

