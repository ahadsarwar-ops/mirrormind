# 🧪 MirrorMind - Live Testing Guide

## ⚠️ CRITICAL: Before Testing

### 1. Restart Backend Server
```bash
cd backend
npm run dev
```
**Why:** The hardcoded products fix requires a backend restart to take effect.

### 2. Start Frontend Server
```bash
npm run dev
```
**Why:** Frontend needs to be running to test the full application.

---

## 🧪 Step-by-Step Testing

### Test 1: IP Detection ✅
**URL:** `http://localhost:3000/test-ip-detection`

**Expected:**
- Shows your real IP address (not hardcoded)
- IP should match your actual location
- No "Daraz" or "Pakistani" IP addresses

**Check:**
- Browser console should show: `Detected user IP from browser: [YOUR_IP]`
- Should NOT show hardcoded IPs

---

### Test 2: Location Detection ✅
**URL:** `http://localhost:3000/api/location?ip=[YOUR_IP]`

**Expected:**
- Returns real location based on your IP
- Should match your actual city/country
- No hardcoded "New York" fallback

**Check:**
- Response should have real coordinates
- City and country should be accurate

---

### Test 3: Skin Analysis ✅
**URL:** `http://localhost:3000/upload`

**Steps:**
1. Upload a selfie image
2. Wait for analysis to complete
3. Check results page

**Expected:**
- Analysis completes successfully
- Results show "Overall Health Score" (NOT "Beauty Score")
- Health score is a number 0-100
- Metrics displayed (symmetry, clarity, glow, hydration, texture, tone)
- Strengths, concerns, recommendations shown

**Check Browser Console:**
- Should see: `healthScore` in API response
- Should NOT see: `beautyScore` (or if present, it's for backward compatibility)

---

### Test 4: Product Recommendations (CRITICAL) ✅
**URL:** `http://localhost:3000/products` or `/results`

**Expected:**
- Products load from real sources
- NO hardcoded products with IDs like:
  - `prod-hydration-1`
  - `prod-oily-2`
  - `prod-dry-1`
  - etc.

**Check Browser Console:**
- Should see logs like:
  - `🔄 Step 1: Attempting web scraping for REAL products...`
  - `🔄 Step 2: Attempting Sephora API for REAL products...`
  - `🔄 Step 3: Attempting Gemini AI for product recommendations...`
- Should NOT see:
  - `Using database product recommendations (FALLBACK)`
  - `generateProductRecommendationsSync called`

**Check Products:**
- Product IDs should be like: `gemini-prod-1`, `sephora-123`, `amazon-456`
- Should NOT be: `prod-hydration-1`, `prod-oily-2`
- Product images should be real retailer images
- Product URLs should be real affiliate URLs

---

### Test 5: Product Buttons ✅
**URL:** `http://localhost:3000/products`

**Steps:**
1. Click on a product card
2. Click "View Product" button
3. Click "Visit Website" button (if shown)

**Expected:**
- Product card click opens product URL in new tab
- "View Product" button opens product URL
- "Visit Website" button opens store website or Google Maps
- All links work correctly

---

### Test 6: Store Finder ✅
**URL:** `http://localhost:3000/nearby-stores`

**Expected:**
- Shows nearest store based on your IP
- Store information displays correctly
- "Global Store Finder" section visible (dark theme)
- "Personalized products available at..." section visible
- "Visit Website" button works

**Check:**
- Store name, address, city, country shown
- Distance in km/miles shown
- Store image loads (if available)

---

### Test 7: Doctor Finder ✅
**URL:** `http://localhost:3000/doctors`

**Expected:**
- Finds nearby doctors based on your IP
- Uses OpenStreetMap (not Google Places)
- Shows doctor information
- "Visit Website" button works

---

### Test 8: Navigation ✅
**Test all main pages:**
- `/` - Home page
- `/upload` - Upload page
- `/results` - Results page
- `/dashboard` - Dashboard (requires login)
- `/products` - Products page
- `/challenge` - Challenge page
- `/pricing` - Pricing page

**Expected:**
- All pages load without errors
- Navigation works
- No 404 errors
- Consistent styling

---

## 🔍 Verification Checklist

### ✅ Hardcoded Products Removed
- [ ] No products with IDs starting with `prod-`
- [ ] Products come from web scraping/Sephora API/Gemini AI
- [ ] Browser console shows real product fetching attempts
- [ ] No "FALLBACK - NOT REAL PRODUCTS" messages

### ✅ Health Score (Not Beauty Score)
- [ ] Results page shows "Overall Health Score"
- [ ] API returns `healthScore` field
- [ ] No "beauty score" terminology in UI

### ✅ Real IP Detection
- [ ] Real IP detected (not hardcoded)
- [ ] Location matches actual location
- [ ] No hardcoded "New York" or "Pakistan" locations

### ✅ Product Buttons Work
- [ ] "Visit Website" button works
- [ ] Product cards are clickable
- [ ] "View Product" button works
- [ ] Links open in new tabs

### ✅ Real Product Images
- [ ] No Unsplash placeholder images
- [ ] Images are from real retailers
- [ ] Images load correctly

---

## 📊 Expected API Responses

### `/api/analyze`
```json
{
  "success": true,
  "analysis": {
    "healthScore": 85,  // ✅ healthScore (not beautyScore)
    "skinType": "combination",
    "metrics": { ... },
    "strengths": [ ... ],
    "concerns": [ ... ],
    "recommendations": [ ... ]
  }
}
```

### `/api/nearby-stores`
```json
{
  "success": true,
  "products": [
    {
      "id": "gemini-prod-1",  // ✅ Real ID (not prod-hydration-1)
      "name": "Real Product Name",
      "brand": "Real Brand",
      "imageUrl": "https://retailer.com/real-image.jpg",  // ✅ Real image
      "affiliateUrl": "https://retailer.com/product",  // ✅ Real URL
      "retailer": "Sephora"
    }
  ]
}
```

---

## 🚨 Common Issues & Solutions

### Issue: Still seeing hardcoded products
**Solution:**
1. Restart backend server
2. Clear browser cache
3. Check browser console for logs
4. Verify backend is using updated code

### Issue: Products not loading
**Solution:**
1. Check if backend is running on port 3001
2. Check browser console for errors
3. Verify API keys are configured
4. Check network tab for failed requests

### Issue: Health score not showing
**Solution:**
1. Check API response has `healthScore` field
2. Verify frontend is using `healthScore` (not `beautyScore`)
3. Clear browser cache

---

## ✅ Success Criteria

**All tests pass if:**
1. ✅ No hardcoded products shown
2. ✅ Health score displayed (not beauty score)
3. ✅ Real IP detected
4. ✅ Real location used
5. ✅ Product buttons work
6. ✅ Real product images shown
7. ✅ All pages load correctly
8. ✅ Navigation works

---

**Test Date:** January 2025  
**Status:** Ready for Testing

