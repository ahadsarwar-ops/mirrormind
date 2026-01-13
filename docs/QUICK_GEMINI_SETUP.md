# Quick Gemini API Key Setup

## ✅ Your .env.local file exists!

## Step 1: Get Your API Key

1. **Visit**: https://aistudio.google.com/apikey
2. **Sign in** with your Google account
3. **Click "Create API Key"**
4. **Copy the key** (starts with `AIzaSy...`)

## Step 2: Update .env.local

Open `.env.local` in your project root and find this line:

```env
GOOGLE_GEMINI_API_KEY=AIzaSyCb7ilMsM9KSu_PusXX7DxOGrh1AuaeN-E
```

**Replace the value** with your actual API key:

```env
GOOGLE_GEMINI_API_KEY=your_actual_key_here
```

**Important**:
- ✅ No quotes around the key
- ✅ No spaces before/after `=`
- ✅ Save the file

## Step 3: Test Your Key

Run this command to test:

```powershell
node test-gemini-api.js
```

**Expected Success Output**:
```
✅ Gemini API Key is VALID!
```

## Step 4: Restart Servers

After updating the key:

1. **Stop servers** (Ctrl+C)
2. **Restart backend**: `cd backend && npm run dev`
3. **Restart frontend**: `npm run dev` (in new terminal)

## Verify It's Working

When you start the backend, you should see:
```
✅ GOOGLE_GEMINI_API_KEY: AIzaSy... (loaded)
```

## Need Help?

See `GEMINI_API_KEY_SETUP.md` for detailed instructions.

