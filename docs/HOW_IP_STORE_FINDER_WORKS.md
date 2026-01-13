# How IP Address is Used to Find Nearest Store

## Overview
Your project uses the user's IP address to automatically detect their location and find the nearest skincare store. This works globally for users from any country.

## Complete Flow

### Step 1: Extract IP Address
**File:** `app/api/nearby-stores/route.ts` (lines 325-387)

The system extracts the IP address from multiple sources (in priority order):

1. **Query Parameter** (`?ip=...`) - For testing
2. **x-forwarded-for** header - Most common proxy header
3. **cf-connecting-ip** header - Cloudflare header
4. **x-real-ip** header - Nginx/other proxy header
5. **x-client-ip** header - Alternative header
6. **External Service** - If no IP found, calls `https://api.ipify.org?format=json`

```typescript
// From app/api/nearby-stores/route.ts
const forwardedFor = request.headers.get('x-forwarded-for')
const realIp = request.headers.get('x-real-ip')
const cfConnectingIp = request.headers.get('cf-connecting-ip')
const xClientIp = request.headers.get('x-client-ip')
const testIp = request.nextUrl.searchParams.get('ip')
```

### Step 2: Get Location from IP
**File:** `app/api/location/route.ts`

Once the IP is detected, it's sent to the location API which:

1. **Tries ipapi.co first** (free tier: 1000 requests/day)
   - URL: `https://ipapi.co/{IP}/json/`
   - Returns: city, country, latitude, longitude

2. **Falls back to ipinfo.io** (free tier: 50,000 requests/month)
   - URL: `https://ipinfo.io/{IP}/json`
   - Returns: city, country, coordinates

3. **Returns default location** if both fail (New York, USA)

```typescript
// From app/api/location/route.ts
const ipapiResponse = await fetch(`https://ipapi.co/${clientIp}/json/`)
// OR
const ipinfoResponse = await fetch(`https://ipinfo.io/${clientIp}/json`)
```

### Step 3: Calculate Distance to All Stores
**File:** `app/api/nearby-stores/route.ts` (lines 499-519)

The system calculates the distance from the user's location to each store using the **Haversine formula**:

```typescript
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371 // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180)
  const dLon = (lon2 - lon1) * (Math.PI / 180)
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) *
      Math.cos(lat2 * (Math.PI / 180)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2)
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))
  return R * c // Distance in kilometers
}
```

### Step 4: Find Nearest Store
**File:** `app/api/nearby-stores/route.ts` (lines 499-519)

The system loops through all stores in the database and finds the one with the minimum distance:

```typescript
let nearestStore = SKINCARE_STORES[0]
let minDistance = calculateDistance(
  userLocation.latitude,
  userLocation.longitude,
  nearestStore.latitude,
  nearestStore.longitude
)

for (const store of SKINCARE_STORES.slice(1)) {
  const distance = calculateDistance(
    userLocation.latitude,
    userLocation.longitude,
    store.latitude,
    store.longitude
  )
  if (distance < minDistance) {
    minDistance = distance
    nearestStore = store
  }
}
```

### Step 5: Filter Products by Location
**File:** `app/api/nearby-stores/route.ts` (lines 651-702)

The system also filters products based on the user's country:
- **Pakistani users** see products from: Daraz.pk, Shophive.com, Symbios.pk, Naheed.pk
- **International users** see products from: Sephora, Ulta, The Body Shop, etc.

## Store Database

**File:** `app/api/nearby-stores/route.ts` (lines 118-168)

The system has a database of stores from major cities worldwide:
- New York, Los Angeles (USA)
- London (UK)
- Paris (France)
- Tokyo (Japan)
- Sydney (Australia)
- Toronto (Canada)
- Dubai (UAE)
- Mumbai (India)
- Singapore
- Berlin (Germany)
- São Paulo (Brazil)
- Mexico City (Mexico)
- **Karachi, Lahore, Islamabad (Pakistan)** - Online stores

## Example Flow

1. **User visits website** from Pakistan (IP: 103.xxx.xxx.xxx)
2. **System extracts IP** from `x-forwarded-for` header
3. **Calls location API**: `GET /api/location?ip=103.xxx.xxx.xxx`
4. **Location API calls ipapi.co**: `https://ipapi.co/103.xxx.xxx.xxx/json/`
5. **Gets location**: `{ city: "Karachi", country: "Pakistan", lat: 24.8607, lon: 67.0011 }`
6. **Calculates distances** to all stores:
   - Daraz.pk Karachi: 0.5 km
   - Shophive.com Karachi: 0.8 km
   - Sephora Dubai: 1200 km
   - Sephora New York: 12000 km
7. **Finds nearest**: Daraz.pk Karachi (0.5 km)
8. **Filters products**: Shows Pakistani products (Daraz.pk, Shophive.com, etc.)
9. **Returns result**: Nearest store + filtered products

## Key Files

1. **`app/api/nearby-stores/route.ts`** - Main store finder endpoint
2. **`app/api/location/route.ts`** - IP to location conversion
3. **`backend/src/utils/storeFinder.ts`** - Backend store finder utility (similar logic)

## Testing

You can test with a specific IP:
```
GET /api/nearby-stores?ip=103.xxx.xxx.xxx
```

Or test location detection:
```
GET /api/location?ip=103.xxx.xxx.xxx
```

## Notes

- **No API key required** - Uses free geolocation services
- **Works globally** - Supports IPs from any country
- **Automatic fallback** - If geolocation fails, uses default location
- **Privacy-friendly** - Only uses IP for location, doesn't store it
- **Fast response** - Caches location data, uses timeouts to prevent hanging

