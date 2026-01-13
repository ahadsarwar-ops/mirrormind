'use client'

import { useState, useEffect } from 'react'

/**
 * Test Store Finder Page
 * 
 * This page allows you to test if the IP address detection and store finder
 * are working correctly. It shows detailed information about:
 * - Your detected IP address
 * - Your location from IP geolocation
 * - Nearest store found
 * - Products filtered by store retailer
 */
export default function TestStoreFinderPage() {
  const [loading, setLoading] = useState(false)
  const [results, setResults] = useState<any>(null)
  const [error, setError] = useState<string | null>(null)
  const [testIp, setTestIp] = useState('')
  const [testIps, setTestIps] = useState('')
  const [autoTested, setAutoTested] = useState(false)

  // Predefined IP addresses from different locations around the world
  const predefinedTestIps = [
    { ip: '8.8.8.8', location: 'Google DNS (US)' },
    { ip: '1.1.1.1', location: 'Cloudflare DNS (Australia)' },
    { ip: '208.67.222.222', location: 'OpenDNS (US)' },
    { ip: '185.199.108.153', location: 'GitHub (US)' },
    { ip: '151.101.1.140', location: 'Reddit (US)' },
    { ip: '172.217.164.110', location: 'Google (US)' },
    { ip: '13.107.42.14', location: 'Microsoft (US)' },
    { ip: '104.16.132.229', location: 'Cloudflare (US)' },
  ]

  const runTest = async (ip?: string, ips?: string) => {
    setLoading(true)
    setError(null)
    setResults(null)

    try {
      let url = '/api/test-store-finder'
      const params = new URLSearchParams()
      
      if (ips && ips.trim()) {
        params.append('testIps', ips.trim())
      } else if (ip && ip.trim()) {
        params.append('ip', ip.trim())
      }
      
      if (params.toString()) {
        url += '?' + params.toString()
      }

      const response = await fetch(url)
      const data = await response.json()

      if (data.success) {
        setResults(data.testResults)
      } else {
        setError(data.message || 'Test failed')
        setResults(data.testResults)
      }
    } catch (err: any) {
      setError(err.message || 'Failed to run test')
    } finally {
      setLoading(false)
    }
  }

  const testWithMyIp = () => {
    runTest()
  }

  const testWithSingleIp = () => {
    if (!testIp.trim()) {
      setError('Please enter an IP address')
      return
    }
    runTest(testIp.trim())
  }

  const testWithMultipleIps = () => {
    if (!testIps.trim()) {
      setError('Please enter IP addresses (comma-separated)')
      return
    }
    runTest(undefined, testIps.trim())
  }

  const autoTest = () => {
    const ipsToTest = predefinedTestIps.map(item => item.ip).join(',')
    runTest(undefined, ipsToTest)
    setAutoTested(true)
  }

  // Auto-test user's IP on page load
  useEffect(() => {
    if (!autoTested && !loading && !results) {
      // First test the user's own IP
      testWithMyIp()
      setAutoTested(true)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  return (
    <div className="min-h-screen bg-[#050505] py-8">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 max-w-4xl">
        {/* Header */}
        <div className="luxury-card p-6 mb-6">
          <h1 className="text-3xl font-semibold text-white mb-2" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
            Store Finder Test
          </h1>
          <p className="text-white/60 mb-6" style={{ fontFamily: 'Inter, sans-serif' }}>
            Automatically testing your IP address. You can also test multiple IPs from different locations.
          </p>
          
          {/* Auto Test Status */}
          {loading && !results && (
            <div className="bg-mind-violet/20 border border-mind-violet/30 rounded-lg p-4 mb-4">
              <div className="flex items-center gap-3">
                <div className="inline-block animate-spin rounded-full h-5 w-5 border-b-2 border-mind-violet"></div>
                <p className="text-sm text-white/80">
                  Automatically testing your IP address and detecting your location...
                </p>
              </div>
            </div>
          )}

          {/* Test Options */}
          <div className="space-y-4">
            {/* Test with your IP - Auto runs on load */}
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Your IP Address (Automatically tested on page load)
                </label>
                <button
                  onClick={testWithMyIp}
                  disabled={loading}
                  className="w-full px-6 py-3 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                >
                  {loading ? 'Testing Your IP...' : '🔄 Test My IP Again'}
                </button>
                <p className="text-xs text-white/40 mt-2">
                  Your IP address is automatically detected and tested when you visit this page
                </p>
              </div>
            </div>

            {/* Auto Test Multiple IPs */}
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Test Multiple IPs from Different Locations
                </label>
                <button
                  onClick={autoTest}
                  disabled={loading}
                  className="w-full px-6 py-3 bg-mind-violet-light hover:bg-mind-violet text-white rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed font-semibold"
                >
                  {loading ? 'Testing...' : `🌍 Test ${predefinedTestIps.length} IPs from Different Locations`}
                </button>
                <p className="text-xs text-white/40 mt-2">
                  Test IPs from: {predefinedTestIps.map(item => item.location).join(', ')}
                </p>
              </div>
            </div>

            {/* Test with single IP */}
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Test with a specific IP address
                </label>
                <input
                  type="text"
                  value={testIp}
                  onChange={(e) => setTestIp(e.target.value)}
                  placeholder="e.g., 8.8.8.8 (Google DNS)"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl focus:ring-2 focus:ring-mind-violet focus:border-transparent text-white placeholder:text-white/40"
                  disabled={loading}
                />
              </div>
              <button
                onClick={testWithSingleIp}
                disabled={loading || !testIp.trim()}
                className="px-6 py-3 bg-mind-violet hover:bg-mind-violet-dark text-white rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap font-semibold"
              >
                Test IP
              </button>
            </div>

            {/* Test with multiple IPs */}
            <div className="flex gap-4 items-end">
              <div className="flex-1">
                <label className="block text-sm font-medium text-white/80 mb-2">
                  Test with multiple IPs (comma-separated)
                </label>
                <input
                  type="text"
                  value={testIps}
                  onChange={(e) => setTestIps(e.target.value)}
                  placeholder="e.g., 8.8.8.8, 1.1.1.1, 208.67.222.222"
                  className="w-full px-4 py-3 bg-white/5 border border-white/20 rounded-xl focus:ring-2 focus:ring-mind-violet focus:border-transparent text-white placeholder:text-white/40"
                  disabled={loading}
                />
                <p className="text-xs text-white/40 mt-1">
                  Example IPs: 8.8.8.8 (US), 1.1.1.1 (Australia), 208.67.222.222 (US)
                </p>
              </div>
              <button
                onClick={testWithMultipleIps}
                disabled={loading || !testIps.trim()}
                className="px-6 py-3 bg-mind-violet-light hover:bg-mind-violet text-white rounded-xl transition-colors disabled:opacity-50 disabled:cursor-not-allowed whitespace-nowrap font-semibold"
              >
                Test IPs
              </button>
            </div>
          </div>
        </div>

        {/* Loading State */}
        {loading && (
          <div className="luxury-card p-8 text-center">
            <div className="inline-block animate-spin rounded-full h-12 w-12 border-b-2 border-mind-violet mb-4"></div>
            <p className="text-white/60">Running tests...</p>
          </div>
        )}

        {/* Error State */}
        {error && (
          <div className="bg-red-400/20 border border-red-400/30 rounded-xl p-6 mb-6">
            <h3 className="text-lg font-semibold text-red-300 mb-2">Error</h3>
            <p className="text-red-300/80">{error}</p>
          </div>
        )}

        {/* Results */}
        {results && (
          <div className="space-y-6">
            {/* Summary */}
            <div className={`luxury-card p-6 ${
              results.summary?.overallStatus === 'success' 
                ? 'border-green-500/30' 
                : 'border-yellow-500/30'
            }`}>
              <h2 className="text-xl font-semibold text-white mb-4" style={{ fontFamily: 'Cormorant Garamond, serif' }}>
                Test Summary
              </h2>
              <div className="mb-4">
                <p className="text-sm text-white/60 mb-2">
                  <strong>Tested IPs:</strong> {results.testedIps?.join(', ') || 'Your IP'}
                </p>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <div className="text-2xl font-bold text-white">
                    {results.summary?.successfulIps || results.summary?.successfulSteps || 0}
                  </div>
                  <div className="text-sm text-white/60">
                    {results.ipResults ? 'Successful IPs' : 'Successful Steps'}
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">
                    {results.summary?.failedIps || results.summary?.failedSteps || 0}
                  </div>
                  <div className="text-sm text-white/60">
                    {results.ipResults ? 'Failed IPs' : 'Failed Steps'}
                  </div>
                </div>
                <div>
                  <div className="text-2xl font-bold text-white">
                    {results.summary?.totalIps || results.summary?.totalSteps || 0}
                  </div>
                  <div className="text-sm text-white/60">
                    {results.ipResults ? 'Total IPs' : 'Total Steps'}
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                  results.summary?.overallStatus === 'success'
                    ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                    : 'bg-yellow-500/20 text-yellow-300 border border-yellow-500/30'
                }`}>
                  {results.summary?.overallStatus === 'success' ? '✅ All Tests Passed' : '⚠️ Some Tests Failed'}
                </span>
              </div>
            </div>

            {/* IP Results - Show results for each IP */}
            {results.ipResults && results.ipResults.length > 0 && (
              <div className="space-y-6">
                {results.ipResults.map((ipResult: any, ipIndex: number) => (
                  <div key={ipIndex} className="luxury-card p-6">
                    <h3 className="text-xl font-semibold text-white mb-4 border-b border-white/10 pb-2">
                      IP Address: {ipResult.ip}
                    </h3>
                    
                    {/* Data Source Indicator */}
                    {ipResult.steps?.find((s: any) => s.name === 'Location Detection' && s.status === 'success')?.data?.isLocalhost && (
                      <div className="bg-yellow-500/20 border border-yellow-500/30 rounded-lg p-3 mb-4">
                        <p className="text-xs text-yellow-300">
                          ⚠️ <strong>Note:</strong> This IP appears to be localhost/private. Using default location for testing. For real geolocation, test with a public IP address.
                        </p>
                      </div>
                    )}
                    {ipResult.steps?.find((s: any) => s.name === 'Location Detection' && s.status === 'success')?.data?.isRealData === false && (
                      <div className="bg-blue-500/20 border border-blue-500/30 rounded-lg p-3 mb-4">
                        <p className="text-xs text-blue-300">
                          ℹ️ <strong>Info:</strong> Using fallback location data. Real geolocation APIs may be unavailable or rate-limited.
                        </p>
                      </div>
                    )}
                    {ipResult.steps?.find((s: any) => s.name === 'Location Detection' && s.status === 'success')?.data?.isRealData === true && (
                      <div className="bg-green-500/20 border border-green-500/30 rounded-lg p-3 mb-4">
                        <p className="text-xs text-green-300">
                          ✅ <strong>Real Data:</strong> Location detected using IP geolocation APIs.
                        </p>
                      </div>
                    )}

                    {/* Steps for this IP */}
                    {ipResult.steps?.map((step: any, stepIndex: number) => (
                      <div key={stepIndex} className="mb-4 last:mb-0">
                        <div className="flex items-center justify-between mb-2">
                          <h4 className="text-base font-medium text-white">
                            Step {step.step}: {step.name}
                          </h4>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                            step.status === 'success'
                              ? 'bg-green-500/20 text-green-300 border border-green-500/30'
                              : 'bg-red-500/20 text-red-300 border border-red-500/30'
                          }`}>
                            {step.status === 'success' ? '✅' : '❌'}
                          </span>
                        </div>

                        {step.status === 'success' && step.data && (
                          <div className="bg-white/5 rounded-lg p-3 ml-4 border border-white/10">
                            <pre className="text-xs text-white/60 overflow-x-auto">
                              {JSON.stringify(step.data, null, 2)}
                            </pre>
                          </div>
                        )}

                        {step.status === 'error' && step.error && (
                          <div className="bg-red-500/20 border border-red-500/30 rounded-lg p-3 ml-4">
                            <p className="text-xs text-red-300">{step.error}</p>
                          </div>
                        )}
                      </div>
                    ))}
                    
                    {/* Summary for this IP */}
                    {ipResult.summary && (
                      <div className="mt-4 pt-4 border-t border-white/10">
                        <p className="text-sm text-white/60">
                          <strong>Status:</strong> {ipResult.summary.overallStatus === 'success' ? '✅ Success' : '⚠️ Partial'} 
                          ({ipResult.summary.successfulSteps}/{ipResult.summary.totalSteps} steps passed)
                        </p>
                      </div>
                    )}

                    {/* Store Details for this IP */}
                    {(() => {
                      const storeFinderStep = ipResult.steps?.find((s: any) => s.name === 'Store Finder' && s.status === 'success')
                      const productStep = ipResult.steps?.find((s: any) => s.name === 'Product Filtering' && s.status === 'success')
                      
                      if (!storeFinderStep) return null
                      
                      return (
                        <div className="mt-6 pt-6 border-t border-white/10">
                          <h4 className="text-lg font-semibold text-white mb-4">
                            Store Details
                          </h4>
                          {storeFinderStep?.data?.nearestStore && (
                            <div className="space-y-4">
                              <div>
                                <h5 className="font-medium text-white/80 mb-2">Store Information</h5>
                                <div className="bg-white/5 rounded-lg p-4 border border-white/10">
                                  <p className="text-sm text-white/60">
                                    <strong>Name:</strong> {storeFinderStep.data.nearestStore.store?.name}
                                  </p>
                                  <p className="text-sm text-white/60">
                                    <strong>Address:</strong> {storeFinderStep.data.nearestStore.store?.address}
                                  </p>
                                  <p className="text-sm text-white/60">
                                    <strong>City:</strong> {storeFinderStep.data.nearestStore.store?.city}
                                  </p>
                                  <p className="text-sm text-white/60">
                                    <strong>Country:</strong> {storeFinderStep.data.nearestStore.store?.country}
                                  </p>
                                  <p className="text-sm text-white/60">
                                    <strong>Distance:</strong> {storeFinderStep.data.nearestStore.store?.distanceKm} km ({storeFinderStep.data.nearestStore.store?.distanceMiles} miles)
                                  </p>
                                  <p className="text-sm text-white/60">
                                    <strong>Retailer:</strong> {storeFinderStep.data.storeRetailer || 'Not detected'}
                                  </p>
                                </div>
                              </div>
                              <div>
                                <h5 className="font-medium text-gray-900 mb-2">Detected Location</h5>
                                <div className="bg-gray-50 rounded-lg p-4">
                                  <p className="text-sm text-gray-700">
                                    <strong>IP:</strong> {storeFinderStep.data.nearestStore.userLocation?.ip}
                                  </p>
                                  <p className="text-sm text-gray-700">
                                    <strong>City:</strong> {storeFinderStep.data.nearestStore.userLocation?.city}
                                  </p>
                                  <p className="text-sm text-gray-700">
                                    <strong>Country:</strong> {storeFinderStep.data.nearestStore.userLocation?.country}
                                  </p>
                                  <p className="text-sm text-gray-700">
                                    <strong>Coordinates:</strong> {storeFinderStep.data.nearestStore.userLocation?.latitude?.toFixed(4)}, {storeFinderStep.data.nearestStore.userLocation?.longitude?.toFixed(4)}
                                  </p>
                                </div>
                              </div>
                              {productStep?.data && (
                                <div>
                                  <h5 className="font-medium text-gray-900 mb-2">Filtered Products</h5>
                                  <div className="bg-gray-50 rounded-lg p-4">
                                    <p className="text-sm text-gray-700 mb-2">
                                      <strong>Total Products:</strong> {productStep.data.totalProducts}
                                    </p>
                                    <p className="text-sm text-gray-700 mb-2">
                                      <strong>Retailers:</strong> {productStep.data.retailers?.join(', ')}
                                    </p>
                                    <div className="mt-2 space-y-1">
                                      {productStep.data.products?.slice(0, 5).map((product: any, idx: number) => (
                                        <p key={idx} className="text-xs text-gray-600">
                                          • {product.name} by {product.brand} - ${product.price} ({product.retailer})
                                        </p>
                                      ))}
                                    </div>
                                  </div>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      )
                    })()}
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}

