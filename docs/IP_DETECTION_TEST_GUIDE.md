# IP Detection Test Guide

This guide explains how to test IP detection functionality with different scenarios.

## Quick Start

### Quick Test (Recommended for rapid verification)
```bash
npm run test:ip:quick
```

This runs a quick test with 4 key scenarios:
- Pakistan IP detection
- USA IP detection
- Localhost handling
- Header-based IP extraction

### Full Test Suite
```bash
npm run test:ip
```

This runs comprehensive tests including:
- 13+ different countries/regions
- Edge cases (localhost, private IPs, invalid IPs)
- Header-based IP detection
- Query parameter priority
- All API endpoints (Location, Nearby Stores, Backend Products)

## Test Scenarios

### 1. Country-Specific Tests
Tests IP detection for various countries:
- 🇵🇰 Pakistan (Karachi)
- 🇺🇸 United States (New York)
- 🇬🇧 United Kingdom (London)
- 🇫🇷 France (Paris)
- 🇯🇵 Japan (Tokyo)
- 🇦🇺 Australia (Sydney)
- 🇨🇦 Canada (Toronto)
- 🇦🇪 UAE (Dubai)
- 🇮🇳 India (Mumbai)
- 🇩🇪 Germany (Berlin)
- 🇸🇬 Singapore
- 🇧🇷 Brazil (São Paulo)
- 🇲🇽 Mexico (Mexico City)

### 2. Edge Cases
- Localhost IP (`127.0.0.1`)
- Private IPs (`192.168.x.x`, `10.x.x.x`)
- IPv6 localhost (`::1`)
- Invalid IP formats
- Empty IP values

### 3. Header-Based Detection
- `x-forwarded-for` header extraction
- `x-real-ip` header extraction
- Multiple IPs in `x-forwarded-for` (uses first)
- Header priority (x-forwarded-for > x-real-ip)

### 4. Query Parameter Priority
- Query parameter `?ip=...` overrides headers
- Useful for testing specific IPs

## API Endpoints Tested

### 1. Location API (`/api/location`)
Tests IP geolocation detection:
```bash
GET /api/location?ip=39.53.1.1
```

### 2. Nearby Stores API (`/api/nearby-stores`)
Tests store finding based on IP:
```bash
GET /api/nearby-stores?ip=39.53.1.1
```

### 3. Backend Products API (`/api/products/recommended`)
Tests product recommendations based on IP:
```bash
GET /api/products/recommended
Headers: x-forwarded-for: 39.53.1.1
```

## Manual Testing

### Test with Specific IP
```bash
# Using curl
curl "http://localhost:3000/api/location?ip=39.53.1.1"

# Using fetch in browser console
fetch('/api/location?ip=39.53.1.1').then(r => r.json()).then(console.log)
```

### Test with Headers
```bash
curl -H "x-forwarded-for: 39.53.1.1" \
     "http://localhost:3000/api/location"
```

### Test Nearby Stores
```bash
curl "http://localhost:3000/api/nearby-stores?ip=39.53.1.1"
```

## Expected Behavior

### Pakistan IPs
- Should detect Pakistan as country
- Should show Pakistani stores (Daraz.pk, Shophive.com, etc.)
- Should filter products to Pakistani retailers
- Should prioritize Pakistani products

### Non-Pakistan IPs
- Should detect correct country
- Should show nearest store in that region
- Should filter out Pakistani products
- Should show products from international retailers

### Localhost/Private IPs
- Should return default location (New York)
- Should still function correctly
- Should show default stores

## Troubleshooting

### Tests Fail to Connect
- Ensure frontend server is running: `npm run dev`
- Ensure backend server is running: `npm run dev:backend`
- Check URLs in test files match your setup

### Rate Limiting
- Geolocation APIs have rate limits
- Tests include delays between requests
- If you hit limits, wait a few minutes and retry

### IP Not Detected Correctly
- Some IPs may not be in geolocation databases
- Test IPs are examples and may not always resolve correctly
- Use real IPs from your location for accurate testing

## Custom Test Scenarios

You can modify `test-ip-detection.js` to add custom test scenarios:

```javascript
const CUSTOM_SCENARIOS = [
  {
    name: 'My Custom Test',
    ip: 'YOUR_IP_HERE',
    expectedCountry: 'Your Country',
    expectedCity: 'Your City',
    description: 'Your test description'
  }
]
```

## Environment Variables

Set these if your servers run on different ports:

```bash
NEXT_PUBLIC_FRONTEND_URL=http://localhost:3000
NEXT_PUBLIC_BACKEND_URL=http://localhost:3001
```

## Test Output

The test suite provides:
- ✅ Success indicators
- ❌ Error indicators
- ⚠️ Warning indicators
- 📊 Summary statistics
- Detailed location and store information

## Notes

- Tests use example IP addresses that may not always resolve correctly
- Real-world IPs will provide more accurate results
- Some geolocation APIs may have different data quality
- Tests are designed to verify functionality, not exact location accuracy

