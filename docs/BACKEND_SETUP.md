# Backend API Implementation Guide

## Setup Instructions

### 1. Install Dependencies

```bash
npm install
```

### 2. Set Up Database

1. Create a database (PostgreSQL recommended, or use SQLite for development)
2. Update `DATABASE_URL` in `.env.local`
3. Run Prisma migrations:

```bash
npx prisma generate
npx prisma migrate dev --name init
```

### 3. Configure Environment Variables

Copy `.env.example` to `.env.local` and fill in all required values:

```bash
cp .env.example .env.local
```

Required environment variables:
- `REPLICATE_API_TOKEN` - Get from https://replicate.com
- `OPENAI_API_KEY` - Get from https://platform.openai.com
- `DATABASE_URL` - Your database connection string
- `NEXTAUTH_SECRET` - Generate with: `openssl rand -base64 32`
- `NEXTAUTH_URL` - Your app URL (http://localhost:3000 for dev)

Optional (for production):
- AWS S3 credentials for image storage
- Amazon Product Advertising API credentials
- Sephora API credentials
- Stripe keys for payments

### 4. Create Uploads Directory

```bash
mkdir -p public/uploads
```

## API Routes

### Authentication
- `POST /api/auth/signup` - User registration
- `GET/POST /api/auth/[...nextauth]` - NextAuth authentication

### Image & Analysis
- `POST /api/upload` - Upload selfie image
- `POST /api/analyze` - Analyze image with Replicate AI
- `POST /api/explain` - Generate explanation with GPT-4
- `POST /api/analyses` - Save analysis to database
- `GET /api/analyses` - Get user's analyses

### Products
- `GET /api/products` - Get product recommendations
- `POST /api/products` - Save product to favorites

### Challenge
- `POST /api/challenge` - Start new challenge
- `GET /api/challenge` - Get active challenge
- `PATCH /api/challenge` - Update challenge progress

### Dashboard
- `GET /api/dashboard` - Get user dashboard stats

## Frontend Integration

All frontend pages have been updated to use the real APIs:

1. **Upload Page** (`/upload`) - Uploads image and triggers analysis
2. **Results Page** (`/results`) - Displays analysis from API or sessionStorage
3. **Products Page** (`/products`) - Fetches products from API
4. **Challenge Page** (`/challenge`) - Manages challenge via API
5. **Dashboard Page** (`/dashboard`) - Loads stats from API

## Testing the APIs

### Test Image Upload
```bash
curl -X POST http://localhost:3000/api/upload \
  -F "image=@/path/to/image.jpg"
```

### Test Analysis
```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"imageUrl": "https://example.com/image.jpg"}'
```

## Notes

1. **Replicate Model**: The current implementation uses a placeholder model. You'll need to:
   - Find or train a skin analysis model on Replicate
   - Update the model ID in `/app/api/analyze/route.ts`

2. **Amazon/Sephora APIs**: Currently using mock data. To integrate:
   - Set up Amazon Product Advertising API account
   - Implement actual API calls in `/app/api/products/route.ts`
   - Add Sephora API integration if available

3. **Image Storage**: 
   - Development: Images saved to `public/uploads/`
   - Production: Configure AWS S3 or Cloudinary

4. **Authentication**: 
   - Users can sign up via `/api/auth/signup`
   - Sign in handled by NextAuth
   - Protected routes check for session

## Development Workflow

1. Start the development server:
```bash
npm run dev
```

2. Open http://localhost:3000

3. Test the flow:
   - Sign up/Sign in
   - Upload a selfie
   - View analysis results
   - Browse products
   - Start a challenge

## Production Deployment

1. Set all environment variables in your hosting platform
2. Run database migrations:
```bash
npx prisma migrate deploy
```
3. Build the application:
```bash
npm run build
```
4. Start the production server:
```bash
npm start
```

## Troubleshooting

- **Database errors**: Ensure DATABASE_URL is correct and database is accessible
- **API errors**: Check API keys are set correctly in `.env.local`
- **Image upload fails**: Ensure `public/uploads` directory exists and is writable
- **Authentication issues**: Verify NEXTAUTH_SECRET and NEXTAUTH_URL are set

