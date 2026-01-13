# Web Scraper Module

A Node.js web scraping module built with Puppeteer to scrape product data from e-commerce websites like Sephora and Amazon without using APIs.

## Features

- 🕷️ **Headless Browser Scraping**: Uses Puppeteer (headless Chrome) to navigate and scrape product pages
- 🛡️ **Anti-Bot Detection**: Implements human-like behavior with random delays and user-agent rotation
- 📄 **Multiple Formats**: Saves scraped data in both JSON and CSV formats
- 🔄 **Pagination Support**: Automatically handles pagination to scrape multiple pages
- 🏗️ **Modular Design**: Clean separation of concerns with separate modules for configuration, scraping, and data saving
- 🔌 **Easy Extension**: Simple to add support for new e-commerce websites

## Installation

Install Puppeteer (if not already installed):

```bash
npm install puppeteer
```

## Project Structure

```
lib/scraper/
├── config.ts      # Configuration for different e-commerce sites (selectors, URLs)
├── scraper.ts     # Main scraping logic with Puppeteer
├── save-data.ts   # Utilities for saving data to JSON and CSV
└── index.ts       # Main entry point

scripts/
└── scrape-products.ts  # Standalone scraper script

data/scraped/      # Output directory for scraped data (created automatically)
```

## Usage

### Standalone Script

Run the scraper as a standalone script:

```bash
# Scrape Sephora products
npm run scrape -- --retailer sephora --query "skincare" --pages 2

# Scrape Amazon products
npm run scrape -- --retailer amazon --query "moisturizer" --pages 1

# Scrape all retailers
npm run scrape -- --retailer all --query "serum" --pages 1

# Don't save files
npm run scrape -- --retailer sephora --query "cleanser" --pages 1 --save=false
```

### Integration in Products API

The scraper is integrated into the products API route (`app/api/products/route.ts`) as a fallback when APIs fail.

To enable web scraping in the API:

1. Add to `.env.local`:
```env
ENABLE_WEB_SCRAPING=true
```

2. The scraper will automatically be used when:
   - No products are found from Amazon/Sephora APIs
   - APIs are not configured
   - API calls fail

## Configuration

### Adding a New E-commerce Site

1. **Add configuration** in `lib/scraper/config.ts`:

```typescript
export const newSiteConfig: ScraperConfig = {
  name: 'NewSite',
  baseUrl: 'https://www.newsite.com',
  searchUrl: 'https://www.newsite.com/search',
  selectors: {
    productContainer: '.product-item',
    title: '.product-title',
    price: '.product-price',
    link: 'a.product-link',
    image: 'img.product-image',
    nextPage: 'a.next-page',
  },
  pagination: {
    enabled: true,
    maxPages: 3,
  },
  delays: {
    min: 2000,
    max: 5000,
  },
  userAgent: 'Mozilla/5.0...',
}
```

2. **Register the config**:

```typescript
export function getConfig(retailer: string): ScraperConfig | null {
  const configs: Record<string, ScraperConfig> = {
    sephora: sephoraConfig,
    amazon: amazonConfig,
    newsite: newSiteConfig, // Add here
  }
  return configs[retailer.toLowerCase()] || null
}
```

## How It Works

### Anti-Bot Detection Measures

1. **Random Delays**: Random delays between 2-6 seconds to mimic human behavior
2. **User-Agent**: Sets realistic browser user-agent strings
3. **Viewport**: Sets realistic browser viewport size
4. **WebDriver Property**: Removes `navigator.webdriver` property
5. **Plugins & Languages**: Overrides browser plugins and languages

### Scraping Process

1. Launch headless Chrome browser
2. Configure page with anti-bot measures
3. Navigate to search URL with query
4. Wait for products to load
5. Extract product data using CSS selectors
6. Handle pagination if enabled
7. Save data to JSON and CSV files

## Output Format

### JSON Format

```json
[
  {
    "title": "Product Name",
    "price": "$29.99",
    "link": "https://www.sephora.com/product/12345",
    "imageUrl": "https://www.sephora.com/image.jpg",
    "retailer": "Sephora",
    "scrapedAt": "2024-01-15T10:30:00.000Z"
  }
]
```

### CSV Format

```csv
Title,Price,Link,Image URL,Retailer,Scraped At
Product Name,$29.99,https://...,https://...,Sephora,2024-01-15T10:30:00.000Z
```

## Troubleshooting

### No Products Found

- **Check selectors**: Website structure may have changed. Update selectors in `config.ts`
- **Check network**: Ensure website is accessible
- **Anti-bot detection**: Some websites may block automated scraping
- **Rate limiting**: Wait before retrying

### Scraping Fails

- **Install Puppeteer**: `npm install puppeteer`
- **Check Chrome**: Puppeteer downloads Chrome automatically, but ensure it's working
- **Network issues**: Check internet connection
- **Timeout**: Increase timeout values in scraper.ts

### Selectors Not Working

1. Inspect the website's HTML structure
2. Update selectors in `config.ts`
3. Test with browser DevTools
4. Use more specific selectors if needed

## Limitations

- **Rate Limiting**: Websites may rate-limit or block scrapers
- **Legal**: Ensure you comply with website terms of service
- **Structure Changes**: Website structure changes may break selectors
- **Performance**: Scraping is slower than APIs (requires page loads)

## Best Practices

1. **Respect robots.txt**: Check website's robots.txt file
2. **Rate Limiting**: Add delays between requests
3. **Error Handling**: Handle failures gracefully
4. **Logging**: Log scraping activities for debugging
5. **Legal Compliance**: Ensure compliance with terms of service

## Future Enhancements

- [ ] Proxy rotation for better anonymity
- [ ] Cookie/session management
- [ ] CAPTCHA solving integration
- [ ] More e-commerce sites support
- [ ] Database storage option
- [ ] Scheduled scraping
- [ ] Email notifications

## License

This module is part of the MirrorMind project.


