# Debug 500 Error - Unable to Load Products

## Quick Checks

### 1. Is Backend Server Running?
Check if your backend server is running on port 3001:
```powershell
# Check if port 3001 is in use
netstat -ano | findstr :3001
```

If not running, start it:
```powershell
cd backend
npm run dev
```

### 2. Check Server Terminal Logs
Look at your **Next.js server terminal** (where you ran `npm run dev`) for error messages. You should see:
- `❌ Nearby stores API error:` - This will show the actual error
- `❌ Location API error:` - If location detection failed
- `❌ Backend API error:` - If backend connection failed
- `❌ Gemini API error:` - If Gemini product generation failed

### 3. Common Error Causes

#### A. Backend Not Running
**Symptom**: `Failed to connect to product service`
**Fix**: Start backend server on port 3001

#### B. Location API Timeout/Rate Limit
**Symptom**: `Location API service unavailable` or timeout
**Fix**: Wait a few minutes and try again, or check geolocation API status

#### C. Gemini API Quota Exceeded
**Symptom**: `API quota exceeded` or `429 Too Many Requests`
**Fix**: 
- Wait 30-60 minutes for quota reset
- Or upgrade your Google Cloud plan
- Check quota: https://ai.dev/usage?tab=rate-limit

#### D. Database Connection Issue
**Symptom**: `Failed to connect to database` or MongoDB errors
**Fix**: Check your MongoDB connection string in `.env.local`

#### E. User Not Logged In / No Analysis
**Symptom**: `No recommendations available` or `Authentication required`
**Fix**: 
- Make sure you're logged in
- Complete a skin analysis first

## How to Debug

1. **Check Browser Console** (F12):
   - Look for detailed error messages
   - Check the Network tab to see which API call failed

2. **Check Server Terminal**:
   - Look for error logs starting with `❌`
   - Check for stack traces

3. **Test Backend Directly**:
   ```powershell
   # Test if backend is responding
   curl http://localhost:3001/health
   ```

4. **Test Location API**:
   ```powershell
   # Test location detection
   curl http://localhost:3000/api/location?ip=182.185.162.167
   ```

## Recent Improvements

✅ **Increased timeout** from 3s to 10s for Gemini AI product generation
✅ **Better error messages** with detailed troubleshooting
✅ **Improved fallback handling** for location API errors
✅ **Enhanced error logging** in console

## Next Steps

1. **Check your server terminal** for the exact error message
2. **Verify backend is running** on port 3001
3. **Check if you're logged in** and have completed an analysis
4. **Look for specific error messages** in the browser console (F12)

The improved error handling will now show more detailed error messages to help identify the issue.

