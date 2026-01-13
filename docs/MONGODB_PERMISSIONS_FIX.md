# MongoDB Atlas Permission Fix Guide

## Error: "Database write permission denied"

This error means your database user doesn't have write permissions or your IP isn't whitelisted.

## Fix Step 1: Check Database User Permissions

1. Go to MongoDB Atlas: https://cloud.mongodb.com
2. Click **"Database Access"** in the left sidebar
3. Find your user: `wahab098756_db_user`
4. Click **"Edit"** (pencil icon)
5. Under **"Database User Privileges"**, check:
   - Should have: **"Built-in Role: readWrite"** or **"readWriteAnyDatabase"**
   - If it says "Read" only → Change to **"Read and write"**
6. Click **"Update User"**

## Fix Step 2: Whitelist Your IP Address

1. In MongoDB Atlas, click **"Network Access"** in the left sidebar
2. Click **"Add IP Address"**
3. Choose one:
   - **Option A (Development)**: Click **"Allow Access from Anywhere"**
     - This adds `0.0.0.0/0` (allows all IPs)
     - ⚠️ Only for development/testing
   - **Option B (Secure)**: Click **"Add Current IP Address"**
     - This adds only your current IP
     - ✅ More secure
4. Click **"Confirm"**
5. Wait 1-2 minutes for changes to take effect

## Fix Step 3: Verify Database Exists

1. Click **"Browse Collections"**
2. Verify you see:
   - Database: `mirrormind`
   - Collection: `users` (or whatever you created)

## Quick Checklist

- [ ] Database user has "readWrite" role
- [ ] IP address is whitelisted (or 0.0.0.0/0 for development)
- [ ] Database `mirrormind` exists
- [ ] At least one collection exists in the database
- [ ] Waited 1-2 minutes after making changes

## After Fixing

1. Restart your Next.js server:
   ```bash
   # Stop (Ctrl+C) and restart
   npm run dev
   ```

2. Test again:
   - Visit: `http://localhost:3000/api/create-db`
   - Should show: `{"success":true,...}`

3. Try signing up again

## Still Not Working?

Check the server terminal logs for more detailed error messages. The error code will help identify the exact issue:
- Error code 13 = Unauthorized (permissions)
- Error code 59 = Database doesn't exist
- Error code 8000 = IP not whitelisted


