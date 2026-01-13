# Fix MongoDB Authentication Error

## Quick Fix Steps:

### Option 1: Reset Password in MongoDB Atlas (Recommended)

1. **Go to MongoDB Atlas**: https://cloud.mongodb.com
2. **Click "Database Access"** in the left sidebar
3. **Find your user** (`new_user1`)
4. **Click "Edit"** button next to the user
5. **Click "Edit Password"**
6. **Enter a new password** (make it simple, no special characters)
7. **Click "Update User"**
8. **Copy the new password**
9. **Update `.env.local`** with the new password

### Option 2: Create a New Database User

1. **Go to MongoDB Atlas**: https://cloud.mongodb.com
2. **Click "Database Access"**
3. **Click "Add New Database User"**
4. **Choose "Password" authentication**
5. **Username**: `mirrormind_user` (or any name)
6. **Password**: Choose a simple password (save it!)
7. **Select "Built-in Role"**: `readWrite` or `readWriteAnyDatabase`
8. **Click "Add User"**
9. **Update `.env.local`** with new credentials:
   ```
   MONGODB_URI=mongodb+srv://mirrormind_user:YOUR_NEW_PASSWORD@cluster0.m1atymf.mongodb.net/mirrormind?retryWrites=true&w=majority
   ```

### Option 3: Verify Current Credentials

1. **Go to MongoDB Atlas**: https://cloud.mongodb.com
2. **Click "Database Access"**
3. **Find user**: `new_user1`
4. **Click "Edit"** to see username
5. **Verify the password matches** what's in `.env.local`
6. **If password is wrong**, reset it (Option 1)

## After Updating Password:

1. Update `.env.local` file
2. Restart the dev server: `npm run dev`
