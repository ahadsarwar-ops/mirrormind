# Quick Start Guide

## Installation

1. **Install dependencies:**
```bash
npm install
```

2. **Set up environment variables:**
```bash
cp .env.example .env.local
```
Edit `.env.local` and add your API keys.

3. **Set up database:**
```bash
npx prisma generate
npx prisma migrate dev --name init
```

4. **Create uploads directory:**
```bash
mkdir -p public/uploads
```

5. **Run development server:**
```bash
npm run dev
```

## Required API Keys

Get these API keys and add them to `.env.local`:

1. **Replicate API** - https://replicate.com (for image analysis)
2. **OpenAI API** - https://platform.openai.com (for GPT-4 explanations)
3. **Database** - PostgreSQL, MySQL, or SQLite connection string
4. **NextAuth Secret** - Generate with: `openssl rand -base64 32`

## Testing Without API Keys

The app will work with mock data if API keys are not set:
- Image analysis will use fallback logic
- Products will show mock data
- Challenge will work but won't persist without database

## Next Steps

1. Read `BACKEND_SETUP.md` for detailed setup instructions
2. Read `MISSING_FEATURES.md` for feature implementation status
3. Read `USER_FLOW.md` for user flow documentation

## API Endpoints

All APIs are in `/app/api/`:
- `/api/upload` - Upload images
- `/api/analyze` - Analyze skin
- `/api/explain` - Get GPT-4 explanation
- `/api/analyses` - Save/get analyses
- `/api/products` - Get/save products
- `/api/challenge` - Challenge management
- `/api/dashboard` - Dashboard stats
- `/api/auth/*` - Authentication

See `BACKEND_SETUP.md` for API documentation.

