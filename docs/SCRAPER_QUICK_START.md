# Quick Start Guide - Web Scraper

## Installation

1. Install Puppeteer:
```bash
npm install puppeteer
```

2. (Optional) Enable scraping in API by adding to `.env.local`:
```env
ENABLE_WEB_SCRAPING=true
```

## Usage Examples

### Standalone Scraper

```bash
# Scrape Sephora products
npm run scrape -- --retailer sephora --query "skincare" --pages 2

# Scrape Amazon products  
npm run scrape -- --retailer amazon --query "moisturizer" --pages 1

# Scrape all retailers
npm run scrape -- --retailer all --query "serum" --pages 1
```

### Integrated in Products API

The scraper automatically runs as a fallback when:
- APIs are not configured
- APIs return no products
- API calls fail

Just make sure `ENABLE_WEB_SCRAPING=true` is in your `.env.local`.

## Output

Scraped data is saved to:
- `data/scraped/products-{timestamp}.json`
- `data/scraped/products-{timestamp}.csv`

## Notes

- Scraping is slower than APIs (requires page loads)
- Some websites may block automated scraping
- Selectors may need updating if website structure changes
- Always respect website terms of service

For more details, see `docs/WEB_SCRAPER_README.md`


