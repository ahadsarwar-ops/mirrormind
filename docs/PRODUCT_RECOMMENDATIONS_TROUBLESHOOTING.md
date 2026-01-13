# Product Recommendations Troubleshooting Guide

## Current Status
All three product recommendation methods are failing:
1. ❌ Web scraping failed
2. ❌ Sephora API failed or returned no products  
3. ❌ Gemini AI failed or returned no products

## Diagnostic Steps

### Step 1: Check Diagnostic Endpoint
```powershell
# Test the diagnostic endpoint
curl http://localhost:3001/api/diagnose-products
# Or open in browser: http://localhost:3001/api/diagnose-products
```

This will show:
- ✅/❌ Scraper files exist
- ✅/❌ Puppeteer installed
- ✅/❌ Gemini API key configured
- ✅/❌ Product generation test

### Step 2: Check Backend Logs
When requesting products, look for these messages in backend logs:

#### Web Scraping Issues:
- `❌ Web scraper not available` → Scraper not loaded
- `⚠️ Web scraper not found. Tried paths:` → Scraper files not found
- `⚠️ Failed to scrape [retailer]:` → Scraping failed (Puppeteer issue or website blocking)

#### Sephora API Issues:
- `ℹ️ RAPIDAPI_KEY not configured` → API key missing
- `⚠️ Sephora API error` → API request failed

#### Gemini AI Issues:
- `⚠️ QUOTA EXCEEDED` → API quota limit reached
- `⚠️ API KEY ERROR` → Invalid API key
- `❌ All Gemini models failed` → All models failed

### Step 3: Fix Each Method

#### Fix Web Scraping:
```powershell
cd backend
node install-puppeteer.js
# Or manually:
npm install puppeteer
```

Verify scraper files exist:
```powershell
Test-Path lib\scraper\scraper.ts
Test-Path lib\scraper\config.ts
```

#### Fix Sephora API:
Add to `backend/.env`:
```
RAPIDAPI_KEY=your_rapidapi_key_here
```

Get key from: https://rapidapi.com/

#### Fix Gemini AI:
Check `backend/.env` has:
```
GOOGLE_GEMINI_API_KEY=AIzaSyBEMGGqiKaBqurpRyCccOYjv1eBH_q5_XY
```

If quota exceeded:
- Wait a few minutes
- Check quota at: https://makersuite.google.com/app/apikey
- Upgrade plan if needed

## Quick Fixes Applied

✅ **Enhanced Error Logging**
- Detailed error messages for each method
- Specific failure reasons
- Diagnostic checklist in logs

✅ **Improved Scraper Loading**
- Multiple path fallbacks
- Better error messages
- Clear installation instructions

✅ **Better Gemini Error Handling**
- Detects quota errors
- Detects API key errors
- Provides specific solutions

## Next Steps

1. **Restart backend server** to load new error logging
2. **Request products again** and check logs for specific errors
3. **Run diagnostic endpoint** to see what's failing
4. **Fix the specific issues** based on error messages

## Expected Behavior After Fixes

Once fixed, you should see:
- `✅ Web scraper loaded successfully from: [path]`
- `✅ Scraped X products from [retailer]`
- OR
- `✅ SUCCESS: Using X REAL products from Sephora API`
- OR  
- `✅ SUCCESS: Using X product recommendations from Gemini AI`

## Still Not Working?

1. Check backend logs for the specific error message
2. Run diagnostic endpoint: `http://localhost:3001/api/diagnose-products`
3. Verify all environment variables are set
4. Ensure backend server is restarted after changes

