# Web Scraper Debugging Guide

## Common Issues and Solutions

### Issue 1: Scraper Returns Empty Results

**Symptoms:**
- API returns success but `products: []`
- Backend logs show "Scraped 0 products"

**Possible Causes:**
1. **Website Structure Changed**: Selectors may be outdated
2. **Anti-Bot Detection**: Website is blocking automated requests
3. **Timeout**: Page didn't load in time
4. **Wrong Selectors**: Selectors don't match current page structure

**Solutions:**
1. Check backend terminal for detailed logs
2. Look for debug screenshots: `debug-sephora.png`, `debug-amazon.png`
3. Test selectors manually in browser DevTools
4. Increase wait times in scraper code
5. Try different user agents

### Issue 2: Puppeteer Launch Fails

**Symptoms:**
- Error: "Failed to launch the browser process"
- Error: "Puppeteer not found"

**Solutions:**
```bash
cd backend
npm install puppeteer
# Or reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue 3: Timeout Errors

**Symptoms:**
- Error: "Navigation timeout"
- Error: "waiting for selector timeout"

**Solutions:**
1. Increase timeout values in scraper
2. Check internet connection
3. Some sites may be slow to load
4. Try scraping during off-peak hours

### Issue 4: CORS or Network Errors

**Symptoms:**
- Error: "net::ERR_FAILED"
- Error: "Failed to fetch"

**Solutions:**
1. Check if websites are accessible
2. Some sites block automated requests
3. Try using a proxy (advanced)

## Testing the Scraper

### Test Backend API Directly

```bash
# Test the scraper endpoint
curl http://localhost:3001/api/scrape-skincare

# Or use browser
open http://localhost:3001/api/scrape-skincare
```

### Check Backend Logs

Watch the backend terminal for:
- ✅ Success messages
- ❌ Error messages
- 🔍 Scraping progress
- 📸 Screenshot locations

### Test Puppeteer Installation

```bash
cd backend
node -e "const p = require('puppeteer'); p.launch().then(b => { console.log('✅ Puppeteer works!'); b.close(); })"
```

## Debug Mode

The scraper now:
1. Takes screenshots when products aren't found (`debug-*.png`)
2. Logs detailed progress
3. Shows selector matching results
4. Provides better error messages

## Manual Testing

### Test Sephora Selectors

1. Open: https://www.sephora.com/search?keyword=cleanser
2. Open DevTools (F12)
3. Run in console:
```javascript
document.querySelectorAll('[data-comp="ProductGridItem"]').length
```

### Test Amazon Selectors

1. Open: https://www.amazon.com/s?k=skincare+serum
2. Open DevTools
3. Run:
```javascript
document.querySelectorAll('[data-component-type="s-search-result"]').length
```

## Quick Fixes

### If Nothing Works:

1. **Use Standalone Scraper Script:**
   ```bash
   npm run scrape:shop
   open shop-output/shop.html
   ```

2. **Check if Backend is Running:**
   ```bash
   curl http://localhost:3001/api/scrape-skincare
   ```

3. **Restart Backend:**
   ```bash
   cd backend
   npm run dev
   ```

4. **Check Puppeteer:**
   ```bash
   cd backend
   npm list puppeteer
   ```

## Expected Behavior

When working correctly, you should see:
```
🛍️  SKINCARE PRODUCT SCRAPING REQUEST RECEIVED
✅ Puppeteer loaded directly
🔍 Starting scrape for Sephora
   Query: "cleanser"
   🌐 Navigating to: https://www.sephora.com/search?keyword=cleanser
   ⏳ Waiting for products to load...
   ✅ Product containers found
   ✅ Scraped 12 products from Sephora
```

## Still Not Working?

1. Check browser console (frontend)
2. Check backend terminal logs
3. Look for error messages
4. Try the standalone scraper script
5. Check if websites are accessible from your network

