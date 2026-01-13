# Web Scraper Setup Complete ✅

## Installation Status

### 1. ✅ Puppeteer Dependency Added
- Added `puppeteer` to `package.json`
- **Action Required**: Run `npm install` to install Puppeteer

### 2. ✅ Environment Variable Configured
- Added `ENABLE_WEB_SCRAPING=true` to `.env.local`
- Scraper will automatically run as fallback when APIs fail

### 3. ✅ Scraper Script Ready
- Standalone script: `scripts/scrape-products.ts`
- Run with: `npm run scrape -- --retailer sephora --query "skincare" --pages 1`

## Next Steps

### Step 1: Install Puppeteer
```bash
npm install
```
This will install Puppeteer and download Chromium browser.

### Step 2: Test the Scraper (Optional)
```bash
# Test Sephora scraping
npm run scrape -- --retailer sephora --query "skincare" --pages 1

# Test Amazon scraping
npm run scrape -- --retailer amazon --query "moisturizer" --pages 1
```

### Step 3: Restart Your Server
After installing Puppeteer, restart your Next.js dev server:
```bash
npm run dev
```

## How It Works

The scraper is integrated into your products API route (`app/api/products/route.ts`) as **Priority 5** fallback:

1. **Priority 1**: Amazon API
2. **Priority 2**: Sephora API  
3. **Priority 3**: Google Custom Search
4. **Priority 4**: Gemini AI recommendations
5. **Priority 5**: Web Scraping (NEW!) ← Runs when all APIs fail

The scraper will automatically:
- Run when no products are found from APIs
- Use Puppeteer to scrape Sephora/Amazon websites
- Return products in the same format as APIs
- Save scraped data to `data/scraped/` directory

## Configuration

The scraper is configured in:
- `lib/scraper/config.ts` - Site configurations and selectors
- `.env.local` - Enable/disable with `ENABLE_WEB_SCRAPING=true`

## Output Files

When scraping runs, data is saved to:
- `data/scraped/products-{timestamp}.json`
- `data/scraped/products-{timestamp}.csv`

## Troubleshooting

### If scraping fails:
1. **Check Puppeteer installation**: `npm install puppeteer`
2. **Check website accessibility**: Ensure Sephora/Amazon are accessible
3. **Check selectors**: Website structure may have changed (update `lib/scraper/config.ts`)
4. **Check logs**: Look for error messages in console

### If no products found:
- Website structure may have changed
- Anti-bot detection may be blocking scraper
- Selectors need updating in `config.ts`

## Notes

- Scraping is slower than APIs (requires page loads)
- Some websites may block automated scraping
- Always respect website terms of service
- Selectors may need periodic updates if websites change structure

For detailed documentation, see `docs/WEB_SCRAPER_README.md`


