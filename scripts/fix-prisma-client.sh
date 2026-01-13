#!/bin/bash
# Fix script for Prisma client regeneration

echo "🔄 Regenerating Prisma Client..."

# Set DATABASE_URL
export DATABASE_URL="file:$(pwd)/prisma/dev.db"

# Generate Prisma client
echo "📦 Generating Prisma client..."
npx prisma generate --schema=prisma/schema.prisma

echo "✅ Prisma client regenerated!"
echo ""
echo "⚠️  IMPORTANT: Restart your backend server for changes to take effect:"
echo "   1. Stop the backend (Ctrl+C)"
echo "   2. Run: npm run dev:backend"

