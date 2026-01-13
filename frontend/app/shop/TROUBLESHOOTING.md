# Shop Page Troubleshooting Guide

## Why Web Scraper Might Not Be Working

### Issue 1: Backend Server Not Running

The shop page API (`/api/scrape-skincare`) tries to connect to the backend server first.

**Solution:**
1. Start the backend server:
   ```bash
   cd backend
   npm run dev
   ```
   The backend should run on `http://localhost:3001`

2. Or update the backend URL in `frontend/app/api/scrape-skincare/route.ts`:
   ```typescript
   const BACKEND_URL = 'http://localhost:3001' // Your backend URL
   ```

### Issue 2: Puppeteer Not Installed

Puppeteer is required for web scraping.

**Solution:**
```bash
cd backend
npm install puppeteer
```

### Issue 3: Next.js API Route Limitations

Next.js API routes run in a serverless environment and may have issues with Puppeteer.

**Solution:**
The API route now falls back to direct scraping if the backend is unavailable. However, for best results:
- Use the backend server (recommended)
- Or run the standalone scraper script: `npm run scrape:shop`

### Issue 4: CORS or Network Issues

Some retailers may block automated requests.

**Solution:**
- Check browser console for errors
- Check backend terminal for detailed logs
- Try accessing the backend API directly: `http://localhost:3001/api/scrape-skincare`

## How to Test

### Option 1: Use Backend Server (Recommended)

1. Start backend:
   ```bash
   cd backend
   npm run dev
   ```

2. Start frontend:
   ```bash
   cd frontend
   npm run dev
   ```

3. Visit: `http://localhost:3000/shop`

### Option 2: Use Standalone Scraper Script

1. Run the scraper script:
   ```bash
   npm run scrape:shop
   ```

2. Open the generated HTML file:
   ```bash
   open shop-output/shop.html
   ```

### Option 3: Test Backend API Directly

```bash
curl http://localhost:3001/api/scrape-skincare
```

## Common Errors

### "Backend API error: 500"
- Backend server is not running
- Puppeteer is not installed in backend
- Check backend terminal for detailed error logs

### "Failed to load scraper modules"
- Puppeteer is not accessible
- Try installing Puppeteer in backend: `cd backend && npm install puppeteer`

### "No products found"
- Retailers may be blocking requests
- Check internet connection
- Try again later (rate limiting)

### Timeout Errors
- Scraping takes time (10-30 seconds)
- Increase timeout in API route if needed
- Check network connectivity

## Debugging Steps

1. **Check Backend Logs:**
   ```bash
   cd backend
   npm run dev
   # Watch for scraping logs
   ```

2. **Check Frontend Logs:**
   ```bash
   cd frontend
   npm run dev
   # Check browser console
   ```

3. **Test API Directly:**
   - Open browser dev tools
   - Go to Network tab
   - Visit `/shop` page
   - Check `/api/scrape-skincare` request/response

4. **Verify Puppeteer:**
   ```bash
   cd backend
   node -e "console.log(require('puppeteer'))"
   ```

## Quick Fix

If nothing works, use the standalone scraper:

```bash
npm run scrape:shop
open shop-output/shop.html
```

This generates a complete HTML shop page with real scraped products that doesn't require any servers running.

