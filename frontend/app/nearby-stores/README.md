# Nearby Stores & Products Feature

This feature automatically detects the user's location based on their IP address and displays nearby skincare stores and recommended products.

## How It Works

### 1. **Location Detection** (`/api/location`)
   - Extracts user's IP address from request headers (`x-forwarded-for` or `x-real-ip`)
   - Uses free geolocation APIs (ipapi.co with ipinfo.io fallback) to get:
     - City and country
     - Latitude and longitude coordinates
     - Timezone information
   - Handles localhost/development with default NYC location

### 2. **Nearby Stores & Products** (`/api/nearby-stores`)
   - Calls backend API to get nearest store and recommended products
   - Falls back to mock data if backend is unavailable
   - Returns personalized recommendations if user is logged in

### 3. **Frontend Page** (`/nearby-stores`)
   - Automatically loads location and stores when page opens
   - Displays:
     - Nearest skincare store with distance
     - User's detected location
     - Recommended skincare products
   - Clean, responsive UI with loading and error states

## Usage

### Access the Page
Simply navigate to: `http://localhost:3000/nearby-stores`

### API Endpoints

#### GET `/api/location`
Returns user's location based on IP:
```json
{
  "success": true,
  "ip": "123.45.67.89",
  "location": {
    "city": "New York",
    "region": "New York",
    "country": "United States",
    "countryCode": "US",
    "latitude": 40.7128,
    "longitude": -74.0060,
    "timezone": "America/New_York"
  }
}
```

#### GET `/api/nearby-stores`
Returns nearby stores and products:
```json
{
  "success": true,
  "products": [...],
  "nearestStore": {
    "userLocation": {...},
    "store": {
      "name": "Sephora Times Square",
      "address": "1500 Broadway, New York, NY 10036",
      "distanceKm": 5.23,
      "distanceMiles": 3.25
    }
  },
  "personalized": false
}
```

## Features

✅ **Automatic IP Detection** - No user input required  
✅ **Free Geolocation APIs** - Uses ipapi.co and ipinfo.io  
✅ **Error Handling** - Graceful fallbacks if APIs fail  
✅ **Responsive Design** - Works on all devices  
✅ **Loading States** - Shows spinner while detecting location  
✅ **Product Recommendations** - Personalized based on skin analysis (if available)  
✅ **Google Maps Integration** - "Get Directions" button for stores  

## Environment Variables

Make sure your `.env.local` includes:
```env
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
```

## Notes

- Location detection works automatically when the page loads
- For localhost/development, defaults to New York City
- Product recommendations are personalized if user has previous skin analysis
- All API calls use proper error handling with fallbacks

