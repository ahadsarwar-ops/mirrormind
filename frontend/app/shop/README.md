# Skincare Product Shop

A web scraper and shop page that scrapes skincare products from reputable retailers, detects your location, and displays prices in your local currency.

## Features

- ✅ **Web Scraping**: Scrapes products from Sephora, Amazon, and Daraz (region-specific)
- ✅ **Location Detection**: Automatically detects your location from IP address
- ✅ **Currency Conversion**: Converts prices to your local currency using real-time exchange rates
- ✅ **Product Data**: Includes product name, description, price, images, and links
- ✅ **Responsive Design**: Works on mobile and desktop devices
- ✅ **Real Images**: Uses actual product images from retailer websites

## How It Works

1. **Location Detection**: Uses IP geolocation to detect your country and currency
2. **Product Scraping**: Scrapes skincare products (cleansers, moisturizers, serums, toners, sunscreens) from multiple retailers
3. **Currency Conversion**: Converts all prices to your local currency using exchange rate APIs
4. **Display**: Shows products in a clean, responsive grid layout

## API Endpoint

### GET `/api/scrape-skincare`

Scrapes skincare products and returns them with converted prices.

**Response:**
```json
{
  "success": true,
  "location": {
    "country": "United States",
    "currency": "USD"
  },
  "products": [
    {
      "name": "Product Name",
      "description": "Product description",
      "price": "$29.99",
      "originalPrice": 29.99,
      "currency": "USD",
      "imageUrl": "https://...",
      "productUrl": "https://...",
      "retailer": "Sephora"
    }
  ],
  "total": 10
}
```

## Usage

### Access the Shop Page

Navigate to: `http://localhost:3000/shop`

### Programmatic Access

```javascript
// Fetch products
const response = await fetch('/api/scrape-skincare')
const data = await response.json()

if (data.success) {
  console.log('Location:', data.location)
  console.log('Products:', data.products)
}
```

## Supported Retailers

- **Sephora**: Premium skincare products
- **Amazon**: Wide variety of skincare products
- **Daraz**: Available for Pakistan, India, Bangladesh regions

## Currency Support

Automatically converts to your local currency. Supported currencies include:
- USD (US Dollar)
- EUR (Euro)
- GBP (British Pound)
- PKR (Pakistani Rupee)
- INR (Indian Rupee)
- And 100+ other currencies via exchange rate API

## Technical Details

### Scraping Technology

- Uses Puppeteer for web scraping
- Implements anti-bot detection measures:
  - Random delays between requests
  - User-agent rotation
  - Human-like browsing behavior

### Location Detection

- Uses `ipapi.co` for IP geolocation
- Falls back to USD if detection fails

### Currency Conversion

- Uses `exchangerate-api.com` for real-time exchange rates
- Free API, no authentication required
- Updates rates automatically

## Data Export

### Export to JSON

```javascript
const response = await fetch('/api/scrape-skincare')
const data = await response.json()

// Save to file
const json = JSON.stringify(data, null, 2)
// Download or save to file system
```

### Export to CSV

```javascript
const response = await fetch('/api/scrape-skincare')
const data = await response.json()

// Convert to CSV
const csv = [
  ['Name', 'Description', 'Price', 'Currency', 'Image URL', 'Product URL', 'Retailer'],
  ...data.products.map(p => [
    p.name,
    p.description,
    p.price,
    p.currency,
    p.imageUrl,
    p.productUrl,
    p.retailer
  ])
].map(row => row.join(',')).join('\n')
```

## Requirements

- Node.js 18+
- Next.js 14+
- Puppeteer (for web scraping)

## Installation

The shop page is already integrated into the Next.js application. No additional installation needed.

## Troubleshooting

### No Products Found

- Check your internet connection
- Some retailers may block automated scraping
- Try refreshing the page

### Currency Conversion Issues

- Check internet connection (requires API access)
- Falls back to original currency if conversion fails

### Location Detection Issues

- May default to USD if IP detection fails
- Check browser console for errors

## Notes

- Scraping may take 10-30 seconds depending on network speed
- Some retailers may rate-limit requests
- Product availability and prices may change
- Always verify prices on the retailer's website before purchasing

## License

Part of the MirrorMind project.

