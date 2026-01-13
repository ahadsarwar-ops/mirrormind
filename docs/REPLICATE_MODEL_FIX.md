# Replicate Model Fix

## Issue
The error "Invalid version or not permitted" (422) means the Replicate model version doesn't exist or isn't accessible.

## Solution Applied
Updated the code to try multiple model options automatically. If one fails, it will try the next one.

## Manual Fix (If Needed)

If automatic model selection doesn't work, you can manually specify a valid model:

1. **Find a valid model**:
   - Go to https://replicate.com/models
   - Search for "llava" or "vision" models
   - Copy a valid model ID

2. **Update the model in code**:
   - Edit `app/api/analyze/route.ts`
   - Replace the model ID in the `replicate.run()` call
   - Use format: `"username/model-name"` or `"username/model-name:version"`

## Alternative: Use a Different Vision Model

Some alternatives:
- `meta/llama-2-13b-chat` (if it supports images)
- `mistralai/mixtral-8x7b-instruct-v0.1`
- Search Replicate for "image analysis" or "vision" models

## Testing

After updating, test the analysis again. The code will now:
1. Try multiple models automatically
2. Use the first one that works
3. Provide better error messages if all fail

