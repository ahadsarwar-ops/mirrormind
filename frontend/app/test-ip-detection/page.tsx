'use client'

import { useState, useEffect } from 'react'

interface LocationData {
  ip: string
  city: string
  region: string
  country: string
  countryCode: string
  latitude: number
  longitude: number
  timezone: string
  isRealData: boolean
  isFallback: boolean
  isLocalhost: boolean
}

interface StoreData {
  name: string
  address: string
  city: string
  country: string
  distanceKm: number
  distanceMiles: number
  retailer?: string
  emoji?: string
}

interface TestResult {
  step: string
  status: 'success' | 'error' | 'warning' | 'info'
  message: string
  data?: any
}

export default function TestIPDetectionPage() {
  const [loading, setLoading] = useState(false)
  const [locationData, setLocationData] = useState<LocationData | null>(null)
  const [storeData, setStoreData] = useState<StoreData | null>(null)
  const [testResults, setTestResults] = useState<TestResult[]>([])
  const [error, setError] = useState<string | null>(null)

  const addTestResult = (step: string, status: TestResult['status'], message: string, data?: any) => {
    setTestResults(prev => [...prev, { step, status, message, data }])
  }

  const runTest = async () => {
    setLoading(true)
    setError(null)
    setLocationData(null)
    setStoreData(null)
    setTestResults([])

    try {
      // Step 1: Test IP Detection
      addTestResult('IP Detection', 'info', 'Fetching your real public IP from api.ipify.org...')
      
      let realPublicIp: string | null = null
      try {
        const ipResponse = await fetch('https://api.ipify.org?format=json', {
          cache: 'no-store'
        })
        if (ipResponse.ok) {
          const ipData = await ipResponse.json()
          realPublicIp = ipData.ip
          addTestResult('IP Detection', 'success', `Real public IP detected: ${realPublicIp}`, { ip: realPublicIp })
        } else {
          addTestResult('IP Detection', 'warning', 'Could not fetch IP from api.ipify.org', { status: ipResponse.status })
        }
      } catch (ipError: any) {
        addTestResult('IP Detection', 'error', `Failed to fetch IP: ${ipError.message}`, { error: ipError.message })
      }

      // Step 2: Test Location API
      addTestResult('Location API', 'info', 'Calling location API to geolocate IP...')
      
      const locationUrl = new URL('/api/location', window.location.origin)
      if (realPublicIp) {
        locationUrl.searchParams.set('ip', realPublicIp)
      }

      const locationResponse = await fetch(locationUrl.toString())
      const locationResult = await locationResponse.json()

      if (locationResult.success && locationResult.location) {
        const loc = locationResult.location
        const location: LocationData = {
          ip: locationResult.ip,
          city: loc.city,
          region: loc.region,
          country: loc.country,
          countryCode: loc.countryCode,
          latitude: loc.latitude,
          longitude: loc.longitude,
          timezone: loc.timezone,
          isRealData: locationResult.isRealData,
          isFallback: locationResult.isFallback,
          isLocalhost: locationResult.isLocalhost
        }
        setLocationData(location)
        
        if (location.isRealData) {
          addTestResult('Location API', 'success', 
            `Location detected: ${location.city}, ${location.country}`, 
            { location, ip: location.ip })
        } else {
          addTestResult('Location API', 'warning', 
            `Using fallback location: ${location.city}, ${location.country}`, 
            { location, ip: location.ip })
        }
      } else {
        addTestResult('Location API', 'error', 
          `Location API failed: ${locationResult.error || locationResult.message}`, 
          { error: locationResult })
        setError(locationResult.error || locationResult.message)
        return
      }

      // Step 3: Test Nearby Stores API
      addTestResult('Nearby Stores', 'info', 'Finding nearest store based on location...')
      
      const storesUrl = new URL('/api/nearby-stores', window.location.origin)
      if (realPublicIp) {
        storesUrl.searchParams.set('ip', realPublicIp)
      }

      const storesResponse = await fetch(storesUrl.toString())
      const storesResult = await storesResponse.json()

      if (storesResult.success && storesResult.nearestStore?.store) {
        const store = storesResult.nearestStore.store
        const storeInfo: StoreData = {
          name: store.name,
          address: store.address,
          city: store.city,
          country: store.country,
          distanceKm: store.distanceKm,
          distanceMiles: store.distanceMiles,
          retailer: store.retailer,
          emoji: store.emoji
        }
        setStoreData(storeInfo)
        
        addTestResult('Nearby Stores', 'success', 
          `Nearest store found: ${store.name} (${store.distanceKm} km away)`, 
          { store: storeInfo })
      } else {
        addTestResult('Nearby Stores', 'error', 
          `Stores API failed: ${storesResult.error || storesResult.message}`, 
          { error: storesResult })
      }

      // Step 4: Summary
      if (locationData && storeData) {
        const isUsingVPN = realPublicIp && locationData.ip && realPublicIp === locationData.ip
        addTestResult('Summary', 'success', 
          isUsingVPN 
            ? '✅ VPN IP detected and used for location'
            : '⚠️ Using IP from headers (may not be VPN IP)', 
          { 
            realPublicIp, 
            locationIp: locationData.ip,
            isUsingVPN,
            location: `${locationData.city}, ${locationData.country}`,
            nearestStore: storeData.name
          })
      }

    } catch (err: any) {
      addTestResult('Error', 'error', `Test failed: ${err.message}`, { error: err })
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    // Auto-run test on page load
    runTest()
  }, [])

  const getStatusColor = (status: TestResult['status']) => {
    switch (status) {
      case 'success': return 'text-green-600 bg-green-50 border-green-200'
      case 'error': return 'text-red-600 bg-red-50 border-red-200'
      case 'warning': return 'text-yellow-600 bg-yellow-50 border-yellow-200'
      case 'info': return 'text-blue-600 bg-blue-50 border-blue-200'
      default: return 'text-gray-600 bg-gray-50 border-gray-200'
    }
  }

  const getStatusIcon = (status: TestResult['status']) => {
    switch (status) {
      case 'success': return '✅'
      case 'error': return '❌'
      case 'warning': return '⚠️'
      case 'info': return 'ℹ️'
      default: return '•'
    }
  }

  return (
    <div className="min-h-screen bg-[#050505] py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-6xl">
        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="text-4xl font-bold text-white mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            🔍 IP Detection & VPN Test
          </h1>
          <p className="text-white/60" style={{ fontFamily: 'Inter, sans-serif' }}>
            Test if your VPN IP is being detected correctly
          </p>
        </div>

        {/* Test Button */}
        <div className="mb-6 text-center">
          <button
            onClick={runTest}
            disabled={loading}
            className="px-6 py-3 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-xl font-semibold disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
          >
            {loading ? 'Testing...' : '🔄 Run Test Again'}
          </button>
        </div>

        {/* Error Display */}
        {error && (
          <div className="mb-6 p-4 bg-red-400/20 border-l-4 border-red-400 rounded-xl">
            <p className="text-red-300 font-semibold">Error:</p>
            <p className="text-red-300/80">{error}</p>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Location Information */}
          <div className="luxury-card p-6">
            <h2 className="text-2xl font-bold text-white mb-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>📍 Your Location</h2>
            
            {locationData ? (
              <div className="space-y-3">
                <div>
                  <span className="font-semibold text-white/80">IP Address:</span>
                  <span className="ml-2 font-mono text-sm bg-white/10 px-2 py-1 rounded text-white">
                    {locationData.ip}
                  </span>
                </div>
                
                <div>
                  <span className="font-semibold text-white/80">City:</span>
                  <span className="ml-2 text-white/60">{locationData.city}</span>
                </div>
                
                <div>
                  <span className="font-semibold text-white/80">Region:</span>
                  <span className="ml-2 text-white/60">{locationData.region}</span>
                </div>
                
                <div>
                  <span className="font-semibold text-white/80">Country:</span>
                  <span className="ml-2 text-white/60">{locationData.country} ({locationData.countryCode})</span>
                </div>
                
                <div>
                  <span className="font-semibold text-white/80">Coordinates:</span>
                  <span className="ml-2 font-mono text-sm text-white/60">
                    {locationData.latitude.toFixed(4)}° N, {locationData.longitude.toFixed(4)}° E
                  </span>
                </div>
                
                <div>
                  <span className="font-semibold text-white/80">Timezone:</span>
                  <span className="ml-2 text-white/60">{locationData.timezone}</span>
                </div>
                
                <div className="pt-3 border-t border-white/10">
                  <div className="flex items-center gap-2">
                    {locationData.isRealData ? (
                      <span className="px-3 py-1 bg-green-500/20 text-green-300 rounded-full text-sm font-semibold border border-green-500/30">
                        ✅ Real Data
                      </span>
                    ) : (
                      <span className="px-3 py-1 bg-yellow-500/20 text-yellow-300 rounded-full text-sm font-semibold border border-yellow-500/30">
                        ⚠️ Fallback Data
                      </span>
                    )}
                    {locationData.isLocalhost && (
                      <span className="px-3 py-1 bg-white/10 text-white/80 rounded-full text-sm font-semibold border border-white/20">
                        🏠 Localhost
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-white/60">No location data available</div>
            )}
          </div>

          {/* Store Information */}
          <div className="luxury-card p-6">
            <h2 className="text-2xl font-bold text-white mb-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>🏪 Nearest Store</h2>
            
            {storeData ? (
              <div className="space-y-3">
                <div>
                  <span className="text-3xl mr-2">{storeData.emoji || '🏪'}</span>
                  <span className="font-bold text-xl">{storeData.name}</span>
                </div>
                
                <div>
                  <span className="font-semibold text-white/80">Address:</span>
                  <span className="ml-2 text-white/60">{storeData.address}</span>
                </div>
                
                <div>
                  <span className="font-semibold text-white/80">Location:</span>
                  <span className="ml-2 text-white/60">{storeData.city}, {storeData.country}</span>
                </div>
                
                <div>
                  <span className="font-semibold text-white/80">Distance:</span>
                  <span className="ml-2 text-white/60">
                    {storeData.distanceKm.toFixed(2)} km ({storeData.distanceMiles.toFixed(2)} miles)
                  </span>
                </div>
                
                {storeData.retailer && (
                  <div>
                    <span className="font-semibold text-white/80">Retailer:</span>
                    <span className="ml-2 text-white/60">{storeData.retailer}</span>
                  </div>
                )}
              </div>
            ) : (
              <div className="text-white/60">No store data available</div>
            )}
          </div>
        </div>

        {/* Test Results */}
        <div className="mt-6 luxury-card p-6">
          <h2 className="text-2xl font-bold text-white mb-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>📊 Test Results</h2>
          
          <div className="space-y-3">
            {testResults.length === 0 ? (
              <div className="text-white/60">No test results yet. Click "Run Test" to start.</div>
            ) : (
              testResults.map((result, index) => (
                <div
                  key={index}
                  className={`p-4 rounded-lg border-l-4 ${getStatusColor(result.status)}`}
                >
                  <div className="flex items-start gap-3">
                    <span className="text-xl">{getStatusIcon(result.status)}</span>
                    <div className="flex-1">
                      <div className="font-semibold mb-1">{result.step}</div>
                      <div className="text-sm">{result.message}</div>
                      {result.data && (
                        <details className="mt-2">
                          <summary className="cursor-pointer text-xs font-semibold hover:underline">
                            View Details
                          </summary>
                          <pre className="mt-2 text-xs bg-black/5 p-2 rounded overflow-auto">
                            {JSON.stringify(result.data, null, 2)}
                          </pre>
                        </details>
                      )}
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-6 bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
          <h3 className="font-semibold text-blue-900 mb-2">💡 How to Test VPN Detection:</h3>
          <ol className="list-decimal list-inside space-y-1 text-blue-800 text-sm">
            <li>Connect to your VPN</li>
            <li>Click "Run Test" button</li>
            <li>Check if the detected IP matches your VPN IP</li>
            <li>Verify the location matches your VPN server location</li>
            <li>Check the "Test Results" section for detailed information</li>
          </ol>
        </div>
      </div>
    </div>
  )
}

