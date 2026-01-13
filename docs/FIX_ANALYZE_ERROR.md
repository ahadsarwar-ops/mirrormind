# Fix "Both Gemini and Replicate APIs Failed" Error
# ===================================================

## Error Explanation:
The analyze API endpoint requires either:
1. **Google Gemini API** (recommended) - for AI image analysis
2. **Replicate API** (fallback) - alternative AI service

Both APIs are failing, which means:
- Gemini API key might be invalid or expired
- API calls are being rejected
- Network/connectivity issues
- API quota exceeded

## Current Status:
✅ Gemini API Key: Configured in .env.local
❌ Replicate API Token: Not configured

## Solution Steps:

### Step 1: Verify Gemini API Key
1. Check your .env.local file has:
   ```
   GOOGLE_GEMINI_API_KEY=your_actual_api_key_here
   ```

2. Verify the key is valid:
   - Go to: https://aistudio.google.com/apikey
   - Check if your API key is active
   - Generate a new key if needed

3. Make sure there are NO quotes around the key:
   ❌ Wrong: GOOGLE_GEMINI_API_KEY="AIzaSy..."
   ✅ Correct: GOOGLE_GEMINI_API_KEY=AIzaSy...

### Step 2: Check Server Logs
When you try to analyze an image, check your server terminal for:
- Gemini API error messages
- Error codes (401 = invalid key, 429 = quota exceeded, etc.)
- Network errors

### Step 3: Test Gemini API Directly
Run this to test your API key:
```powershell
node test-gemini-api.js
```

### Step 4: Alternative - Configure Replicate
If Gemini continues to fail, add Replicate as fallback:

1. Sign up at: https://replicate.com
2. Get your API token
3. Add to .env.local:
   ```
   REPLICATE_API_TOKEN=your_replicate_token_here
   ```

### Step 5: Restart Server
After updating .env.local:
1. Stop your server (Ctrl+C)
2. Restart: npm run dev
3. Try analyzing again

## Common Issues:

### Issue: Invalid API Key
**Solution**: Generate a new key at https://aistudio.google.com/apikey

### Issue: API Quota Exceeded
**Solution**: 
- Check your Google Cloud quota
- Wait for quota reset
- Upgrade your plan if needed

### Issue: Wrong Model Name
**Solution**: The code tries multiple models automatically, but if all fail, check Google's available models

### Issue: Network/Connectivity
**Solution**: 
- Check internet connection
- Check firewall settings
- Verify API endpoints are accessible

## Debugging:
Check server terminal output when analyzing - it now shows detailed error messages including:
- Error name
- Error code
- Error status
- Error message

This will help identify the exact issue.

