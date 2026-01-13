# Backend API Documentation

## API Routes Overview

All backend APIs are located in `/app/api/` directory. These are server-side API routes that handle backend logic.

## API Endpoints

### 1. Authentication APIs

#### POST `/api/auth/signup`
- **Purpose**: User registration
- **Request Body**:
  ```json
  {
    "email": "user@example.com",
    "password": "password123",
    "name": "User Name" // optional
  }
  ```
- **Response**: `{ success: true, user: {...} }`

#### GET/POST `/api/auth/[...nextauth]`
- **Purpose**: NextAuth authentication handler
- **Handles**: Sign in, sign out, session management, OAuth callbacks
- **Methods**: GET, POST

---

### 2. Image & Analysis APIs

#### POST `/api/upload`
- **Purpose**: Upload selfie image
- **Request**: FormData with `image` file
- **Response**: `{ success: true, imageUrl: "..." }`
- **Features**:
  - File validation (type, size)
  - S3 upload (if configured) or local storage
  - Returns image URL

#### POST `/api/analyze`
- **Purpose**: Analyze uploaded image using AI
- **Request Body**:
  ```json
  {
    "imageUrl": "http://localhost:3000/uploads/image.jpg"
  }
  ```
- **Response**: 
  ```json
  {
    "success": true,
    "analysis": {
      "beautyScore": 87,
      "skinType": "Combination",
      "metrics": {...},
      "strengths": [...],
      "concerns": [...],
      "recommendations": [...]
    },
    "usingFallback": false
  }
  ```
- **Backend Integration**:
  - Uses Replicate API for AI analysis
  - Falls back to mock data if Replicate unavailable
  - Processes image and generates metrics

#### POST `/api/explain`
- **Purpose**: Generate AI explanation using Gemini/GPT-4
- **Request Body**:
  ```json
  {
    "analysisData": {...},
    "userQuestion": "optional question"
  }
  ```
- **Response**: `{ success: true, explanation: "...", provider: "gemini" }`
- **Backend Integration**:
  - Primary: Google Gemini 2.5
  - Fallback: OpenAI GPT-4
  - Generates personalized explanations

#### POST `/api/analyses`
- **Purpose**: Save analysis to database
- **Request Body**:
  ```json
  {
    "imageUrl": "...",
    "analysis": {...}
  }
  ```
- **Response**: `{ success: true, analysis: {...} }`
- **Requires**: Authentication

#### GET `/api/analyses`
- **Purpose**: Get user's analysis history
- **Response**: `{ success: true, analyses: [...] }`
- **Requires**: Authentication

---

### 3. Product APIs

#### GET `/api/products`
- **Purpose**: Get product recommendations
- **Query Parameters**:
  - `category`: all, cleanser, serum, moisturizer, sunscreen, treatment
  - `skinType`: Combination, Oily, Dry, Normal
  - `retailer`: all, amazon, sephora
- **Response**: `{ success: true, products: [...] }`
- **Backend Integration**:
  - Amazon Product Advertising API (when configured)
  - Sephora API (when configured)
  - Returns mock data if APIs not configured

#### POST `/api/products`
- **Purpose**: Save product to user's favorites
- **Request Body**:
  ```json
  {
    "productId": "...",
    "productName": "...",
    "brand": "...",
    "price": 19.99,
    "imageUrl": "...",
    "retailer": "amazon",
    "affiliateUrl": "..."
  }
  ```
- **Response**: `{ success: true, product: {...} }`
- **Requires**: Authentication

---

### 4. Challenge APIs

#### POST `/api/challenge`
- **Purpose**: Start new 7-day challenge
- **Response**: `{ success: true, challenge: {...} }`
- **Requires**: Authentication

#### GET `/api/challenge`
- **Purpose**: Get active challenge
- **Response**: `{ success: true, challenge: {...} }`
- **Requires**: Authentication

#### PATCH `/api/challenge`
- **Purpose**: Update challenge progress
- **Request Body**:
  ```json
  {
    "day": 1,
    "tasks": [
      { "task": "...", "completed": true }
    ],
    "photoUrl": "..." // optional
  }
  ```
- **Response**: `{ success: true, challenge: {...} }`
- **Requires**: Authentication

---

### 5. Dashboard API

#### GET `/api/dashboard`
- **Purpose**: Get user dashboard data
- **Response**:
  ```json
  {
    "success": true,
    "stats": {
      "totalAnalyses": 3,
      "currentBeautyScore": 87,
      "previousBeautyScore": 82,
      "challengeProgress": 5,
      "challengeDays": 7,
      "savedProductsCount": 12
    },
    "recentAnalyses": [...],
    "activeChallenge": {...},
    "savedProducts": [...]
  }
  ```
- **Requires**: Authentication

---

## Backend Architecture

### File Structure
```
app/api/
├── auth/
│   ├── [...nextauth]/route.ts    # NextAuth handler
│   └── signup/route.ts            # User registration
├── upload/route.ts                # Image upload
├── analyze/route.ts               # AI image analysis (Replicate)
├── explain/route.ts              # AI explanations (Gemini/GPT-4)
├── analyses/route.ts             # Analysis CRUD
├── products/route.ts              # Product recommendations
├── challenge/route.ts             # Challenge management
└── dashboard/route.ts             # Dashboard data
```

### Backend Services Integration

1. **Replicate API** (`app/api/analyze/route.ts`)
   - Image analysis using AI vision models
   - Token: `REPLICATE_API_TOKEN`

2. **Google Gemini API** (`app/api/explain/route.ts`)
   - Natural language explanations
   - Token: `GOOGLE_GEMINI_API_KEY`

3. **OpenAI GPT-4** (`app/api/explain/route.ts`)
   - Fallback for explanations
   - Token: `OPENAI_API_KEY`

4. **Database** (Prisma)
   - All routes use Prisma for data persistence
   - Connection: `DATABASE_URL`

5. **Amazon/Sephora APIs** (`app/api/products/route.ts`)
   - Product data and affiliate links
   - Tokens: `AMAZON_ACCESS_KEY`, `SEPHORA_API_KEY`

### Authentication

- All protected routes use `getServerSession(authOptions)`
- JWT-based sessions
- Supports email/password and Google OAuth

### Error Handling

- All APIs return proper HTTP status codes
- Error messages in response body
- Database errors handled gracefully
- API failures fall back to mock data when appropriate

## Testing APIs

### Using cURL

```bash
# Upload image
curl -X POST http://localhost:3000/api/upload \
  -F "image=@/path/to/image.jpg"

# Analyze image
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"imageUrl": "http://localhost:3000/uploads/image.jpg"}'

# Get explanation
curl -X POST http://localhost:3000/api/explain \
  -H "Content-Type: application/json" \
  -d '{"analysisData": {...}}'
```

### Using JavaScript/Fetch

```javascript
// Upload image
const formData = new FormData()
formData.append('image', file)
const response = await fetch('/api/upload', {
  method: 'POST',
  body: formData
})

// Analyze
const analysis = await fetch('/api/analyze', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ imageUrl })
})
```

## Environment Variables Required

All APIs require these environment variables (in `.env.local`):

```env
# AI Services
REPLICATE_API_TOKEN=...
GOOGLE_GEMINI_API_KEY=...
OPENAI_API_KEY=... # optional

# Authentication
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
NEXTAUTH_SECRET=...
NEXTAUTH_URL=http://localhost:3000

# Database
DATABASE_URL=file:./dev.db

# Product APIs (optional)
AMAZON_ACCESS_KEY=...
AMAZON_SECRET_KEY=...
AMAZON_ASSOCIATE_TAG=...
SEPHORA_API_KEY=...

# Storage (optional)
AWS_S3_BUCKET=...
AWS_ACCESS_KEY_ID=...
AWS_SECRET_ACCESS_KEY=...
```

## API Status

✅ All backend APIs are properly set up and functional:
- ✅ Authentication APIs
- ✅ Image upload API
- ✅ AI analysis API (Replicate)
- ✅ Explanation API (Gemini/GPT-4)
- ✅ Analysis storage API
- ✅ Product recommendation API
- ✅ Challenge management API
- ✅ Dashboard API

All APIs are server-side routes that handle backend logic, database operations, and external API integrations.

