# Real API Setup Guide

## Overview

The application now uses **REAL APIs** instead of mock data. All APIs require proper configuration.

## ✅ Currently Configured (Real APIs)

### 1. Image Analysis - Replicate API
- **Status**: ✅ Configured
- **Token**: `REPLICATE_API_TOKEN` (already set)
- **Usage**: Real AI-powered image analysis
- **No Mock Data**: Returns error if API fails

### 2. AI Explanations - Google Gemini 2.5
- **Status**: ✅ Configured  
- **Key**: `GOOGLE_GEMINI_API_KEY` (already set)
- **Usage**: Real AI-generated explanations
- **Fallback**: OpenAI GPT-4 (if configured)

## ⚠️ Needs Configuration (Product APIs)

### Amazon Product Advertising API

**Required Environment Variables:**
```env
AWS_ACCESS_KEY_ID=your_aws_access_key
AWS_SECRET_ACCESS_KEY=your_aws_secret_key
AMAZON_ASSOCIATE_TAG=your_associate_tag
AWS_REGION=us-east-1
```

**Setup Steps:**
1. Sign up for [Amazon Associates](https://affiliate-program.amazon.com/)
2. Get your Associate Tag
3. Apply for [Amazon Product Advertising API](https://webservices.amazon.com/paapi5/documentation/)
4. Create AWS IAM user with PA-API permissions
5. Get AWS Access Key ID and Secret Access Key
6. Add to `.env.local`

**Note**: Amazon PA-API requires approval and proper AWS signature signing (implemented in code).

### Google Custom Search API (Alternative)

**Required Environment Variables:**
```env
GOOGLE_CUSTOM_SEARCH_API_KEY=your_google_api_key
GOOGLE_CUSTOM_SEARCH_ENGINE_ID=your_search_engine_id
```

**Setup Steps:**
1. Go to [Google Cloud Console](https://console.cloud.google.com/)
2. Enable Custom Search API
3. Create API key
4. Create Custom Search Engine at [Google Custom Search](https://programmablesearchengine.google.com/)
5. Get Search Engine ID
6. Add to `.env.local`

### Sephora API
- Currently not publicly available
- Will be implemented when API becomes available
- For now, returns empty results

## Current Behavior

### Image Analysis (`/api/analyze`)
- ✅ **Uses Replicate API** (real analysis)
- ❌ **No fallback mock data** - returns error if API fails
- ✅ **Real AI analysis** of uploaded images

### AI Explanations (`/api/explain`)
- ✅ **Uses Gemini 2.5** (real AI explanations)
- ✅ **Fallback to GPT-4** if Gemini fails (if configured)
- ❌ **No mock data** - returns error if no AI service available

### Product Search (`/api/products`)
- ⚠️ **Requires API configuration**
- ✅ **Uses Amazon PA-API** if configured (real products)
- ✅ **Uses Google Custom Search** as fallback if configured
- ❌ **Returns error** if no APIs configured (no mock data)

## Testing Real APIs

### Test Image Analysis
```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"imageUrl": "http://localhost:3000/uploads/your-image.jpg"}'
```

### Test AI Explanation
```bash
curl -X POST http://localhost:3000/api/explain \
  -H "Content-Type: application/json" \
  -d '{"analysisData": {"beautyScore": 85, "skinType": "Combination"}}'
```

### Test Product Search
```bash
curl "http://localhost:3000/api/products?category=serum&skinType=Combination"
```

## Error Messages

If APIs are not configured, you'll see clear error messages:
- **Image Analysis**: "Replicate API token is required"
- **Product Search**: "No product APIs configured"
- **AI Explanation**: "No AI service configured"

## Next Steps

1. **For Product Search**: Configure Amazon PA-API or Google Custom Search API
2. **For Production**: Ensure all API keys are set in production environment
3. **Monitor**: Check server logs for API errors and rate limits

## Important Notes

- ⚠️ **No Mock Data**: The app will return errors if APIs are not configured
- ✅ **Real Results Only**: All analysis uses real AI services
- 🔒 **Secure**: API keys stored in `.env.local` (never commit to git)
- 📊 **Rate Limits**: Be aware of API rate limits for production use

