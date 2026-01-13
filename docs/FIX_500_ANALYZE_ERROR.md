# Fix 500 Internal Server Error - Analyze API

## Error Explanation

The 500 error occurs because:

1. **API Quota Exceeded (429)**: Your Google Gemini API key has exceeded the free tier quota limit
   - Error: `You exceeded your current quota, please check your plan and billing details`
   - The free tier has a daily/minute limit that has been reached

2. **Incorrect Model Names**: Some model names were incorrect (404 errors)
   - `gemini-2.5-flash`, `gemini-2.5-pro` - These models may not be available
   - `gemini-1.5-flash`, `gemini-pro` - These models are not found in v1beta API

## What Was Fixed

### 1. Updated Model Names
Changed to use only available models that work with the v1beta API:
- `gemini-1.5-flash-latest` (primary)
- `gemini-1.5-pro-latest` (pro version)
- `gemini-1.5-flash` (fallback)
- `gemini-1.5-pro` (pro fallback)

### 2. Improved Quota Error Detection
- Added detection for quota errors (429 status codes)
- Quota errors are now properly identified and handled
- Better error messages for quota issues

### 3. Better Error Messages
- Clear messages when quota is exceeded
- Helpful troubleshooting steps
- Links to check quota and upgrade plans

## Solutions

### Immediate Fix: Wait for Quota Reset
The free tier quota resets periodically (usually every 24 hours or per minute depending on the limit). Wait 30-60 minutes and try again.

### Long-term Fix: Upgrade Your Plan
1. Go to [Google AI Studio](https://aistudio.google.com/apikey)
2. Check your quota usage: [https://ai.dev/usage?tab=rate-limit](https://ai.dev/usage?tab=rate-limit)
3. Upgrade to a paid plan for higher limits
4. Learn more: [Gemini API Rate Limits](https://ai.google.dev/gemini-api/docs/rate-limits)

### Alternative: Use a Different API Key
1. Generate a new API key at [https://aistudio.google.com/apikey](https://aistudio.google.com/apikey)
2. Update `.env.local`:
   ```
   GOOGLE_GEMINI_API_KEY=your_new_key_here
   ```
3. Restart your server

## Testing

After making changes, test the API:
```powershell
node test-gemini-api.js
```

This will show you:
- If the API key is configured
- Which models are available
- If quota is exceeded
- Specific error messages

## Error Messages You'll See

### Quota Exceeded (429)
```
❌ API Quota Exceeded - You have reached your free tier limit
⏰ Wait 30-60 minutes for quota to reset, or
💳 Upgrade your Google Cloud plan for higher limits
```

### Model Not Found (404)
```
⚠️ Gemini model [name] not found, trying next model...
```

### Success
```
✅ Gemini [model] analysis successful!
```

## Files Modified

1. `app/api/analyze/route.ts` - Next.js API route
2. `backend/src/routes/analyze.ts` - Backend API route
3. `app/upload/page.tsx` - Frontend error handling

## Next Steps

1. **Wait for quota reset** (30-60 minutes)
2. **Or upgrade your Google Cloud plan**
3. **Or generate a new API key**
4. **Restart your server** after updating `.env.local`
5. **Test again** with `node test-gemini-api.js`

