# Diagnose Analyze API 500 Error

## Quick Check: Did you restart your server?

**IMPORTANT**: After updating `.env.local` with a new API key, you MUST restart your server!

### To Restart:
1. **Stop your current server** (press `Ctrl+C` in the terminal where it's running)
2. **Restart the server**:
   ```powershell
   npm run dev
   ```
3. **Also restart the backend** (if running separately):
   ```powershell
   cd backend
   npm run dev
   ```

## Check Server Logs

When you try to analyze an image, check your **server terminal** (not browser console) for:

### If you see:
```
⚠️ Gemini API not configured - GOOGLE_GEMINI_API_KEY missing
```
→ **Server hasn't picked up the new API key** - Restart the server!

### If you see:
```
❌ Gemini model [name] - QUOTA EXCEEDED
```
→ **API quota exceeded** - Wait 30-60 minutes or upgrade plan

### If you see:
```
❌ All Gemini models failed
```
→ Check the specific error message that follows

## Test Your API Key

Run this to verify your key is working:
```powershell
node test-gemini-api.js
```

## Common Issues

### 1. Server Not Restarted
**Symptom**: Still getting 500 errors after updating `.env.local`
**Fix**: Restart your server (see above)

### 2. API Quota Exceeded
**Symptom**: Error message includes "quota" or "429"
**Fix**: 
- Wait 30-60 minutes for quota reset
- Or upgrade your Google Cloud plan
- Check quota: https://ai.dev/usage?tab=rate-limit

### 3. Invalid API Key
**Symptom**: Error message includes "401" or "unauthorized"
**Fix**: 
- Verify key at: https://aistudio.google.com/apikey
- Generate a new key if needed
- Make sure there are NO quotes around the key in `.env.local`

### 4. Wrong Model Names
**Symptom**: Error message includes "404" or "not found"
**Fix**: Already fixed in the code - models updated to:
- `gemini-1.5-flash-latest`
- `gemini-1.5-pro-latest`
- `gemini-1.5-flash`
- `gemini-1.5-pro`

## Current API Key Status

Your current API key in `.env.local`:
```
GOOGLE_GEMINI_API_KEY=AIzaSyB0z76KUUm26CPBJZG_qZVPRoZaxz69qlk
```

## Next Steps

1. **Restart your server** (most likely fix!)
2. **Check server terminal** for specific error messages
3. **Test API key**: `node test-gemini-api.js`
4. **If quota exceeded**: Wait or upgrade plan
5. **If still failing**: Check server logs for the exact error

