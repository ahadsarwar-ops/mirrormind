# Get Correct MongoDB Connection String

## Step-by-Step Guide to Get Your Connection String

### Method 1: Copy from MongoDB Atlas (Recommended)

1. **Go to MongoDB Atlas**: https://cloud.mongodb.com
2. **Click "Database"** in the left sidebar
3. **Click "Connect"** button on your cluster
4. **Choose "Connect your application"**
5. **Copy the connection string** - it will look like:
   ```
   mongodb+srv://<username>:<password>@cluster0.xxx.mongodb.net/?appName=Cluster0
   ```
6. **Replace the placeholders**:
   - Replace `<username>` with your actual username (e.g., `user_03`)
   - Replace `<password>` with your actual password
   - Add `/mirrormind` before the `?` to specify the database
   - Add `?retryWrites=true&w=majority` at the end

### Method 2: Verify User Credentials

1. **Go to "Database Access"** in MongoDB Atlas
2. **Find your user** (should be `user_03`)
3. **Click "Edit"** on the user
4. **Check the username** - make sure it matches exactly
5. **If password is wrong**:
   - Click **"Edit Password"**
   - Enter a new password (save it!)
   - Click **"Update User"**
   - Update your `.env.local` with the new password

### Method 3: Create a New User (If needed)

1. **Go to "Database Access"**
2. **Click "Add New Database User"**
3. **Choose "Password" authentication**
4. **Enter username**: `mirrormind_user` (or any name)
5. **Enter password**: (save it!)
6. **Select "Built-in Role"**: `readWrite` or `readWriteAnyDatabase`
7. **Click "Add User"**
8. **Use the new credentials** in your connection string

## Connection String Format

Your final connection string should be:
```
mongodb+srv://USERNAME:PASSWORD@cluster0.64h5g3m.mongodb.net/mirrormind?retryWrites=true&w=majority
```

**Important:**
- No spaces in username or password
- No `<` or `>` brackets (those are placeholders)
- Password special characters may need URL encoding:
  - `@` → `%40`
  - `#` → `%23`
  - `$` → `%24`
  - `%` → `%25`
  - `&` → `%26`

## After Getting Correct Credentials

1. **Update `.env.local`** with correct username and password
2. **Restart your server**
3. **Test connection**: Visit `http://localhost:3000/api/create-db`


