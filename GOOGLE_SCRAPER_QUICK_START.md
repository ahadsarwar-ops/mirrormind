# Google Scraper - Quick Start Guide

## 🚀 Fastest Way to Get Started

### Option 1: Standalone Script (Recommended for Testing)

```bash
# Run the scraper script
npx tsx scripts/scrape-skincare-google.ts
```

**Output**: Products saved to `data/scraped/skincare-products-google-[timestamp].json`

### Option 2: API Endpoint

1. **Start Backend Server**:
```bash
cd backend
npm run dev
```

2. **Access API**:
```bash
# Direct backend
curl http://localhost:3001/api/google-scrape-skincare

# Via frontend proxy
curl http://localhost:3000/api/google-scrape-skincare
```

3. **View Shop Page**:
   - Open `frontend/app/shop/google-shop.html` in browser
   - Or navigate to `http://localhost:3000/shop` (if integrated)

## 📋 What You Get

- ✅ **10 Real Skincare Products** scraped from legitimate websites
- ✅ **Location Detection** - Automatically detects your country
- ✅ **Currency Conversion** - Prices in your local currency
- ✅ **Product Data**:
  - Product name
  - Price (original + converted)
  - High-quality product image
  - Product description
  - Link to original product page
  - Retailer name

## ⏱️ Expected Duration

- **First Run**: 30-60 seconds (Google search + site discovery + scraping)
- **Subsequent Runs**: Similar (always fresh data)

## 🎯 Key Features

1. **No Hardcoded Data** - All products scraped dynamically
2. **Google Search** - Discovers new sites automatically
3. **Site Validation** - Skips login/paywall sites
4. **Real Products** - Actual product data from real retailers

## 📁 Output Files

### JSON Format
```json
{
  "scrapedAt": "2024-01-01T12:00:00.000Z",
  "location": {
    "country": "United States",
    "currency": "USD"
  },
  "products": [
    {
      "name": "Product Name",
      "description": "Product description",
      "price": {
        "original": {
          "amount": 29.99,
          "currency": "USD",
          "formatted": "$29.99"
        },
        "converted": {
          "amount": 29.99,
          "currency": "USD",
          "formatted": "$29.99"
        }
      },
      "imageUrl": "https://...",
      "productUrl": "https://...",
      "retailer": "example.com"
    }
  ],
  "total": 10
}
```

## 🔧 Troubleshooting

### "Puppeteer not found"
```bash
cd backend
npm install puppeteer
```

### "No products found"
- Wait 1-2 minutes and retry
- Check internet connection
- Google may have rate-limited (wait 5-10 minutes)

### "Currency conversion failed"
- Falls back to original currency
- Check internet connection

## 📚 Full Documentation

See `GOOGLE_SCRAPER_README.md` for complete documentation.

## 🎨 Shop Page Preview

The standalone HTML shop page (`frontend/app/shop/google-shop.html`) includes:
- Responsive grid layout
- Product cards with images
- Price display (original + converted)
- Direct links to product pages
- Location and currency info
- Refresh button

---

**Ready to scrape?** Run: `npx tsx scripts/scrape-skincare-google.ts`

