# Login Issue - Step-by-Step Fix

## Problem: "Invalid email or password"

The database file was missing. I've fixed this, but you need to follow these steps:

## Step 1: Verify Database Exists

Run this command to check:
```bash
Test-Path dev.db
```

If it returns `False`, the database wasn't created. Run:
```bash
npx prisma db push
```

## Step 2: Create Your Account

1. **Go to:** `http://localhost:3000/auth/signup`
2. **Fill in:**
   - Email: (use a real email you'll remember)
   - Password: (at least 8 characters, remember it exactly)
   - Name: (optional)
3. **Click:** "Create Account"
4. **You should see:** Redirect to sign-in page

## Step 3: Sign In

1. **Go to:** `http://localhost:3000/auth/signin`
2. **Enter the EXACT same email and password** you used during signup
3. **Important:** 
   - Passwords are case-sensitive
   - No extra spaces
   - Use the exact email (case-sensitive)

## Step 4: Check Server Logs

When you try to log in, check your terminal where `npm run dev` is running. You should see:

```
[NextAuth] Looking up user: your@email.com
[NextAuth] User found: { id: '...', email: '...', hasPassword: true }
[NextAuth] Comparing password for user: your@email.com
[NextAuth] Password comparison result: true/false
```

## Common Issues

### Issue 1: "User not found"
- **Solution:** Make sure you created an account first
- Check: Run `npx prisma studio` and look in the `users` table

### Issue 2: "Password comparison result: false"
- **Solution:** You're using the wrong password
- Try: Create a new account with a simple password like "password123"

### Issue 3: Database not found
- **Solution:** Run `npx prisma db push`
- Then restart: `npm run dev`

## Test Script

I've created a test script to check your database:

```bash
npx tsx scripts/test-auth.ts
```

This will show you:
- If database is connected
- All users in the database
- Which users have passwords

## Still Having Issues?

1. **Check terminal logs** - Look for `[NextAuth]` messages
2. **Verify database** - Run `npx prisma studio`
3. **Create fresh account** - Try signing up again with a new email
4. **Use simple password** - Try "password123" to rule out special character issues

## Next Steps

1. ✅ Database should now exist (`dev.db`)
2. ✅ Enhanced logging added to NextAuth
3. ⏳ **You need to:** Create an account and try logging in
4. ⏳ **Check logs** to see what's happening

The enhanced logging will help us identify exactly where the issue is!

