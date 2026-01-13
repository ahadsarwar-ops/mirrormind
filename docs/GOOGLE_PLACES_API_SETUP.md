# Google Places API Setup for Real Doctor Data

## Overview

The doctor finder now uses **REAL data** from Google Places API. No more sample data!

## Step 1: Get Google Places API Key

1. **Go to Google Cloud Console**
   - Visit: https://console.cloud.google.com/
   - Sign in with your Google account

2. **Create a New Project** (or select existing)
   - Click "Select a project" → "New Project"
   - Name it: "MirrorMind" (or any name)
   - Click "Create"

3. **Enable Places API**
   - Go to: https://console.cloud.google.com/apis/library
   - Search for "Places API"
   - Click on "Places API"
   - Click "Enable"

4. **Create API Key**
   - Go to: https://console.cloud.google.com/apis/credentials
   - Click "Create Credentials" → "API Key"
   - Copy your API key (starts with `AIza...`)

5. **Restrict API Key** (Recommended for security)
   - Click on your API key to edit
   - Under "API restrictions", select "Restrict key"
   - Choose "Places API" only
   - Under "Application restrictions", you can restrict by IP or HTTP referrer
   - Click "Save"

## Step 2: Add to .env.local

Open your `.env.local` file and add:

```env
GOOGLE_PLACES_API_KEY=your_api_key_here
```

**Example:**
```env
GOOGLE_PLACES_API_KEY=AIzaSyCb7ilMsM9KSu_PusXX7DxOGrh1AuaeN-E
```

**Important:**
- ✅ No quotes around the key
- ✅ No spaces before/after `=`
- ✅ Replace `your_api_key_here` with your actual key

## Step 3: Restart Your Servers

After adding the API key:

1. **Stop your servers** (Ctrl+C)
2. **Restart backend**: `cd backend && npm run dev`
3. **Restart frontend**: `npm run dev` (in new terminal)

## Step 4: Test It

1. Go to `/doctors` page
2. You should see **REAL doctors** from Google Places API
3. Check the console - you should see: `✅ Found X REAL doctors from Google Places API`

## What You Get with Real Data

✅ **Real doctor names** from Google Places  
✅ **Actual addresses** verified by Google  
✅ **Real phone numbers** (when available)  
✅ **Actual websites** (when available)  
✅ **Real ratings and reviews** from Google  
✅ **Opening hours** (when available)  
✅ **Accurate distances** from your location  
✅ **Verified locations** on Google Maps  

## Pricing

- **Free Tier**: $200 credit per month
- **Places API (Nearby Search)**: $32 per 1000 requests
- **Places API (Place Details)**: $17 per 1000 requests
- **With $200 credit**: ~6,000 searches + ~11,000 details = **Free for most use cases**

## Alternative: OpenStreetMap (Free)

If you don't want to use Google Places API, the system will automatically try OpenStreetMap (completely free, no API key needed). However, OpenStreetMap data may be less complete than Google Places.

## Troubleshooting

### "No doctors found"
- Check that Places API is enabled in Google Cloud Console
- Verify your API key is correct
- Check API key restrictions (make sure Places API is allowed)
- Check your Google Cloud billing (free tier should work)

### "API key invalid"
- Verify the key in `.env.local` is correct
- Make sure there are no extra spaces or quotes
- Restart your servers after adding the key

### "Quota exceeded"
- You've used your free $200 credit
- Wait for next month, or upgrade your Google Cloud plan

## Need Help?

- Google Places API Docs: https://developers.google.com/maps/documentation/places/web-service
- Google Cloud Console: https://console.cloud.google.com/
- API Status: Check https://status.cloud.google.com/

