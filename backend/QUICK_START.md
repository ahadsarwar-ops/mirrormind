# Quick Start Guide

## Running the Backend

**IMPORTANT:** Use `npm run dev` (NOT `npm start`)

```bash
cd backend
npm run dev
```

The `npm start` command requires building first. Use `npm run dev` for development.

## What Each Command Does

- `npm run dev` - Runs TypeScript directly with tsx (no build needed) ✅ USE THIS
- `npm run build` - Compiles TypeScript to JavaScript
- `npm start` - Runs compiled JavaScript (requires build first)

## Troubleshooting

If you see "Cannot find module dist/server.js":
- Use `npm run dev` instead of `npm start`
- Or run `npm run build` first, then `npm start`

## Environment Variables

The backend automatically loads `.env.local` from the root directory.
Make sure your `.env.local` file is in the project root (not in backend/).

