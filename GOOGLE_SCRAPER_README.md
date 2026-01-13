# Google Search-Based Skincare Product Scraper

A comprehensive web scraping solution that uses **Google search** to discover legitimate skincare product websites and scrapes real products from them. All scraping is performed server-side using Puppeteer, with automatic location detection and currency conversion.

## 🎯 Features

- ✅ **Google Search Integration**: Automatically searches Google for legitimate skincare product websites
- ✅ **Site Validation**: Filters out sites with login/paywalls, affiliate lists, and blocked sites
- ✅ **Real Product Scraping**: Scrapes actual products with real data (name, price, image, description, URL)
- ✅ **Location Detection**: Automatically detects user location via IP address
- ✅ **Currency Conversion**: Converts all prices to user's local currency using live exchange rates
- ✅ **No Hardcoded Data**: All products are scraped dynamically from discovered websites
- ✅ **Server-Side Only**: All scraping runs on Node.js/Puppeteer, not in the browser
- ✅ **Responsive Shop Page**: Beautiful, modern UI that works on all devices
- ✅ **JSON Export**: Save scraped data to structured JSON files

## 📋 Requirements

- Node.js 18+ 
- Puppeteer (automatically installed with backend dependencies)
- Internet connection (for Google search and scraping)
- Backend server running on port 3001 (default)

## 🚀 Quick Start

### 1. Install Dependencies

The scraper uses Puppeteer which is already included in the backend dependencies. If you need to install it separately:

```bash
cd backend
npm install puppeteer
```

### 2. Run the Standalone Script

To scrape products and save to JSON:

```bash
# Using tsx (recommended)
npx tsx scripts/scrape-skincare-google.ts

# Or compile and run
cd backend
npm run build
node dist/utils/google-skincare-scraper.js
```

The script will:
1. Search Google for skincare websites
2. Validate and filter sites
3. Scrape products from discovered sites
4. Detect your location
5. Convert prices to your local currency
6. Save results to `data/scraped/skincare-products-google-[timestamp].json`

### 3. Use the API Endpoint

Start the backend server:

```bash
cd backend
npm run dev
```

Then access the API:

```bash
# Direct backend API
curl http://localhost:3001/api/google-scrape-skincare

# Or via frontend proxy
curl http://localhost:3000/api/google-scrape-skincare
```

### 4. View the Shop Page

#### Option A: Next.js Shop Page

Navigate to: `http://localhost:3000/shop`

Update the shop page to use the new API by modifying `frontend/app/shop/page.tsx`:

```typescript
const response = await fetch('/api/google-scrape-skincare')
```

#### Option B: Standalone HTML Page

Open `frontend/app/shop/google-shop.html` in your browser or serve it:

```bash
# Using Python
cd frontend/app/shop
python3 -m http.server 8000
# Then visit http://localhost:8000/google-shop.html
```

## 📁 Project Structure

```
backend/
├── src/
│   ├── utils/
│   │   └── google-skincare-scraper.ts    # Main scraping logic
│   └── routes/
│       └── google-scrape-skincare.ts      # Backend API route
│
frontend/
├── app/
│   ├── api/
│   │   └── google-scrape-skincare/
│   │       └── route.ts                   # Frontend API proxy
│   └── shop/
│       └── google-shop.html               # Standalone shop page
│
scripts/
└── scrape-skincare-google.ts              # Standalone scraping script

data/
└── scraped/
    └── skincare-products-google-*.json    # Scraped product data
```

## 🔧 How It Works

### 1. Google Search Phase

The scraper performs Google searches using queries like:
- "best skincare product online store"
- "skincare products official shop"
- "buy skincare products online"

### 2. Site Discovery & Validation

For each search result:
- ✅ Checks if site is publicly accessible (no login/paywall)
- ✅ Filters out affiliate lists, blogs, and blocked domains
- ✅ Validates that site appears to be a legitimate retailer
- ✅ Skips sites already discovered

### 3. Product Scraping

For each validated site:
- Navigates to product listing pages
- Uses multiple selector strategies to find products
- Extracts: name, price, image, description, URL
- Limits to 10 products per site to avoid rate limiting

### 4. Location & Currency

- Detects user location via IP address (using `ipapi.co`)
- Converts all prices to user's local currency
- Uses live exchange rates from `exchangerate-api.com`

### 5. Data Export

Products are saved with:
- Original price and currency
- Converted price and currency
- Product metadata (retailer, scraped timestamp, etc.)

## 📊 API Response Format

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
      "originalCurrency": "USD",
      "convertedPrice": 29.99,
      "currency": "USD",
      "imageUrl": "https://...",
      "productUrl": "https://...",
      "retailer": "example.com",
      "scrapedAt": "2024-01-01T12:00:00.000Z"
    }
  ],
  "total": 10,
  "duration": "45.2s"
}
```

## 🛠️ Configuration

### Search Queries

Edit `backend/src/utils/google-skincare-scraper.ts` to customize search queries:

```typescript
const searchQueries = [
  'best skincare product online store',
  'skincare products official shop',
  // Add your custom queries here
]
```

### Sites to Skip

Modify the `SKIP_DOMAINS` array to exclude specific domains:

```typescript
const SKIP_DOMAINS = [
  'pinterest.com',
  'facebook.com',
  // Add domains to skip
]
```

### Scraping Limits

Adjust limits in the scraper:

```typescript
// Limit discovered sites
discoveredSites.slice(0, 5)  // Process first 5 sites

// Limit products per site
products.slice(0, 10)  // Max 10 products per site

// Limit total products
allProducts.slice(0, 10)  // Max 10 total products
```

## ⚠️ Important Notes

### Rate Limiting

- Google may rate-limit searches if done too frequently
- The scraper includes delays between requests (3-5 seconds)
- If blocked, wait a few minutes before retrying

### Site Blocking

Some websites may:
- Block automated scrapers
- Require CAPTCHA
- Have bot detection

The scraper will skip these sites automatically.

### Legal & Ethical

- ✅ Only scrapes publicly accessible pages
- ✅ Respects robots.txt (implicitly by skipping blocked sites)
- ✅ Uses reasonable delays between requests
- ✅ Does not bypass paywalls or login requirements

**Important**: Always verify that your scraping activities comply with:
- Website Terms of Service
- robots.txt files
- Local laws and regulations
- GDPR and data privacy laws

### Product Availability

- Products and prices may change
- Some products may be out of stock
- Always verify prices on retailer websites before purchasing

## 🐛 Troubleshooting

### No Products Found

**Possible causes:**
- Google search blocked or rate-limited
- All discovered sites require login/paywall
- Network connectivity issues

**Solutions:**
- Wait a few minutes and retry
- Check internet connection
- Review console logs for specific errors

### Currency Conversion Fails

**Possible causes:**
- Exchange rate API unavailable
- Invalid currency code

**Solutions:**
- Falls back to original currency
- Check `exchangerate-api.com` status
- Verify currency codes are valid

### Puppeteer Errors

**Possible causes:**
- Chrome/Chromium not installed
- Insufficient system resources

**Solutions:**
```bash
# Reinstall Puppeteer
cd backend
npm install puppeteer --force

# Or install system Chrome/Chromium
# macOS: brew install chromium
# Ubuntu: sudo apt-get install chromium-browser
```

### Location Detection Fails

**Possible causes:**
- IP geolocation API unavailable
- Invalid IP address

**Solutions:**
- Falls back to USD
- Check `ipapi.co` status
- Verify IP address format

## 📝 Example Usage

### Standalone Script

```bash
# Run scraper
npx tsx scripts/scrape-skincare-google.ts

# Output saved to:
# data/scraped/skincare-products-google-2024-01-01T12-00-00-000Z.json
```

### API Usage (JavaScript)

```javascript
// Fetch products
const response = await fetch('/api/google-scrape-skincare')
const data = await response.json()

if (data.success) {
  console.log('Location:', data.location)
  console.log('Products:', data.products)
  
  // Save to file
  const json = JSON.stringify(data, null, 2)
  // ... save logic
}
```

### API Usage (cURL)

```bash
# Get products
curl http://localhost:3001/api/google-scrape-skincare | jq

# Save to file
curl http://localhost:3001/api/google-scrape-skincare > products.json
```

## 🔄 Updating the Shop Page

To use the new Google scraper in your existing shop page:

1. **Update API endpoint** in `frontend/app/shop/page.tsx`:

```typescript
const response = await fetch('/api/google-scrape-skincare')
```

2. **Or create a new page** that uses the Google scraper exclusively.

## 📚 Additional Resources

- [Puppeteer Documentation](https://pptr.dev/)
- [Google Search Tips](https://support.google.com/websearch/answer/134479)
- [Exchange Rate API](https://www.exchangerate-api.com/)
- [IP Geolocation API](https://ipapi.co/)

## 🎯 Next Steps

1. **Customize search queries** for your specific needs
2. **Add more site validation** logic if needed
3. **Implement caching** to avoid repeated scraping
4. **Add product categories** filtering
5. **Implement pagination** for more products

## 📄 License

Part of the MirrorMind project.

---

**⚠️ Disclaimer**: This scraper is for educational and research purposes. Always respect website terms of service and local laws when web scraping. The authors are not responsible for any misuse of this tool.

