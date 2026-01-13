# Frontend and Backend Separation Guide

## ✅ Complete Separation Achieved

The frontend and backend are now **completely separate** and run independently:

### Frontend (Next.js)
- **Location**: `frontend/` directory
- **Port**: 3000
- **Purpose**: Serves the Next.js web application
- **Start Command**: `cd frontend && npm run dev`
- **URL**: http://localhost:3000

### Backend (Express API)
- **Location**: `backend/` directory  
- **Port**: 3001
- **Purpose**: API server only - does NOT serve frontend files
- **Start Command**: `cd backend && npm run dev`
- **URL**: http://localhost:3001

## Key Changes Made

### 1. Backend Only Serves API Endpoints
- ✅ Backend serves only `/api/*` routes
- ✅ Backend serves only `/uploads/*` static files (from `backend/public/uploads`)
- ✅ Backend does NOT serve frontend Next.js files
- ✅ Backend does NOT access frontend directory

### 2. Upload Directory Separation
- **Backend uploads**: Saved to `backend/public/uploads/`
- **Frontend uploads**: Can use `frontend/public/uploads/` for frontend-specific assets
- Backend serves its uploads at: `http://localhost:3001/uploads/*`

### 3. Image Fetching
- When backend needs to fetch images from `/uploads/`, it uses the backend URL
- Frontend can fetch images from backend at: `http://localhost:3001/uploads/*`

## Running Both Servers

### Option 1: Run Separately (Recommended for Development)

**Terminal 1 - Frontend:**
```bash
cd frontend
npm run dev
```

**Terminal 2 - Backend:**
```bash
cd backend
npm run dev
```

### Option 2: Run Both from Root
```bash
npm run dev:all
```

## API Endpoints

All backend API endpoints are available at:
- `http://localhost:3001/api/*`
- Health check: `http://localhost:3001/health`
- Uploaded images: `http://localhost:3001/uploads/*`

## Frontend Access

Frontend application is available at:
- `http://localhost:3000`

Frontend should make API calls to: `http://localhost:3001/api/*`

## Verification

To verify they're separate:

1. **Backend only serves API:**
   ```bash
   curl http://localhost:3001/health
   # Should return: {"status":"ok","message":"MirrorMind Backend API is running"}
   ```

2. **Frontend serves web app:**
   ```bash
   curl http://localhost:3000
   # Should return HTML (Next.js app)
   ```

3. **Backend does NOT serve frontend:**
   - Backend will return 404 for any non-API routes
   - Backend does not have access to frontend's `app/`, `components/`, etc.

## Important Notes

- ✅ Frontend and backend are completely independent
- ✅ Each has its own `package.json` and dependencies
- ✅ Each can be started/stopped independently
- ✅ Backend only serves API endpoints and uploaded files
- ✅ Frontend only serves the Next.js web application

