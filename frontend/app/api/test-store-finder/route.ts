import { NextRequest, NextResponse } from 'next/server'

/**
 * GET /api/test-store-finder
 * 
 * Test endpoint to verify IP address detection and store finder functionality
 * 
 * Query Parameters:
 * - ip: (optional) Test with a specific IP address instead of your own
 * - testIps: (optional) Comma-separated list of IPs to test multiple addresses
 * 
 * This endpoint shows:
 * - Detected IP address(es)
 * - Location (city, country, coordinates) for each IP
 * - Nearest store found for each IP
 * - Products filtered by store retailer
 */
export async function GET(request: NextRequest) {
  try {
    const searchParams = request.nextUrl.searchParams
    const testIp = searchParams.get('ip') // Single IP to test
    const testIpsParam = searchParams.get('testIps') // Multiple IPs to test (comma-separated)
    
    // Determine which IPs to test
    let ipsToTest: string[] = []
    
    if (testIpsParam) {
      // Test multiple IPs
      ipsToTest = testIpsParam.split(',').map(ip => ip.trim()).filter(ip => ip.length > 0)
    } else if (testIp) {
      // Test single specified IP
      ipsToTest = [testIp]
    } else {
      // Test with current request IP
      const forwardedFor = request.headers.get('x-forwarded-for')
      const realIp = request.headers.get('x-real-ip')
      
      let clientIp = '127.0.0.1'
      if (forwardedFor) {
        clientIp = forwardedFor.split(',')[0].trim()
      } else if (realIp) {
        clientIp = realIp.trim()
      }
      ipsToTest = [clientIp]
    }

    const results: any = {
      timestamp: new Date().toISOString(),
      testedIps: ipsToTest,
      ipResults: []
    }

    // Test each IP address
    for (const testIpAddress of ipsToTest) {
      const ipResult: any = {
        ip: testIpAddress,
        steps: []
      }

      // Step 1: IP Address Info
      const isLocalhost = testIpAddress === '127.0.0.1' || testIpAddress === '::1' || 
                         testIpAddress.startsWith('192.168.') || 
                         testIpAddress.startsWith('10.') || 
                         testIpAddress.startsWith('172.')
      
      ipResult.steps.push({
        step: 1,
        name: 'IP Address Detection',
        status: 'success',
        data: {
          ip: testIpAddress,
          isLocalhost: isLocalhost,
          note: isLocalhost ? 'Localhost/private IP - will use default location' : 'Public IP - will geolocate'
        }
      })

      // Step 2: Get location from IP
      let location = null
      try {
        // Pass the IP as a query parameter to ensure it's used for geolocation
        const locationUrl = new URL(`${request.nextUrl.origin}/api/location`)
        locationUrl.searchParams.set('ip', testIpAddress)
        
        const locationResponse = await fetch(locationUrl.toString(), {
          headers: {
            'x-forwarded-for': testIpAddress,
            'x-real-ip': testIpAddress,
          }
        })
        
        if (locationResponse.ok) {
          const locationData = await locationResponse.json()
          if (locationData.success) {
            location = locationData.location
            ipResult.steps.push({
              step: 2,
              name: 'Location Detection',
              status: 'success',
              data: locationData,
              warning: locationData.isFallback ? 'Using fallback location data - geolocation APIs may be unavailable' : null
            })
          } else {
            // Even if API says failed, try to use fallback location
            ipResult.steps.push({
              step: 2,
              name: 'Location Detection',
              status: 'partial',
              data: {
                success: false,
                error: locationData.error || 'Failed to get location',
                fallbackLocation: {
                  city: 'New York',
                  country: 'United States',
                  latitude: 40.7128,
                  longitude: -74.0060
                }
              },
              error: locationData.error || 'Failed to get location'
            })
          }
        } else {
          // Try to parse error response
          let errorMessage = `API returned status ${locationResponse.status}`
          try {
            const errorData = await locationResponse.json()
            errorMessage = errorData.message || errorData.error || errorMessage
          } catch (e) {
            // Ignore JSON parse errors
          }
          
          ipResult.steps.push({
            step: 2,
            name: 'Location Detection',
            status: 'partial',
            data: {
              success: false,
              error: errorMessage,
              fallbackLocation: {
                city: 'New York',
                country: 'United States',
                latitude: 40.7128,
                longitude: -74.0060
              }
            },
            error: errorMessage
          })
        }
      } catch (error: any) {
        ipResult.steps.push({
          step: 2,
          name: 'Location Detection',
          status: 'error',
          error: error.message || 'Location API failed'
        })
      }

      // Step 3: Get nearest store and products
      try {
        // Pass the IP as a query parameter to ensure it's used for geolocation
        const storesUrl = new URL(`${request.nextUrl.origin}/api/nearby-stores`)
        storesUrl.searchParams.set('ip', testIpAddress)
        
        const storesResponse = await fetch(storesUrl.toString(), {
          headers: {
            'x-forwarded-for': testIpAddress,
            'x-real-ip': testIpAddress,
          }
        })
        
        if (storesResponse.ok) {
          const storesData = await storesResponse.json()
          if (storesData.success) {
            ipResult.steps.push({
              step: 3,
              name: 'Store Finder',
              status: 'success',
              data: {
                nearestStore: storesData.nearestStore,
                productsCount: storesData.products?.length || 0,
                personalized: storesData.personalized,
                storeRetailer: storesData.storeRetailer,
                message: storesData.message
              }
            })
            
            // Add sample products info
            if (storesData.products && storesData.products.length > 0) {
              ipResult.steps.push({
                step: 4,
                name: 'Product Filtering',
                status: 'success',
                data: {
                  totalProducts: storesData.products.length,
                  products: storesData.products.map((p: any) => ({
                    name: p.name,
                    brand: p.brand,
                    retailer: p.retailer,
                    price: p.price
                  })),
                  retailers: Array.from(new Set(storesData.products.map((p: any) => p.retailer)))
                }
              })
            }
          } else {
            ipResult.steps.push({
              step: 3,
              name: 'Store Finder',
              status: 'error',
              error: storesData.error || 'Failed to get stores'
            })
          }
        } else {
          ipResult.steps.push({
            step: 3,
            name: 'Store Finder',
            status: 'error',
            error: `API returned status ${storesResponse.status}`
          })
        }
      } catch (error: any) {
        ipResult.steps.push({
          step: 3,
          name: 'Store Finder',
          status: 'error',
          error: error.message || 'Store finder API failed'
        })
      }

      // Summary for this IP
      const allStepsSuccess = ipResult.steps.every((s: any) => s.status === 'success')
      ipResult.summary = {
        overallStatus: allStepsSuccess ? 'success' : 'partial',
        totalSteps: ipResult.steps.length,
        successfulSteps: ipResult.steps.filter((s: any) => s.status === 'success').length,
        failedSteps: ipResult.steps.filter((s: any) => s.status === 'error').length
      }

      results.ipResults.push(ipResult)
    }

    // Overall summary
    const allIpsSuccess = results.ipResults.every((r: any) => r.summary?.overallStatus === 'success')
    results.summary = {
      overallStatus: allIpsSuccess ? 'success' : 'partial',
      totalIps: results.ipResults.length,
      successfulIps: results.ipResults.filter((r: any) => r.summary?.overallStatus === 'success').length,
      failedIps: results.ipResults.filter((r: any) => r.summary?.overallStatus !== 'success').length
    }

    return NextResponse.json({
      success: results.summary?.overallStatus === 'success',
      testResults: results,
      message: results.summary?.overallStatus === 'success'
        ? `✅ All tests passed for ${results.summary?.successfulIps}/${results.summary?.totalIps} IP(s)!`
        : `⚠️ Some tests failed. ${results.summary?.successfulIps}/${results.summary?.totalIps} IP(s) passed.`
    })

  } catch (error: any) {
    return NextResponse.json({
      success: false,
      error: 'Test failed',
      message: error.message || 'Unknown error occurred',
      details: error.toString()
    }, { status: 500 })
  }
}

