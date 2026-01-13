# 🧪 End-to-End Test Plan: Recommended Products, Nearest Doctor, Nearest Shop

**Date:** January 2025  
**Test Type:** Comprehensive End-to-End Testing  
**Features:** Recommended Products, Nearest Doctor, Nearest Shop

---

## Test Overview

### Features to Test:
1. **Recommended Products** - Product recommendations based on skin analysis
2. **Nearest Doctor** - Finding nearby dermatologists based on IP location
3. **Nearest Shop** - Finding nearby skincare stores based on IP location

---

## Test 1: Recommended Products ✅

### Test Flow:
1. User completes skin analysis
2. System detects user's IP address
3. System fetches personalized product recommendations
4. Products are filtered by nearest store location
5. Products are displayed on results page

### Test Steps:
1. **IP Detection:**
   - [ ] Frontend fetches real IP from `api.ipify.org`
   - [ ] IP is passed to `/api/nearby-stores`
   - [ ] Backend receives and uses the IP

2. **Product Recommendations:**
   - [ ] User email is passed to API
   - [ ] Backend `/api/products/recommended` is called
   - [ ] Products are fetched from:
     - Web scraping (primary)
     - Sephora API (secondary)
     - Gemini AI (tertiary)
   - [ ] NO hardcoded products are returned

3. **Product Filtering:**
   - [ ] Products are filtered by nearest store retailer
   - [ ] Products are filtered by country code
   - [ ] Only matching products are shown

4. **Product Display:**
   - [ ] Products show on results page
   - [ ] Product images are real (not placeholders)
   - [ ] Product buttons work ("View Product", "Visit Website")
   - [ ] Product cards are clickable

### Expected Results:
- ✅ Real products from web scraping/API/Gemini AI
- ✅ Products match nearest store location
- ✅ No hardcoded products
- ✅ All buttons functional

---

## Test 2: Nearest Doctor ✅

### Test Flow:
1. User visits `/doctors` page
2. System detects user's IP address
3. System geolocates IP to get city/country
4. System searches for nearby doctors using OpenStreetMap
5. Doctors are displayed with distance and details

### Test Steps:
1. **IP Detection:**
   - [ ] Frontend fetches real IP from `api.ipify.org`
   - [ ] IP is passed to `/api/nearby-doctors`
   - [ ] Backend receives and uses the IP

2. **Location Detection:**
   - [ ] IP is geolocated using `/api/location`
   - [ ] Real city and country are returned
   - [ ] Coordinates (latitude, longitude) are accurate

3. **Doctor Search:**
   - [ ] OpenStreetMap Overpass API is queried
   - [ ] Nominatim API is used as fallback
   - [ ] Real doctors are found (not hardcoded)

4. **Doctor Display:**
   - [ ] Doctors show on `/doctors` page
   - [ ] Doctor distance is calculated correctly
   - [ ] Doctor details (name, address, phone) are shown
   - [ ] "Visit Website" button works (if available)

### Expected Results:
- ✅ Real doctors from OpenStreetMap
- ✅ Accurate location detection
- ✅ Correct distance calculations
- ✅ All buttons functional

---

## Test 3: Nearest Shop ✅

### Test Flow:
1. User visits `/nearby-stores` or `/results` page
2. System detects user's IP address
3. System geolocates IP to get city/country
4. System finds nearest store from database
5. Store and products are displayed

### Test Steps:
1. **IP Detection:**
   - [ ] Frontend fetches real IP from `api.ipify.org`
   - [ ] IP is passed to `/api/nearby-stores`
   - [ ] Backend receives and uses the IP

2. **Location Detection:**
   - [ ] IP is geolocated using `/api/location`
   - [ ] Real city and country are returned
   - [ ] Coordinates (latitude, longitude) are accurate

3. **Store Finding:**
   - [ ] Nearest store is calculated from coordinates
   - [ ] Distance is calculated correctly
   - [ ] Store details are accurate

4. **Store Display:**
   - [ ] Store shows on page
   - [ ] Store name, address, city, country are shown
   - [ ] Distance in km and miles is shown
   - [ ] "Visit Website" button works
   - [ ] Store image loads correctly

5. **Product Integration:**
   - [ ] Products are filtered by store retailer
   - [ ] Products are filtered by country code
   - [ ] Products match the store location

### Expected Results:
- ✅ Accurate nearest store detection
- ✅ Correct distance calculations
- ✅ Products match store location
- ✅ All buttons functional

---

## Integration Tests

### Test: Complete User Journey
1. User uploads image → Analysis completes
2. User views results → Products load
3. User clicks "Find Nearest Store" → Store found
4. User clicks "Find Doctors" → Doctors found
5. All features work together seamlessly

### Test: Error Handling
1. **No IP detected:**
   - [ ] Error message shown
   - [ ] User can retry

2. **Location detection fails:**
   - [ ] Fallback location used
   - [ ] Error message shown

3. **No products found:**
   - [ ] "No products available" message
   - [ ] No hardcoded products shown

4. **No doctors found:**
   - [ ] "No doctors found" message
   - [ ] Troubleshooting tips shown

5. **No stores found:**
   - [ ] Error message shown
   - [ ] User can retry

---

## Performance Tests

### Test: Response Times
- [ ] IP detection: < 2 seconds
- [ ] Location detection: < 5 seconds
- [ ] Product recommendations: < 30 seconds
- [ ] Doctor search: < 15 seconds
- [ ] Store finding: < 5 seconds

### Test: Timeout Handling
- [ ] API calls have timeouts
- [ ] Timeout errors are handled gracefully
- [ ] User sees clear error messages

---

## Security Tests

### Test: Input Validation
- [ ] IP addresses are validated
- [ ] Email addresses are validated
- [ ] No SQL injection possible
- [ ] No XSS vulnerabilities

### Test: Data Privacy
- [ ] IP addresses are not logged unnecessarily
- [ ] User emails are handled securely
- [ ] No sensitive data exposed

---

## Browser Compatibility Tests

### Test: Different Browsers
- [ ] Chrome
- [ ] Firefox
- [ ] Safari
- [ ] Edge

### Test: Mobile Devices
- [ ] iOS Safari
- [ ] Android Chrome
- [ ] Responsive design works

---

## Test Checklist Summary

### Recommended Products:
- [ ] IP detection works
- [ ] Product recommendations load
- [ ] Products are real (not hardcoded)
- [ ] Products match store location
- [ ] Product buttons work
- [ ] Product images are real

### Nearest Doctor:
- [ ] IP detection works
- [ ] Location detection works
- [ ] Doctors are found
- [ ] Doctors are real (not hardcoded)
- [ ] Distance is calculated correctly
- [ ] Doctor buttons work

### Nearest Shop:
- [ ] IP detection works
- [ ] Location detection works
- [ ] Nearest store is found
- [ ] Distance is calculated correctly
- [ ] Store details are accurate
- [ ] Store buttons work
- [ ] Products match store

---

## Success Criteria

**All tests pass if:**
1. ✅ All three features work end-to-end
2. ✅ Real data is used (no hardcoded values)
3. ✅ IP detection is accurate
4. ✅ Location detection is accurate
5. ✅ All buttons and links work
6. ✅ Error handling is graceful
7. ✅ Performance is acceptable
8. ✅ No security vulnerabilities

---

**Test Status:** Ready for Execution  
**Next Step:** Run actual tests and document results

