# Fix script for Prisma client regeneration (Windows PowerShell)

Write-Host "🔄 Regenerating Prisma Client..." -ForegroundColor Cyan

# Set DATABASE_URL
$env:DATABASE_URL = "file:$(Get-Location)\prisma\dev.db"

# Generate Prisma client
Write-Host "📦 Generating Prisma client..." -ForegroundColor Yellow
npx prisma generate --schema=prisma/schema.prisma

Write-Host "✅ Prisma client regenerated!" -ForegroundColor Green
Write-Host ""
Write-Host "⚠️  IMPORTANT: Restart your backend server for changes to take effect:" -ForegroundColor Yellow
Write-Host "   1. Stop the backend (Ctrl+C)" -ForegroundColor White
Write-Host "   2. Run: npm run dev:backend" -ForegroundColor White

