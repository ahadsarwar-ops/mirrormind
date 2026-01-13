# Backend Setup Guide

## Overview
This is the Express.js backend server for MirrorMind. It runs separately from the Next.js frontend.

## Setup

1. **Install dependencies:**
   ```bash
   cd backend
   npm install
   ```

2. **Environment Variables:**
   Copy `.env.local` from the root directory or create `backend/.env` with:
   ```
   GOOGLE_GEMINI_API_KEY=your_key_here
   REPLICATE_API_TOKEN=your_token_here
   DATABASE_URL=file:../dev.db
   FRONTEND_URL=http://localhost:3000
   BACKEND_PORT=3001
   ```

3. **Prisma Setup:**
   ```bash
   # From root directory
   npx prisma generate
   npx prisma migrate dev
   ```

4. **Run Backend:**
   ```bash
   cd backend
   npm run dev
   ```

   Backend will run on `http://localhost:3001`

## API Endpoints

- `GET /health` - Health check
- `POST /api/upload` - Upload image
- `POST /api/analyze` - Analyze image
- `POST /api/explain` - Generate explanation
- `GET /api/analyses` - Get user analyses
- `POST /api/analyses` - Save analysis
- `GET /api/products` - Get products
- `POST /api/products` - Save product
- `GET /api/challenge` - Get challenge
- `POST /api/challenge` - Start challenge
- `PATCH /api/challenge` - Update challenge
- `GET /api/dashboard` - Get dashboard data
- `POST /api/auth/signup` - Sign up

## Frontend Integration

Update frontend API calls to use `http://localhost:3001` instead of relative paths.

Example:
```typescript
// Before
fetch('/api/analyze', ...)

// After
fetch('http://localhost:3001/api/analyze', ...)
```

## Authentication

Currently uses simple email-based auth via headers. In production, implement proper JWT tokens.

Send user email in header:
```
X-User-Email: user@example.com
```

