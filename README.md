# MirrorMind - AI Beauty Companion

A modern, AI-powered beauty and skincare assistant built with Next.js, TypeScript, and Tailwind CSS. MirrorMind helps users optimize their appearance with personalized skin analysis, beauty scores, and product recommendations.

## Features

- 🔬 **AI-Powered Skin Analysis**: Upload a selfie and get instant AI-driven analysis of your skin health
- 📊 **Personalized Beauty Score**: Receive a detailed beauty score with breakdown of skin metrics
- 🛍️ **Product Recommendations**: Get curated product suggestions from Amazon and Sephora with affiliate links
- 🎯 **7-Day Glow Challenge**: Gamified skincare challenge with daily tasks and progress tracking
- 📱 **User Dashboard**: Track your beauty journey with analytics and history
- 🎨 **Modern UI**: Beautiful, responsive design with Tailwind CSS

## Getting Started

This is a monorepo with separate frontend and backend directories.

### Install Dependencies

Install all dependencies (root, frontend, and backend):

```bash
npm run install:all
```

Or install individually:

```bash
# Root workspace
npm install

# Frontend
cd frontend
npm install

# Backend
cd ../backend
npm install
```

### Run Development Servers

**Option 1: Run both servers (recommended)**
```bash
npm run dev:all
```

**Option 2: Run separately**

Frontend (from root):
```bash
npm run dev:frontend
# or
cd frontend && npm run dev
```

Backend (from root):
```bash
npm run dev:backend
# or
cd backend && npm run dev
```

Open [http://localhost:3000](http://localhost:3000) for the frontend and [http://localhost:5000](http://localhost:5000) for the backend API.

## Project Structure

```
├── frontend/               # Next.js frontend application
│   ├── app/               # Next.js app directory
│   │   ├── layout.tsx     # Root layout with navigation
│   │   ├── page.tsx       # Landing page
│   │   ├── globals.css    # Global styles
│   │   ├── upload/        # Selfie upload page
│   │   ├── results/       # Analysis results page
│   │   ├── products/      # Product recommendations page
│   │   ├── challenge/     # 7-Day Glow Challenge page
│   │   └── dashboard/     # User dashboard
│   ├── components/        # React components
│   ├── lib/               # Utility libraries
│   ├── public/            # Static assets
│   ├── next.config.js     # Next.js configuration
│   ├── tailwind.config.ts # Tailwind CSS configuration
│   └── tsconfig.json      # TypeScript configuration
├── backend/               # Express.js backend API
│   ├── src/
│   │   ├── routes/        # API routes
│   │   └── utils/         # Utility functions
│   └── package.json
├── prisma/                # Prisma schema and migrations (shared)
├── scripts/               # Project utility scripts
└── package.json           # Root workspace configuration
```

## User Flow

1. **Landing Page** (`/`) - Introduction and feature overview
2. **Upload Selfie** (`/upload`) - Upload photo for AI analysis
3. **Analysis Results** (`/results`) - View beauty score and skin insights
4. **Product Recommendations** (`/products`) - Browse personalized product suggestions
5. **7-Day Challenge** (`/challenge`) - Participate in skincare challenge
6. **Dashboard** (`/dashboard`) - Track progress and view history

See [USER_FLOW.md](./USER_FLOW.md) for detailed user flow documentation.

## Technology Stack

- **Framework**: Next.js 14 with App Router
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Font**: Inter (Google Fonts)

## Future Integrations

- **Replicate API**: For AI vision model integration
- **OpenAI GPT-4**: For generating personalized explanations
- **Amazon Product Advertising API**: For product data and affiliate links
- **Sephora API**: For beauty product recommendations
- **Stripe**: For payment processing (premium features)
- **User Authentication**: For account management and data persistence

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs)
- [Learn Next.js](https://nextjs.org/learn)
- [Tailwind CSS Documentation](https://tailwindcss.com/docs)

## Deploy

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new).

