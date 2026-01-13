# Google Gemini API Key Setup Guide

## Step 1: Get Your Gemini API Key

1. **Visit Google AI Studio**
   - Go to: https://aistudio.google.com/apikey
   - Sign in with your Google account

2. **Create API Key**
   - Click "Create API Key" button
   - Select "Create API key in new project" (or choose existing project)
   - Copy your API key (starts with `AIzaSy...`)

3. **Important Notes**
   - Keep your API key secret - never commit it to Git
   - The key is free but has usage limits
   - You can create multiple keys if needed

## Step 2: Configure in Your Project

### Option A: Create .env.local File (Recommended)

1. **Create `.env.local` file** in the project root directory:
   ```
   C:\Users\wahab waqar\Downloads\mirrormind\mirrormind\mirrormind\.env.local
   ```

2. **Add your API key**:
   ```env
   GOOGLE_GEMINI_API_KEY=your_actual_api_key_here
   ```

   **Important**: 
   - Replace `your_actual_api_key_here` with your actual key
   - Do NOT use quotes around the key
   - Do NOT add spaces before or after the `=`

   ✅ **Correct**: `GOOGLE_GEMINI_API_KEY=AIzaSyCb7ilMsM9KSu_PusXX7DxOGrh1AuaeN-E`
   ❌ **Wrong**: `GOOGLE_GEMINI_API_KEY="AIzaSyCb7ilMsM9KSu_PusXX7DxOGrh1AuaeN-E"`
   ❌ **Wrong**: `GOOGLE_GEMINI_API_KEY = AIzaSyCb7ilMsM9KSu_PusXX7DxOGrh1AuaeN-E`

3. **Save the file**

### Option B: Use env.template

1. Copy `env.template` to `.env.local`:
   ```powershell
   Copy-Item env.template .env.local
   ```

2. Edit `.env.local` and replace the placeholder key with your actual key

## Step 3: Verify Configuration

### Test the API Key

Run the test script:
```powershell
node test-gemini-api.js
```

**Expected Output (Success)**:
```
========================================
Testing Google Gemini API Key
========================================

[*] API Key found
    Length: 39 characters
    Starts with: AIzaSyCb7ilMsM...

[*] Testing API connection...
[*] Trying model: gemini-2.0-flash...
✅ Model gemini-2.0-flash is working!
   Response: API key is working...

========================================
✅ Gemini API Key is VALID!
========================================
```

**If it fails**, check:
- API key is correct (no typos)
- No quotes around the key in .env.local
- Internet connection is working
- API quota hasn't been exceeded

### Check Backend Server

When you start the backend server, you should see:
```
📋 Environment Variables Status:
   📁 .env.local path: C:\Users\...\mirrormind\.env.local
   ✅ .env.local file found
   ✅ GOOGLE_GEMINI_API_KEY: AIzaSyCb7ilMsM... (loaded)
```

## Step 4: Restart Your Servers

After adding/updating the API key:

1. **Stop all running servers** (Ctrl+C)
2. **Restart the backend**:
   ```powershell
   cd backend
   npm run dev
   ```
3. **Restart the frontend** (in a new terminal):
   ```powershell
   npm run dev
   ```

## Where Gemini API is Used

The Gemini API key is used in:

1. **Image Analysis** (`app/api/analyze/route.ts`)
   - Analyzes uploaded selfies
   - Generates beauty scores and skin metrics

2. **Product Recommendations** (`backend/src/utils/productRecommendations.ts`)
   - Generates personalized product recommendations
   - Uses real product data from retailers

3. **AI Explanations** (`app/api/explain/route.ts`)
   - Explains analysis results in natural language

## Troubleshooting

### Issue: "GOOGLE_GEMINI_API_KEY: Not found"

**Solution**:
- Make sure `.env.local` exists in the project root
- Check the file name is exactly `.env.local` (not `.env` or `.env.local.txt`)
- Verify the key is on a single line: `GOOGLE_GEMINI_API_KEY=your_key_here`

### Issue: "Invalid API key" or "401 Unauthorized"

**Solution**:
- Verify your key at: https://aistudio.google.com/apikey
- Make sure you copied the entire key (usually 39 characters)
- Generate a new key if the old one is invalid

### Issue: "API quota exceeded" or "429 Too Many Requests"

**Solution**:
- Check your Google Cloud quota: https://console.cloud.google.com/apis/api/generativelanguage.googleapis.com/quotas
- Wait for quota reset (usually daily)
- Consider upgrading your plan if needed

### Issue: Key works in test but not in app

**Solution**:
- Make sure you restarted the server after adding the key
- Check server logs for specific error messages
- Verify the key is in the root `.env.local`, not in `backend/.env.local`

## Security Notes

⚠️ **IMPORTANT**: 
- Never commit `.env.local` to Git (it's already in `.gitignore`)
- Don't share your API key publicly
- If you accidentally commit it, regenerate a new key immediately
- Use different keys for development and production

## Next Steps

Once configured:
1. ✅ Test the API key with `node test-gemini-api.js`
2. ✅ Try uploading a selfie for analysis
3. ✅ Check that product recommendations work
4. ✅ Verify AI explanations are generated

Your Gemini API is now configured! 🎉

