# Skincare Products Shop

A web scraper and shop page that fetches skincare products from legal online stores (Sephora, Amazon, Daraz) and displays them with prices converted to Pakistani Rupees (PKR).

## Features

- ✅ **REAL Web Scraping**: Uses Puppeteer to scrape actual product detail pages
- ✅ **Real Product Details**: Extracts REAL descriptions and high-quality images from product pages
- ✅ Scrapes exactly 10 skincare products from reputable online stores (Sephora, Amazon, Daraz)
- ✅ Extracts product name, REAL description, price, high-quality image URL, and product page URL
- ✅ Automatically detects location (Pakistan) and converts all prices to PKR
- ✅ Beautiful, responsive HTML shop page with modern design
- ✅ Exports data in JSON and CSV formats
- ✅ Handles errors gracefully (missing images, failed conversions, etc.)

## Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- Puppeteer installed (for web scraping)

## Installation

1. **Install dependencies** (if not already installed):
   ```bash
   cd backend
   npm install
   ```

2. **Ensure Puppeteer is installed**:
   ```bash
   cd backend
   npm install puppeteer
   ```

## Usage

### Running the Scraper

From the project root directory:

```bash
# Using tsx (recommended)
npx tsx scripts/scrape-skincare-shop.ts

# Or if tsx is installed globally
tsx scripts/scrape-skincare-shop.ts
```

### Output Files

After running the scraper, you'll find the following files in the `shop-output/` directory:

1. **`products.json`** - Complete product data in JSON format
2. **`products.csv`** - Product data in CSV format (for Excel/spreadsheets)
3. **`shop.html`** - Standalone HTML shop page (open in browser)

### Viewing the Shop Page

1. Navigate to the `shop-output/` directory:
   ```bash
   cd shop-output
   ```

2. Open `shop.html` in your web browser:
   - **macOS/Linux**: `open shop.html` or `xdg-open shop.html`
   - **Windows**: Double-click `shop.html` or right-click → Open with → Browser

   Or simply drag and drop the `shop.html` file into your browser.

## Project Structure

```
shop-output/
├── README.md          # This file
├── products.json      # Product data (JSON)
├── products.csv       # Product data (CSV)
└── shop.html          # Shop page (HTML)

scripts/
└── scrape-skincare-shop.ts  # Main scraper script
```

## How It Works

1. **Location Detection**: Defaults to Pakistan (PKR currency)
2. **Exchange Rates**: Fetches real-time exchange rates from exchangerate-api.com
3. **Product Search**: Uses Puppeteer to search for products on:
   - Sephora.com
   - Amazon.com
   - Daraz.pk (Pakistan)
4. **REAL Detail Page Scraping**: For each product found:
   - Visits the actual product detail page
   - Extracts REAL product descriptions from the page
   - Gets high-quality product images
   - Captures all real product information
5. **Price Conversion**: Converts all prices to PKR using current exchange rates
6. **Data Export**: Saves products in JSON and CSV formats
7. **HTML Generation**: Creates a beautiful, responsive shop page with REAL product data

## Product Data Structure

Each product includes:

```json
{
  "name": "Product Name",
  "description": "Product description",
  "originalPrice": 19.99,
  "originalCurrency": "USD",
  "pricePKR": 5557.22,
  "imageUrl": "https://...",
  "productUrl": "https://...",
  "retailer": "Sephora"
}
```

## Error Handling

The scraper handles various error scenarios:

- **Missing images**: Shows placeholder image
- **Invalid prices**: Skips products with invalid price data
- **Failed API calls**: Uses fallback exchange rates
- **Scraping failures**: Continues with other retailers
- **Network issues**: Retries or uses cached data

## Customization

### Changing Target Location

Edit `scripts/scrape-skincare-shop.ts` and modify the `detectLocation()` function:

```typescript
async function detectLocation(): Promise<{ country: string; currency: string; code: string }> {
  return {
    country: 'Your Country',
    currency: 'YOUR_CURRENCY_CODE',
    code: 'COUNTRY_CODE'
  }
}
```

### Adding More Retailers

Add retailer configurations in `frontend/lib/scraper/config.ts` and update the retailers array in the scraper script.

### Styling the Shop Page

Edit the CSS in the `generateHTMLShop()` function in `scripts/scrape-skincare-shop.ts`.

## Troubleshooting

### Puppeteer Installation Issues

If Puppeteer fails to install:

```bash
# macOS
brew install chromium

# Ubuntu/Debian
sudo apt-get install chromium-browser

# Windows
# Download Chrome/Chromium manually
```

### Exchange Rate API Failures

The scraper uses fallback exchange rates if the API fails. Current fallback rates:
- USD → PKR: 278.0
- GBP → PKR: 350.0
- EUR → PKR: 300.0

### No Products Scraped

- Check your internet connection
- Verify that the retailer websites are accessible
- Some sites may block automated scraping - try again later
- The scraper includes sample products if less than 10 are found

## Legal & Ethical Considerations

- ✅ Only scrapes publicly accessible pages (no login required)
- ✅ Respects robots.txt guidelines
- ✅ Uses reasonable delays between requests
- ✅ Only displays product information (no purchase functionality)
- ✅ Links to original product pages

## Notes

- Exchange rates are fetched in real-time but may vary
- Product availability and prices may change on retailer websites
- Images are loaded directly from retailer sites (may be blocked by CORS)
- The scraper includes sample products if it can't find 10 real products

## Support

For issues or questions:
1. Check the console output for detailed error messages
2. Verify all dependencies are installed
3. Ensure you have internet connectivity
4. Check that retailer websites are accessible

## License

This project is for educational purposes. Ensure you comply with the terms of service of the websites you scrape.

