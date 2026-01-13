# Fix "User not found" Error
# ===========================

## Problem:
You're logged in (have a session), but there's no user record in MongoDB.
This happens when:
- Signup process didn't complete
- User creation failed silently
- Using OAuth but user wasn't created in MongoDB

## Solution 1: Sign Up Properly (Recommended)
1. Go to: http://localhost:3000/auth/signin
2. Click "Sign Up" or create a new account
3. Fill in:
   - Email: your email address
   - Password: at least 8 characters
   - Name: your name (optional)
4. Submit the form
5. Check server logs to ensure user was created
6. Try creating a challenge again

## Solution 2: Create User Manually
If signup keeps failing, use the script:

```powershell
node create-user.js
```

This will prompt you for:
- Email address
- Name (optional)
- Password

Then it will create the user in MongoDB.

## Solution 3: Check What Email You're Using
The error happens because your session email doesn't match any user in the database.

1. Check your session email:
   - Open browser DevTools (F12)
   - Go to Application/Storage → Cookies
   - Look for `next-auth.session-token`
   - Or check the Network tab when creating challenge

2. Make sure you sign up with the SAME email that's in your session

## Verify User Was Created:
Run this to check:
```powershell
node check-users.js
```

This will show all users in the database.

## After Creating User:
1. Sign out and sign back in (to refresh session)
2. Try creating a challenge again
3. The "User not found" error should be resolved

