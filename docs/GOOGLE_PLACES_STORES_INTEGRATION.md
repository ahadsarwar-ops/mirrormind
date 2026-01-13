# Google Places API Integration for Nearby Stores

## Overview

The nearby stores feature now uses **Google Places API** to find real, nearby stores related to product recommendations. Instead of using hardcoded store locations, the system dynamically searches for skincare, beauty, and cosmetics stores near the user's location.

## How It Works

1. **User Location Detection**: The system detects the user's location from their IP address
2. **Product Recommendations**: Fetches product recommendations from the backend
3. **Store Search**: Uses Google Places API to search for nearby stores based on product-related keywords:
   - "skincare"
   - "beauty store"
   - "cosmetics"
   - Additional keywords based on product categories (serum, moisturizer, sunscreen, etc.)
4. **Store Selection**: Returns the nearest store found via Google Places API
5. **Fallback**: If Google Places API fails or no stores are found, falls back to hardcoded store database

## Setup

### 1. Get Google Places API Key

1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Create a new project or select existing
3. Enable **Places API**:
   - Go to: https://console.cloud.google.com/apis/library
   - Search for "Places API"
   - Click "Enable"
4. Create API Key:
   - Go to: https://console.cloud.google.com/apis/credentials
   - Click "Create Credentials" → "API Key"
   - Copy your API key

### 2. Add to Environment Variables

Add to your `.env.local` file:

```env
GOOGLE_PLACES_API_KEY=your_api_key_here
```

**OR** if you already have a Google Maps API key:

```env
NEXT_PUBLIC_GOOGLE_MAPS_API_KEY=your_api_key_here
```

The system will check both variable names.

### 3. Restart Servers

After adding the API key:

```bash
# Stop all servers (Ctrl+C)
# Restart frontend
npm run dev

# Restart backend (in separate terminal)
cd backend
npm run dev
```

## Features

✅ **Real Store Data**: Uses actual store information from Google Places  
✅ **Product-Related Search**: Searches for stores that sell skincare/beauty products  
✅ **Distance Calculation**: Shows distance from user to store  
✅ **Store Details**: Includes rating, phone, website, opening hours  
✅ **Store Photos**: Displays actual photos from Google Places  
✅ **Fallback Support**: Falls back to hardcoded stores if API fails  

## API Response Structure

The API returns store information including:

- **Name**: Store name from Google Places
- **Address**: Full formatted address
- **Location**: Latitude/longitude coordinates
- **Distance**: Distance from user in km and miles
- **Rating**: Google rating (if available)
- **Rating Count**: Number of reviews
- **Is Open**: Current opening status
- **Website**: Store website URL
- **Phone**: Store phone number
- **Image**: Store photo from Google Places
- **Place ID**: Google Places ID for additional queries

## Search Parameters

- **Radius**: 10km (10,000 meters) search radius
- **Keywords**: Based on product categories and default keywords
- **Type**: "store" (Google Places type filter)
- **Limit**: Top 10 nearest stores

## Pricing

Google Places API pricing:
- **Free Tier**: $200 credit per month
- **Nearby Search**: $32 per 1,000 requests
- **Place Details**: $17 per 1,000 requests
- **Place Photos**: $7 per 1,000 requests

With $200 free credit, you can make approximately:
- ~6,000 nearby searches
- ~11,000 place details requests
- ~28,000 photo requests

**Most use cases will stay within the free tier.**

## Troubleshooting

### "No stores found"

1. Check that Google Places API is enabled in Google Cloud Console
2. Verify your API key is correct in `.env.local`
3. Check API key restrictions (make sure Places API is allowed)
4. Verify your Google Cloud billing is set up (free tier should work)

### "API key invalid"

1. Verify the key in `.env.local` is correct
2. Make sure there are no extra spaces or quotes
3. Restart servers after adding the key
4. Check API key restrictions in Google Cloud Console

### "Quota exceeded"

- You've used your free $200 credit
- Wait for next month, or upgrade your Google Cloud plan
- Consider implementing caching to reduce API calls

### Falls back to hardcoded stores

- Google Places API might be unavailable
- No stores found in the search radius
- API key might be invalid or restricted
- Check console logs for specific error messages

## Code Structure

### Files Modified

1. **`lib/google-places.ts`** (NEW)
   - `searchNearbyStores()`: Main function to search for nearby stores
   - `getProductKeywords()`: Generates search keywords from products
   - `getPlaceDetails()`: Fetches detailed store information

2. **`app/api/nearby-stores/route.ts`** (MODIFIED)
   - Updated to use Google Places API instead of hardcoded stores
   - Falls back to hardcoded stores if API fails
   - Uses product keywords for store search

## Example Usage

```typescript
import { searchNearbyStores, getProductKeywords } from '@/lib/google-places'

// Search for nearby stores
const stores = await searchNearbyStores(
  40.7128,  // latitude
  -74.0060, // longitude
  10000,    // radius in meters
  ['skincare', 'beauty store', 'cosmetics']
)

// Get keywords from products
const keywords = getProductKeywords([
  { category: 'Serum', brand: 'The Ordinary' },
  { category: 'Moisturizer', brand: 'CeraVe' }
])
```

## Next Steps

1. ✅ Add Google Places API key to `.env.local`
2. ✅ Restart servers
3. ✅ Test the `/api/nearby-stores` endpoint
4. ✅ Verify stores are found near your location
5. ✅ Check store details (rating, website, etc.)

## Notes

- The system will automatically use Google Places API if the key is available
- If no API key is found, it falls back to hardcoded stores
- Store search is optimized for skincare/beauty products
- Results are sorted by distance (nearest first)
- Duplicate stores are automatically removed

