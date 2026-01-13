# MirrorMind User Flow Documentation

## Overview
This document outlines the complete user flow for MirrorMind - AI Beauty Companion application.

## User Flow Diagram

```
┌─────────────────┐
│  Landing Page   │
│      (/)        │
└────────┬────────┘
         │
         ├─────────────────┬──────────────────┐
         │                 │                  │
         ▼                 ▼                  ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│ Upload Selfie│  │  7-Day       │  │  Dashboard   │
│   (/upload)  │  │  Challenge   │  │ (/dashboard) │
└──────┬───────┘  │ (/challenge) │  └──────────────┘
       │          └──────────────┘
       │
       ▼
┌─────────────────┐
│ Analysis Results│
│   (/results)    │
└──────┬──────────┘
       │
       ├─────────────────┬──────────────────┐
       │                 │                  │
       ▼                 ▼                  ▼
┌──────────────┐  ┌──────────────┐  ┌──────────────┐
│   Products   │  │   Challenge  │  │  Dashboard   │
│  (/products) │  │ (/challenge) │  │ (/dashboard) │
└──────────────┘  └──────────────┘  └──────────────┘
```

## Detailed User Flow

### 1. Landing Page (`/`)
**Purpose**: Introduce MirrorMind and guide users to start their journey

**Key Elements**:
- Hero section with value proposition
- "How It Works" section (3 steps)
- Feature highlights
- Call-to-action buttons

**User Actions**:
- Click "Analyze My Skin" → Navigate to `/upload`
- Click "Start 7-Day Challenge" → Navigate to `/challenge`
- Click "Dashboard" (in nav) → Navigate to `/dashboard`

---

### 2. Upload Selfie Page (`/upload`)
**Purpose**: Allow users to upload their photo for AI analysis

**Key Elements**:
- Drag-and-drop upload area
- File browser option
- Image preview
- Tips for best results
- "Analyze My Skin" button

**User Actions**:
- Upload image (drag-drop or browse)
- Preview uploaded image
- Change/remove image
- Click "Analyze My Skin" → Process image → Navigate to `/results`

**Technical Notes**:
- Image validation (format, size)
- Loading state during analysis
- In production: API call to Replicate for image analysis

---

### 3. Analysis Results Page (`/results`)
**Purpose**: Display personalized beauty score and skin analysis

**Key Elements**:
- Overall Beauty Score (0-100) with circular progress indicator
- Tab navigation: Overview / Detailed Metrics
- Skin type identification
- Strengths and areas for improvement
- Quick recommendations

**User Actions**:
- Switch between Overview and Detailed Metrics tabs
- Click "View Product Recommendations" → Navigate to `/products`
- Click "Start 7-Day Glow Challenge" → Navigate to `/challenge`

**Data Displayed**:
- Beauty Score (87/100 example)
- Skin Metrics: Symmetry, Clarity, Glow, Hydration, Texture, Tone
- Skin Type: Combination/Oily/Dry/etc.
- Strengths list
- Concerns list
- Recommendations list

---

### 4. Product Recommendations Page (`/products`)
**Purpose**: Show personalized product suggestions with affiliate links

**Key Elements**:
- Category filter (All, Cleansers, Serums, Moisturizers, etc.)
- Product cards with:
  - Product image
  - Brand name
  - Product name
  - Description
  - Rating and reviews
  - Price
  - Retailer badge (Amazon/Sephora)
  - "Shop Now" button (affiliate link)
- Affiliate disclosure

**User Actions**:
- Filter products by category
- Click "Shop Now" → External link to retailer (with affiliate tracking)
- Navigate back to results

**Technical Notes**:
- In production: Fetch products from Amazon Product Advertising API / Sephora API
- Affiliate links include tracking IDs
- Products filtered based on user's skin analysis

---

### 5. 7-Day Glow Challenge Page (`/challenge`)
**Purpose**: Gamified skincare challenge with daily tasks

**Key Elements**:
- Challenge overview (if not started)
- Progress bar (Day X of 7)
- Daily tasks checklist
- Progress photo upload
- Challenge timeline
- Navigation between days

**User Actions**:
- Start challenge (if first visit)
- Navigate between days (Previous/Next)
- Check off completed tasks
- Upload daily progress photos
- View challenge timeline
- Complete challenge → Navigate to dashboard

**Challenge Structure**:
- Day 1: Cleanse & Hydrate
- Day 2: Exfoliate & Protect
- Day 3: Nourish & Repair
- Day 4: Mask & Glow
- Day 5: Consistency Check
- Day 6: Deep Cleanse
- Day 7: Final Glow

**Technical Notes**:
- Progress stored locally (in production: user account)
- Task completion tracking
- Photo uploads for before/after comparison

---

### 6. Dashboard Page (`/dashboard`)
**Purpose**: Central hub for user's beauty journey

**Key Elements**:
- Stats cards:
  - Current Beauty Score
  - Total Analyses
  - Challenge Progress
  - Products Saved
- Quick action cards:
  - New Analysis
  - Continue Challenge
  - Shop Products
- Recent Analyses list
- Score trend chart (placeholder)

**User Actions**:
- Click "New Analysis" → Navigate to `/upload`
- Click "Continue Challenge" → Navigate to `/challenge`
- Click "Shop Products" → Navigate to `/products`
- View analysis details → Navigate to `/results`

**Data Displayed**:
- Current vs previous beauty score comparison
- Analysis history
- Challenge completion status
- Saved/favorited products count

---

## Navigation Structure

### Main Navigation (All Pages)
- **MirrorMind** (logo) → `/`
- **Analyze Skin** → `/upload`
- **Challenge** → `/challenge`
- **Dashboard** → `/dashboard`

### Footer Links (Landing Page)
- Features: Skin Analysis, 7-Day Challenge, Product Recommendations
- Resources: Blog, Skin Care Tips, FAQ
- Legal: Privacy Policy, Terms of Service

---

## Key User Journeys

### Journey 1: First-Time User - Complete Analysis
1. Land on `/` → Read about MirrorMind
2. Click "Analyze My Skin" → `/upload`
3. Upload selfie → `/results`
4. View beauty score and recommendations
5. Click "View Product Recommendations" → `/products`
6. Browse and click affiliate links to purchase

### Journey 2: Returning User - Challenge Participation
1. Land on `/` → Click "Start 7-Day Challenge" → `/challenge`
2. Start challenge → View Day 1 tasks
3. Complete tasks and upload progress photos
4. Navigate through days 2-7
5. Complete challenge → View results on `/dashboard`

### Journey 3: Regular User - Track Progress
1. Navigate to `/dashboard`
2. View current score and stats
3. Click "New Analysis" → `/upload`
4. Upload new selfie → `/results`
5. Compare with previous scores
6. Update product recommendations based on new analysis

---

## Technical Implementation Notes

### State Management
- Client-side state for UI interactions (React useState)
- In production: User authentication and data persistence
- API calls for:
  - Image analysis (Replicate API)
  - Product data (Amazon/Sephora APIs)
  - User progress (Backend API)

### Data Flow
1. **Image Upload** → Process via Replicate Vision API
2. **Analysis Results** → Store in user profile (optional)
3. **Product Recommendations** → Filter based on analysis results
4. **Challenge Progress** → Track locally or in user account
5. **Affiliate Links** → Generate with tracking IDs

### Future Enhancements
- User authentication and accounts
- Social sharing features
- Before/after photo comparison
- Product favorites/wishlist
- Email notifications for challenge reminders
- Integration with social media platforms
- Advanced analytics and insights

---

## Design System

### Colors
- Primary: Pink (#EC4899) to Purple (#9333EA) gradient
- Background: Pink-50 to Purple-50 gradient
- Text: Gray-900 (primary), Gray-600 (secondary)
- Success: Green-600
- Warning: Yellow-600

### Typography
- Font: Inter (Google Fonts)
- Headings: Bold, large sizes (text-4xl to text-7xl)
- Body: Regular weight, readable sizes

### Components
- Cards: White background, rounded-xl, shadow-lg
- Buttons: Gradient (pink-purple) or solid with hover states
- Forms: Rounded inputs with focus states
- Progress indicators: Circular and linear progress bars

---

## Accessibility Considerations
- Semantic HTML structure
- Alt text for images
- Keyboard navigation support
- Color contrast compliance
- Screen reader friendly
- Focus indicators on interactive elements

---

## Performance Optimizations
- Next.js Image optimization
- Lazy loading for product images
- Code splitting by route
- Static generation where possible
- API response caching

