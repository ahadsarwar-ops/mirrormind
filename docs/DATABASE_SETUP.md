# Database Setup Guide

## Quick Setup

The "Failed to create account" error is because the database hasn't been set up yet. Follow these steps:

### Step 1: Stop the Dev Server
Press `Ctrl+C` in the terminal running `npm run dev`

### Step 2: Generate Prisma Client
```bash
npx prisma generate
```

### Step 3: Create Database and Run Migrations
```bash
npx prisma migrate dev --name init
```

This will:
- Create the SQLite database file (`prisma/dev.db`)
- Create all tables (users, analyses, challenges, etc.)
- Set up the database schema

### Step 4: Restart Dev Server
```bash
npm run dev
```

### Step 5: Try Signing Up Again
Go to `/auth/signup` and create an account.

## Troubleshooting

### If Prisma Generate Fails
- Make sure the dev server is stopped
- Try: `npx prisma generate --force`

### If Migration Fails
- Check that `DATABASE_URL` in `.env.local` is set to `file:./dev.db`
- Try deleting `prisma/migrations` folder and run migration again

### If Database Still Doesn't Work
The app will work without database for:
- Image upload ✅
- Image analysis ✅
- Viewing results ✅

But won't work for:
- User accounts ❌
- Saving analyses ❌
- Challenge tracking ❌
- Dashboard ❌

## Verify Database Setup

After running migrations, you should see:
- `prisma/dev.db` file created
- `prisma/migrations/` folder with migration files

## Alternative: Use Without Database

If you want to test without database setup:
- Image analysis will work (uses sessionStorage)
- Results will display
- But user accounts won't work

