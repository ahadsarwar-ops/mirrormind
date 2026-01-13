# Troubleshooting 401 Authentication Error

## Common Causes

### 1. Database Not Set Up
**Error**: "Database not configured" or "Prisma client not initialized"

**Solution**:
```bash
# Stop dev server first (Ctrl+C)
npx prisma generate
npx prisma migrate dev --name init
npm run dev
```

### 2. User Doesn't Exist
**Error**: "Invalid email or password"

**Solution**:
- Make sure you've created an account via `/auth/signup`
- Check that the user exists in the database:
  ```bash
  npx prisma studio
  ```
  Then check the `users` table

### 3. Wrong Password
**Error**: "Invalid email or password"

**Solution**:
- Double-check your password
- Try resetting by creating a new account
- Check password hashing in signup route

### 4. Prisma Client Not Generated
**Error**: "Prisma client not initialized"

**Solution**:
```bash
npx prisma generate
```

### 5. Database File Missing
**Error**: Database connection errors

**Solution**:
- Ensure `prisma/dev.db` exists
- Run migrations: `npx prisma migrate dev`

## Debugging Steps

1. **Check Server Logs**
   - Look for console.error messages in terminal
   - Check for "Database error", "User not found", etc.

2. **Verify Database Setup**
   ```bash
   npx prisma studio
   ```
   - Open http://localhost:5555
   - Check if `users` table exists
   - Check if your user exists

3. **Test Database Connection**
   ```bash
   npx prisma db pull
   ```

4. **Check Environment Variables**
   - Ensure `DATABASE_URL=file:./dev.db` in `.env.local`
   - Ensure `NEXTAUTH_SECRET` is set
   - Ensure `NEXTAUTH_URL=http://localhost:3000`

5. **Verify User Creation**
   - Try signing up again at `/auth/signup`
   - Check if signup succeeds
   - Then try signing in

## Quick Fix

If you're getting 401 errors, try this:

1. **Stop dev server** (Ctrl+C)

2. **Reset database** (optional - deletes all data):
   ```bash
   rm prisma/dev.db
   npx prisma migrate dev --name init
   ```

3. **Generate Prisma client**:
   ```bash
   npx prisma generate
   ```

4. **Create a test user**:
   - Go to `/auth/signup`
   - Create account with email: test@example.com, password: test12345678

5. **Sign in**:
   - Go to `/auth/signin`
   - Use the same credentials

## Still Having Issues?

Check the browser console (F12) and server terminal for specific error messages. The updated code now provides more detailed error logging.

