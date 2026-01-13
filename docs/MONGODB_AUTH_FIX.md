# MongoDB Authentication Error Fix Guide

## Error: "bad auth : authentication failed"

This error occurs when MongoDB Atlas cannot authenticate your database user credentials.

## Quick Fix Steps

### Step 1: Verify Your MongoDB Atlas Credentials

1. Go to [MongoDB Atlas](https://cloud.mongodb.com)
2. Log in to your account
3. Navigate to **Database Access** (left sidebar)
4. Find your database user (e.g., `wahab098756_db_user`)
5. Click **Edit** on the user
6. Verify the username matches your `.env.local` file

### Step 2: Reset Database User Password

1. In **Database Access**, click **Edit** on your user
2. Click **Edit Password**
3. **IMPORTANT**: Create a password **WITHOUT** special characters for easier setup
   - ✅ Good: `MySecurePassword123`
   - ❌ Avoid: `MySecure@Password#123` (special chars need encoding)
4. Click **Update User**

### Step 3: Update Your .env.local File

1. Open `.env.local` in the project root
2. Update the `MONGODB_URI` line with your new password:

```env
MONGODB_URI=mongodb+srv://wahab098756_db_user:YOUR_NEW_PASSWORD@cluster0.64h5g3m.mongodb.net/mirrormind?retryWrites=true&w=majority
```

**Important Notes:**
- Replace `YOUR_NEW_PASSWORD` with your actual password
- Do NOT add quotes around the connection string
- Do NOT add extra spaces
- If your password has special characters, the code will auto-encode them

### Step 4: Check IP Whitelist

1. In MongoDB Atlas, go to **Network Access** (left sidebar)
2. Click **Add IP Address**
3. For development, add `0.0.0.0/0` (allows all IPs)
   - ⚠️ **Security Warning**: Only use this for development!
4. For production, add your specific server IP address
5. Click **Confirm**

### Step 5: Verify Database User Permissions

1. In **Database Access**, click **Edit** on your user
2. Under **Database User Privileges**, ensure:
   - User has **"Atlas admin"** role, OR
   - User has **"readWrite"** role on the `mirrormind` database
3. Click **Update User**

### Step 6: Restart Your Server

After updating `.env.local`:
1. Stop your Next.js server (Ctrl+C)
2. Stop your backend server (if running)
3. Restart both servers
4. Try creating a challenge again

## Common Issues

### Issue: Password Contains Special Characters

**Solution**: The code now automatically URL-encodes special characters. However, if you still have issues:
- Reset password to one without special characters
- Or manually encode: `@` becomes `%40`, `#` becomes `%23`, etc.

### Issue: Connection String Has Quotes

**Wrong:**
```env
MONGODB_URI="mongodb+srv://..."
```

**Correct:**
```env
MONGODB_URI=mongodb+srv://...
```

### Issue: Extra Spaces

**Wrong:**
```env
MONGODB_URI = mongodb+srv://...
```

**Correct:**
```env
MONGODB_URI=mongodb+srv://...
```

## Testing Your Connection

After fixing, check your server console logs. You should see:
```
✅ MongoDB connected successfully
📊 Database: mirrormind
🔌 Connection state: 1
```

If you still see authentication errors, double-check:
1. Username is correct (case-sensitive)
2. Password is correct (case-sensitive)
3. No extra spaces or quotes in connection string
4. IP address is whitelisted
5. Database user has proper permissions

## Still Having Issues?

1. Check server console logs for detailed error messages
2. Verify `.env.local` file is in the project root (not in a subdirectory)
3. Make sure you're editing the correct `.env.local` file
4. Try creating a completely new database user with a simple password
5. Verify your MongoDB Atlas cluster is running (not paused)

## Need Help?

Check the server console output - it now provides detailed troubleshooting steps when authentication fails.
