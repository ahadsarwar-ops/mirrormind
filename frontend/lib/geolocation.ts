/**
 * Browser Geolocation Utilities
 * Provides functions to get user's real-time location using browser geolocation API
 */

export interface GeolocationPosition {
  latitude: number
  longitude: number
  accuracy?: number
}

export interface GeolocationError {
  code: number
  message: string
}

/**
 * Get user's current location using browser geolocation API
 * @param options - Geolocation options (timeout, enableHighAccuracy, maximumAge)
 * @returns Promise with user's coordinates
 */
export function getCurrentPosition(
  options?: PositionOptions
): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!navigator.geolocation) {
      reject({
        code: 0,
        message: 'Geolocation is not supported by this browser'
      })
      return
    }

    const defaultOptions: PositionOptions = {
      enableHighAccuracy: true,
      timeout: 10000, // 10 seconds
      maximumAge: 60000, // 1 minute cache
      ...options
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        resolve({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        })
      },
      (error) => {
        let errorMessage = 'Unknown error occurred'
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location permission denied. Please allow location access or select a city manually.'
            break
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable.'
            break
          case error.TIMEOUT:
            errorMessage = 'Location request timed out. Please try again.'
            break
          default:
            errorMessage = error.message || 'Failed to get location'
        }

        reject({
          code: error.code,
          message: errorMessage
        })
      },
      defaultOptions
    )
  })
}

/**
 * Check if geolocation is supported by the browser
 */
export function isGeolocationSupported(): boolean {
  return typeof navigator !== 'undefined' && 'geolocation' in navigator
}

/**
 * Check if location permission has been granted/denied
 * Note: This is an async check that may prompt the user
 */
export async function checkLocationPermission(): Promise<'granted' | 'denied' | 'prompt'> {
  if (!isGeolocationSupported()) {
    return 'denied'
  }

  // Check if Permissions API is available
  if ('permissions' in navigator) {
    try {
      const result = await navigator.permissions.query({ name: 'geolocation' as PermissionName })
      return result.state as 'granted' | 'denied' | 'prompt'
    } catch (error) {
      // Permissions API not fully supported, return 'prompt' to allow trying
      return 'prompt'
    }
  }

  // If Permissions API is not available, return 'prompt' to allow trying
  return 'prompt'
}

