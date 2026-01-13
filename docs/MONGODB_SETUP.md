# MongoDB Atlas Database Setup Guide

## Error: "command insert not found" (Error Code 59)

This error means the database `mirrormind` does not exist in your MongoDB Atlas cluster.

## Step-by-Step Fix:

### 1. Go to MongoDB Atlas
- Open: https://cloud.mongodb.com
- Sign in with your account

### 2. Select Your Cluster
- Click on your cluster name (should be `Cluster0`)

### 3. Browse Collections
- In the left sidebar, click **"Browse Collections"**
- OR click the **"Collections"** tab at the top

### 4. Create Database
- You should see a button that says **"Create Database"** or **"Add My Own Data"**
- Click it

### 5. Enter Database Details
- **Database Name**: `mirrormind` (must match exactly)
- **Collection Name**: `users` (or any name like `test`)
- Click **"Create"**

### 6. Verify
- You should now see:
  - Database: `mirrormind`
  - Collection: `users` (or whatever you named it)

### 7. Restart Your Server
- Stop your Next.js server (Ctrl+C)
- Start it again: `npm run dev`

### 8. Test
- Visit: `http://localhost:3000/api/create-db`
- Should show: `{"success":true,...}`

## Alternative: Use MongoDB Compass

If you have MongoDB Compass installed:
1. Connect using your connection string
2. Right-click → Create Database
3. Name: `mirrormind`
4. Create collection: `users`

## Still Having Issues?

Check:
- ✅ Database user has "readWrite" role
- ✅ Your IP is whitelisted (Network Access → Add IP Address)
- ✅ Database name matches exactly: `mirrormind`
- ✅ Connection string includes `/mirrormind` before the `?`


