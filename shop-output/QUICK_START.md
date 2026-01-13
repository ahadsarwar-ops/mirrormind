# Quick Start Guide

## Run the Scraper

From the project root directory:

```bash
npm run scrape:shop
```

Or directly with tsx:

```bash
npx tsx scripts/scrape-skincare-shop.ts
```

## What You'll Get

After running, check the `shop-output/` folder:

- **`products.json`** - All product data
- **`products.csv`** - Spreadsheet-friendly format  
- **`shop.html`** - Beautiful shop page (open in browser!)

## View the Shop

Simply open `shop-output/shop.html` in any web browser!

## Troubleshooting

**Puppeteer not found?**
```bash
cd backend
npm install puppeteer
```

**No products scraped?**
- Check internet connection
- Some sites may temporarily block scraping
- Script includes sample products if needed

**Exchange rate errors?**
- Uses fallback rates automatically
- Check internet connection for live rates

