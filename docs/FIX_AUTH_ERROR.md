# Fix MongoDB Authentication Error - Step by Step

## Error: "bad auth : Authentication failed"

This means the password in MongoDB Atlas doesn't match what's in your `.env.local` file.

## ✅ SOLUTION: Reset Password in MongoDB Atlas

### Step 1: Go to MongoDB Atlas
1. Open: https://cloud.mongodb.com
2. Sign in

### Step 2: Reset Password
1. Click **"Database Access"** (left sidebar)
2. Find user: **`user_03`**
3. Click **"Edit"** (pencil icon)
4. Click **"Edit Password"**
5. **Enter the password**: `IGWZ8ue1K8l6I4iq`
   - Make sure it matches EXACTLY (case-sensitive, no spaces)
6. Click **"Update User"**
7. Wait a few seconds for changes to propagate

### Step 3: Verify .env.local
Your `.env.local` should have:
```env
MONGODB_URI=mongodb+srv://user_03:IGWZ8ue1K8l6I4iq@cluster0.64h5g3m.mongodb.net/mirrormind?retryWrites=true&w=majority
DATABASE_URL=mongodb+srv://user_03:IGWZ8ue1K8l6I4iq@cluster0.64h5g3m.mongodb.net/mirrormind?retryWrites=true&w=majority
```

### Step 4: Restart Server
1. Stop server: `Ctrl+C`
2. Start again: `npm run dev`
3. Check logs for: `✅ MongoDB connected successfully`

## Alternative: Create New User

If resetting doesn't work, create a fresh user:

1. **Database Access** → **"Add New Database User"**
2. **Authentication Method**: Password
3. **Username**: `mirrormind_user` (or any name)
4. **Password**: `MirrorMind2024!` (or any strong password - SAVE IT!)
5. **Built-in Role**: `readWrite` or `readWriteAnyDatabase`
6. Click **"Add User"**
7. Update `.env.local` with new credentials
8. Restart server

## Test Connection

After resetting password and restarting:
- Visit: `http://localhost:3000/api/create-db`
- Should show: `{"success":true}`

## Still Not Working?

1. **Double-check username** - must match exactly (case-sensitive)
2. **Double-check password** - no extra spaces, exact match
3. **Check for special characters** - may need URL encoding
4. **Verify user exists** in Database Access
5. **Check IP whitelist** - Network Access → Add IP Address


