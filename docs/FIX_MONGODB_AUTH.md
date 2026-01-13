# MongoDB Authentication Fix Guide
# ===================================
#
# Your current connection string is WRONG!
# You're using: mongodb://atlas-sql-... (SQL connection)
# You need: mongodb+srv://cluster0.64h5g3m.mongodb.net/... (MongoDB connection)
#
# ===================================
# STEP-BY-STEP FIX:
# ===================================

# STEP 1: Get the CORRECT MongoDB Connection String
# --------------------------------------------------
# 1. Go to: https://cloud.mongodb.com
# 2. Click "Connect" on your cluster
# 3. Choose "Connect your application"
# 4. Copy the connection string (should look like):
#    mongodb+srv://<username>:<password>@cluster0.64h5g3m.mongodb.net/?retryWrites=true&w=majority
#
# IMPORTANT: Make sure it says "mongodb+srv://" NOT "mongodb://atlas-sql"

# STEP 2: Reset Your Database Password
# -------------------------------------
# 1. Go to: Database Access
# 2. Find user: wahab098756_db_user (or wahabwaqar_db_user)
# 3. Click "Edit" → "Edit Password"
# 4. Create a NEW password WITHOUT special characters
#    ✅ Good: MySecurePassword123
#    ❌ Bad: MySecure@Password#123

# STEP 3: Update .env.local
# ---------------------------
# Open .env.local and replace the MONGODB_URI line with:
#
# MONGODB_URI=mongodb+srv://wahab098756_db_user:YOUR_NEW_PASSWORD@cluster0.64h5g3m.mongodb.net/mirrormind?retryWrites=true&w=majority
#
# Replace YOUR_NEW_PASSWORD with the password you created in Step 2
# Make sure there are NO quotes around it
# Make sure there are NO spaces

# STEP 4: Check IP Whitelist
# ---------------------------
# 1. Go to: Network Access
# 2. Click "Add IP Address"
# 3. For development, add: 0.0.0.0/0
#    (This allows all IPs - only for development!)
# 4. Click "Confirm"

# STEP 5: Verify User Permissions
# -------------------------------
# 1. Go to: Database Access
# 2. Click "Edit" on your user
# 3. Under "Database User Privileges", ensure:
#    - User has "Atlas admin" role, OR
#    - User has "readWrite" role on "mirrormind" database
# 4. Click "Update User"

# STEP 6: Restart Servers
# ------------------------
# After updating .env.local:
# 1. Stop all servers (Ctrl+C)
# 2. Run: .\kill-all-ports.ps1
# 3. Restart frontend: npm run dev
# 4. Restart backend: cd backend; npm run dev

# ===================================
# CORRECT CONNECTION STRING FORMAT:
# ===================================
# mongodb+srv://USERNAME:PASSWORD@cluster0.64h5g3m.mongodb.net/mirrormind?retryWrites=true&w=majority
#
# NOT: mongodb://atlas-sql-...
# NOT: mongodb://wahabwaqar_db_user@atlas-sql-...
# ===================================

