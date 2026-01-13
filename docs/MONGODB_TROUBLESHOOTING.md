# MongoDB Permission Troubleshooting Guide

## Error: "Database write permission denied"

Follow these steps **in order** to fix the issue:

## Step 1: Verify User Permissions

1. Go to: https://cloud.mongodb.com
2. Click **"Database Access"** (left sidebar)
3. Find user: **`user_03`**
4. Click **"Edit"** (pencil icon)
5. Check **"Database User Privileges"**:
   - Should show: **"Built-in Role: readWrite"** or **"readWriteAnyDatabase"**
   - If it shows "Read" only → **CHANGE IT**
6. To change:
   - Click **"Edit"** on the role
   - Select **"Built-in Role"**
   - Choose **"readWrite"** (or "readWriteAnyDatabase")
   - Click **"Update User"**
   - Click **"Update User"** again to save
7. **Wait 1-2 minutes** for changes to propagate

## Step 2: Whitelist IP Address (CRITICAL)

1. Click **"Network Access"** (left sidebar)
2. Check if your IP is listed:
   - If you see `0.0.0.0/0` → You're good (allows all IPs)
   - If you see your specific IP → You're good
   - If list is empty → **ADD YOUR IP**
3. To add IP:
   - Click **"Add IP Address"**
   - **For Development**: Click **"Allow Access from Anywhere"**
     - This adds `0.0.0.0/0` (allows all IPs)
     - ⚠️ Only for development/testing
   - **For Production**: Click **"Add Current IP Address"**
     - Adds only your current IP
     - ✅ More secure
   - Click **"Confirm"**
4. **Wait 1-2 minutes** for changes to take effect

## Step 3: Verify Database Exists

1. Click **"Browse Collections"**
2. Verify you see:
   - Database: **`mirrormind`**
   - Collection: **`users`** (or whatever you created)
3. If database doesn't exist:
   - Click **"Create Database"**
   - Database Name: `mirrormind`
   - Collection Name: `users`
   - Click **"Create"**

## Step 4: Check Connection String

Verify your `.env.local` has:
```
MONGODB_URI=mongodb+srv://user_03:IGWZ8ue1K8l6I4iq@cluster0.64h5g3m.mongodb.net/mirrormind?retryWrites=true&w=majority
```

## Common Issues & Solutions

### Issue: Error Code 13 (Unauthorized)
- **Cause**: User doesn't have write permissions
- **Fix**: Give user "readWrite" role (Step 1)

### Issue: Error Code 59 (Command not found)
- **Cause**: Database doesn't exist
- **Fix**: Create database manually (Step 3)

### Issue: Connection timeout
- **Cause**: IP not whitelisted
- **Fix**: Whitelist IP address (Step 2)

## Testing After Fix

1. **Restart your server**:
   ```bash
   # Stop (Ctrl+C) and restart
   npm run dev
   ```

2. **Test connection**:
   - Visit: `http://localhost:3000/api/create-db`
   - Should show: `{"success":true,"writePermissions":"verified"}`

3. **Check server logs**:
   - Look for: `✅ Write permissions verified`
   - If you see errors, check the error code

## Still Not Working?

Check your server terminal logs for:
- Error code (13 = permissions, 59 = database doesn't exist)
- Error message details
- Connection status

Share the exact error code and message for more help.


