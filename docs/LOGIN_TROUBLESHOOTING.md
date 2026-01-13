# Login Issue - Troubleshooting Guide

## Error: "Invalid email or password"

This error occurs when NextAuth cannot authenticate the user. Here are the common causes and solutions:

## Common Causes

### 1. **User Doesn't Exist**
- Make sure you've created an account first
- Go to `/auth/signup` and create a new account
- Then try logging in

### 2. **Database Not Set Up**
- Run: `npx prisma migrate dev`
- Run: `npx prisma generate`
- Restart your Next.js dev server

### 3. **Password Mismatch**
- Make sure you're using the exact password you used during signup
- Passwords are case-sensitive
- Check for extra spaces

### 4. **Prisma Client Not Generated**
- Run: `npx prisma generate`
- This creates the Prisma Client needed for authentication

## Quick Fix Steps

1. **Verify Database:**
   ```bash
   npx prisma studio
   ```
   This opens a visual database browser. Check if your user exists.

2. **Regenerate Prisma Client:**
   ```bash
   npx prisma generate
   ```

3. **Restart Dev Server:**
   ```bash
   # Stop server (Ctrl+C)
   npm run dev
   ```

4. **Create New Account:**
   - If user doesn't exist, go to `/auth/signup`
   - Create a new account
   - Then try logging in

## Testing

1. **Check if user exists:**
   ```bash
   npx prisma studio
   ```
   Look in the `users` table for your email.

2. **Verify password hash:**
   - Passwords are hashed with bcrypt
   - You cannot see the plain password
   - If password doesn't match, create a new account

## Backend Login Endpoint

I've also added a backend login endpoint at `/api/auth/login` that you can use directly:

```typescript
const response = await fetch('http://localhost:3001/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email, password })
})
```

However, the frontend currently uses NextAuth which calls the Next.js API route, not the Express backend.

## Next Steps

1. Make sure you've created an account first
2. Verify the database is set up
3. Try logging in again
4. Check the browser console and server logs for detailed error messages

