# Challenge Page Fixes

## 🔴 Issues Fixed

### 1. API Route Mismatch
**Problem**: The challenge page was calling the backend API (`http://localhost:3001/api/challenge`) but the challenge route is actually in Next.js (`/api/challenge`).

**Fix**: Updated `lib/use-api.ts` to:
- Detect Next.js API routes (starting with `/api`)
- Route them to the Next.js server (relative URLs)
- Only use backend URL for non-`/api` routes
- Include credentials for Next.js API routes (for session cookies)

### 2. Missing Photos in API Responses
**Problem**: The GET and POST endpoints weren't including photos in the response.

**Fix**: Added `include: { photos: ... }` to:
- GET endpoint (fetch challenge)
- POST endpoint (create/find existing challenge)
- PATCH endpoint (update challenge)

### 3. Progress Parsing Issues
**Problem**: Progress field could be string or object, causing parsing errors.

**Fix**: Added safe parsing that handles both string and object types:
```typescript
progress: typeof challenge.progress === 'string'
  ? JSON.parse(challenge.progress)
  : challenge.progress
```

### 4. Error Handling
**Problem**: Error messages weren't detailed enough.

**Fix**: Improved error handling to include `error.details` in error messages.

## ✅ What Was Fixed

1. ✅ **API routing** - Next.js API routes now route correctly
2. ✅ **Photos included** - All endpoints now return photos
3. ✅ **Safe parsing** - Progress field parsing handles both types
4. ✅ **Better errors** - More detailed error messages
5. ✅ **Session handling** - Credentials included for Next.js routes

## 🧪 Testing

After these fixes, the challenge page should:
1. ✅ Load existing challenges correctly
2. ✅ Display photos if they exist
3. ✅ Create new challenges successfully
4. ✅ Update challenge progress correctly
5. ✅ Upload and save photos correctly

## 📝 Files Changed

- `lib/use-api.ts` - Fixed API routing logic
- `app/api/challenge/route.ts` - Added photos includes, safe parsing

## ⚠️ Important Notes

- Next.js API routes (`/api/*`) use session cookies automatically
- Backend API routes need `X-User-Email` header
- The `useApiCall` hook now automatically detects which type of route to use

