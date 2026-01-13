# Where Mock Data Comes From - Complete Explanation

## Overview

Mock data comes from **3 different places** in your codebase, depending on the situation. Let me show you exactly where each one is defined and when it's used.

---

## Source 1: Localhost Mock Data (Development)

### Location: `app/api/location/route.ts` (Lines 48-67)

### Code:
```typescript
// Only return mock data if it's localhost AND no test IP was explicitly provided
if (isLocalhost && !testIp) {
  // Return default location for development
  return NextResponse.json({
    success: true,
    ip: clientIp,
    location: {
      city: 'New York',              // ← HARDCODED HERE
      region: 'New York',             // ← HARDCODED HERE
      country: 'United States',      // ← HARDCODED HERE
      countryCode: 'US',             // ← HARDCODED HERE
      latitude: 40.7128,             // ← HARDCODED HERE
      longitude: -74.0060,           // ← HARDCODED HERE
      timezone: 'America/New_York'   // ← HARDCODED HERE
    },
    isLocalhost: true,
    isRealData: false,               // ← MARKED AS FAKE
    isFallback: true,                // ← MARKED AS FALLBACK
    note: 'Using default location for localhost. Provide ?ip=YOUR_IP to test with a real IP.'
  })
}
```

### When It's Used:
- **Condition:** IP is `127.0.0.1` (localhost) AND no test IP provided
- **Purpose:** Development/testing without real IP
- **Returns:** Hardcoded New York location
- **File:** `app/api/location/route.ts`
- **Lines:** 48-67

### Why It Exists:
- Localhost doesn't have a real location
- Developers need to test without real IPs
- Prevents unnecessary API calls during development

---

## Source 2: API Failure Fallback Mock Data

### Location: `app/api/location/route.ts` (Lines 133-147)

### Code:
```typescript
// Final fallback: return default location if all APIs failed
// Always provide fallback data, but mark it as fallback
if (!locationData) {
  // Use fallback location data, but mark it as not real
  locationData = {
    city: 'New York',              // ← HARDCODED HERE
    region: 'New York',             // ← HARDCODED HERE
    country: 'United States',      // ← HARDCODED HERE
    countryCode: 'US',             // ← HARDCODED HERE
    latitude: 40.7128,             // ← HARDCODED HERE
    longitude: -74.0060,           // ← HARDCODED HERE
    timezone: 'America/New_York',  // ← HARDCODED HERE
    postal: null
  }
}
```

### When It's Used:
- **Condition:** Both geolocation APIs (`ipapi.co` and `ipinfo.io`) fail
- **Purpose:** Graceful degradation - always provide a result
- **Returns:** Hardcoded New York location
- **File:** `app/api/location/route.ts`
- **Lines:** 133-147

### Why It Exists:
- APIs can fail (timeout, network error, rate limit)
- System should never crash or return null
- Always provides a fallback location

### Flow:
```
1. Try ipapi.co → FAILS
2. Try ipinfo.io → FAILS
3. Use fallback mock data → SUCCESS
```

---

## Source 3: Error Handler Mock Data

### Location: `app/api/location/route.ts` (Lines 171-189)

### Code:
```typescript
} catch (error: any) {
  console.error('Location detection error:', error)
  
  // Return error response
  return NextResponse.json({
    success: false,
    error: 'Failed to detect location',
    message: error.message || 'Unknown error occurred',
    // Provide default fallback location
    location: {
      city: 'New York',              // ← HARDCODED HERE
      region: 'New York',             // ← HARDCODED HERE
      country: 'United States',      // ← HARDCODED HERE
      countryCode: 'US',             // ← HARDCODED HERE
      latitude: 40.7128,             // ← HARDCODED HERE
      longitude: -74.0060,           // ← HARDCODED HERE
      timezone: 'America/New_York'   // ← HARDCODED HERE
    }
  }, { status: 500 })
}
```

### When It's Used:
- **Condition:** Unexpected error occurs (exception thrown)
- **Purpose:** Error handling - provide fallback even on errors
- **Returns:** Hardcoded New York location
- **File:** `app/api/location/route.ts`
- **Lines:** 171-189

### Why It Exists:
- Catches unexpected errors
- Prevents system crashes
- Always provides a response

---

## Source 4: Default User Location (in nearby-stores)

### Location: `app/api/nearby-stores/route.ts` (Lines 250-270)

### Code:
```typescript
// Step 1: Get user's location from IP
// Default fallback location (New York) if location detection fails
let userLocation = {
  ip: '127.0.0.1',
  city: 'New York',              // ← HARDCODED HERE
  country: 'United States',      // ← HARDCODED HERE
  latitude: 40.7128,             // ← HARDCODED HERE
  longitude: -74.0060            // ← HARDCODED HERE
}
```

### When It's Used:
- **Condition:** Before calling location API (initial default)
- **Purpose:** Default value before location is detected
- **Returns:** Hardcoded New York location
- **File:** `app/api/nearby-stores/route.ts`
- **Lines:** 250-270

### Why It Exists:
- Provides initial default value
- Gets overwritten if location API succeeds
- Ensures variable always has a value

---

## Complete Flow: Where Mock Data Comes From

### Scenario 1: Localhost Request

```
User Request (localhost)
    ↓
IP = 127.0.0.1
    ↓
Check: isLocalhost = true
    ↓
┌─────────────────────────────────────┐
│ Source 1: Localhost Mock Data      │
│ File: app/api/location/route.ts     │
│ Lines: 48-67                        │
│                                      │
│ Returns:                            │
│ - city: 'New York'                  │
│ - latitude: 40.7128                 │
│ - longitude: -74.0060              │
│ - isRealData: false                 │
└─────────────────────────────────────┘
```

### Scenario 2: API Failure

```
User Request (public IP)
    ↓
IP = 39.53.1.1
    ↓
Try ipapi.co → FAILS
    ↓
Try ipinfo.io → FAILS
    ↓
locationData = null
    ↓
┌─────────────────────────────────────┐
│ Source 2: API Failure Fallback     │
│ File: app/api/location/route.ts     │
│ Lines: 133-147                       │
│                                      │
│ Returns:                            │
│ - city: 'New York'                  │
│ - latitude: 40.7128                 │
│ - longitude: -74.0060              │
│ - isRealData: false                 │
└─────────────────────────────────────┘
```

### Scenario 3: Unexpected Error

```
User Request
    ↓
Exception Thrown
    ↓
catch (error)
    ↓
┌─────────────────────────────────────┐
│ Source 3: Error Handler Mock Data  │
│ File: app/api/location/route.ts     │
│ Lines: 171-189                      │
│                                      │
│ Returns:                            │
│ - city: 'New York'                  │
│ - latitude: 40.7128                 │
│ - longitude: -74.0060              │
│ - success: false                    │
└─────────────────────────────────────┘
```

### Scenario 4: Initial Default (nearby-stores)

```
nearby-stores API Called
    ↓
Initialize userLocation variable
    ↓
┌─────────────────────────────────────┐
│ Source 4: Default User Location  │
│ File: app/api/nearby-stores/route.ts│
│ Lines: 250-270                      │
│                                      │
│ Sets:                               │
│ - city: 'New York'                  │
│ - latitude: 40.7128                 │
│ - longitude: -74.0060              │
│                                      │
│ (Gets overwritten if API succeeds)  │
└─────────────────────────────────────┘
```

---

## All Mock Data Values

### The Values Used Everywhere:

```typescript
{
  city: 'New York',
  region: 'New York',
  country: 'United States',
  countryCode: 'US',
  latitude: 40.7128,
  longitude: -74.0060,
  timezone: 'America/New_York'
}
```

### Why New York?

- **Central location** - Good default for global users
- **Well-known city** - Easy to recognize as fallback
- **Standard coordinates** - Common default in geolocation systems
- **No special meaning** - Just a neutral default value

---

## Code Locations Summary

| Source | File | Lines | When Used |
|--------|------|-------|-----------|
| **Localhost Mock** | `app/api/location/route.ts` | 48-67 | IP is localhost |
| **API Failure Fallback** | `app/api/location/route.ts` | 133-147 | APIs fail |
| **Error Handler** | `app/api/location/route.ts` | 171-189 | Exception thrown |
| **Default Location** | `app/api/nearby-stores/route.ts` | 250-270 | Initial default |

---

## How to Find Mock Data in Code

### Search Pattern:
```bash
# Search for mock data values
grep -r "New York" app/api/
grep -r "40.7128" app/api/
grep -r "-74.0060" app/api/
```

### All Occurrences:

1. **`app/api/location/route.ts:55`** - Localhost mock
2. **`app/api/location/route.ts:138`** - API failure fallback
3. **`app/api/location/route.ts:180`** - Error handler
4. **`app/api/nearby-stores/route.ts:253`** - Default location

---

## Visual Map of Mock Data Flow

```
┌─────────────────────────────────────────────────────────┐
│              User Makes Request                        │
└─────────────────────────────────────────────────────────┘
                        │
                        ▼
        ┌───────────────────────────┐
        │  Extract IP Address       │
        └───────────────────────────┘
                        │
        ┌───────────────┴───────────────┐
        │                               │
        ▼                               ▼
┌───────────────┐            ┌──────────────────┐
│ Localhost?    │            │ Public IP?        │
│ 127.0.0.1     │            │ 39.53.1.1        │
└───────────────┘            └──────────────────┘
        │                               │
        │                               │
        ▼                               ▼
┌──────────────────────┐    ┌──────────────────────────┐
│ SOURCE 1:            │    │ Call Geolocation APIs    │
│ Localhost Mock       │    │ - ipapi.co               │
│ (Lines 48-67)        │    │ - ipinfo.io              │
│                      │    └──────────────────────────┘
│ Returns:             │                │
│ - New York          │                │
│ - 40.7128, -74.0060 │                │
│ - isRealData: false │                │
└──────────────────────┘                │
                                        │
                        ┌───────────────┴───────────────┐
                        │                               │
                        ▼                               ▼
                ┌───────────────┐            ┌──────────────────┐
                │ API Success?  │            │ API Failed?      │
                └───────────────┘            └──────────────────┘
                        │                               │
                        │                               │
                        ▼                               ▼
                ┌───────────────┐            ┌──────────────────┐
                │ Real Data      │            │ SOURCE 2:        │
                │ from API       │            │ API Failure      │
                │                │            │ Fallback         │
                │ Returns:       │            │ (Lines 133-147)  │
                │ - Lahore       │            │                  │
                │ - 31.558, etc │            │ Returns:        │
                │ - isRealData:  │            │ - New York      │
                │   true         │            │ - 40.7128, etc  │
                └───────────────┘            │ - isRealData:   │
                                             │   false         │
                                             └──────────────────┘
```

---

## Summary

### Mock Data Comes From:

1. **`app/api/location/route.ts` (Lines 48-67)**
   - Localhost detection
   - Returns hardcoded New York

2. **`app/api/location/route.ts` (Lines 133-147)**
   - API failure fallback
   - Returns hardcoded New York

3. **`app/api/location/route.ts` (Lines 171-189)**
   - Error handler
   - Returns hardcoded New York

4. **`app/api/nearby-stores/route.ts` (Lines 250-270)**
   - Initial default value
   - Gets overwritten if API succeeds

### All Mock Data Uses Same Values:

```typescript
{
  city: 'New York',
  latitude: 40.7128,
  longitude: -74.0060,
  country: 'United States'
}
```

### Why Multiple Sources?

- **Different scenarios** need different handling
- **Graceful degradation** - always provide a result
- **Error handling** - catch all edge cases
- **Development support** - work without real IPs

---

## Conclusion

**Mock data is hardcoded** in 4 places in your codebase, all using the same New York coordinates. It's used as:
- Development fallback (localhost)
- API failure fallback
- Error handler fallback
- Initial default value

All mock data is **clearly marked** with `isRealData: false` so you can always tell when it's being used!

