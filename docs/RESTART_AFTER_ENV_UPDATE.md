# Restart Server After Updating .env.local

## ⚠️ IMPORTANT: Restart Required

After updating `.env.local`, you **MUST** restart your Next.js server for changes to take effect!

## Steps to Restart:

1. **Stop the current server**:
   - Press `Ctrl+C` in the terminal running `npm run dev`
   - Wait for it to fully stop

2. **Start the server again**:
   ```bash
   npm run dev
   ```

3. **Check the server logs**:
   - Look for: `✅ MongoDB connected successfully`
   - Should NOT see: `bad auth` or `Authentication failed`

## If Still Getting Authentication Errors:

### Verify Password in MongoDB Atlas:

1. Go to: https://cloud.mongodb.com
2. Click **"Database Access"**
3. Find user: **`user_03`**
4. Click **"Edit"**
5. Click **"Edit Password"**
6. **Check or reset** the password
7. **Copy the exact password** (no spaces, case-sensitive)
8. **Update `.env.local`** with the correct password
9. **Restart server again**

### Test Connection:

After restarting, visit:
```
http://localhost:3000/api/create-db
```

Should show:
```json
{
  "success": true,
  "writePermissions": "verified"
}
```

## Common Issues:

- ❌ **Forgot to restart server** → Restart it!
- ❌ **Password mismatch** → Reset in MongoDB Atlas
- ❌ **Username wrong** → Check exact spelling in Database Access
- ❌ **Special characters** → May need URL encoding


