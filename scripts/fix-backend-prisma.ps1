# Backend Prisma Client Fix Script

Write-Host "🔧 Fixing Backend Prisma Client..." -ForegroundColor Cyan
Write-Host ""

# Step 1: Check if backend is running
Write-Host "Step 1: Checking backend status..." -ForegroundColor Yellow
$backendProcess = Get-Process | Where-Object { $_.ProcessName -like "*node*" -or $_.ProcessName -like "*tsx*" } | Where-Object { $_.Path -like "*mirrormind*" }
if ($backendProcess) {
    Write-Host "⚠️  Backend server is running. Please stop it first:" -ForegroundColor Yellow
    Write-Host "   Press Ctrl+C in the backend terminal, then run this script again" -ForegroundColor White
    Write-Host ""
    Write-Host "Or stop it manually:" -ForegroundColor Yellow
    foreach ($proc in $backendProcess) {
        Write-Host "   Stop-Process -Id $($proc.Id)" -ForegroundColor Gray
    }
    exit 1
}

Write-Host "✅ No backend process found (or it's safe to proceed)" -ForegroundColor Green
Write-Host ""

# Step 2: Set DATABASE_URL
Write-Host "Step 2: Setting DATABASE_URL..." -ForegroundColor Yellow
$projectRoot = Get-Location
$dbPath = Join-Path $projectRoot "prisma\dev.db"
$env:DATABASE_URL = "file:$($dbPath.Replace('\', '/'))"
Write-Host "✅ DATABASE_URL: $env:DATABASE_URL" -ForegroundColor Green
Write-Host ""

# Step 3: Regenerate Prisma Client
Write-Host "Step 3: Regenerating Prisma Client..." -ForegroundColor Yellow
try {
    npx prisma generate --schema=prisma/schema.prisma
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Prisma client regenerated successfully!" -ForegroundColor Green
    } else {
        Write-Host "❌ Failed to regenerate Prisma client" -ForegroundColor Red
        exit 1
    }
} catch {
    Write-Host "❌ Error regenerating Prisma client: $_" -ForegroundColor Red
    exit 1
}
Write-Host ""

# Step 4: Verify
Write-Host "Step 4: Verifying Prisma client..." -ForegroundColor Yellow
try {
    node scripts/test-prisma-nextjs.js
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Prisma client verification passed!" -ForegroundColor Green
    } else {
        Write-Host "⚠️  Prisma client verification had issues" -ForegroundColor Yellow
    }
} catch {
    Write-Host "⚠️  Could not verify Prisma client: $_" -ForegroundColor Yellow
}
Write-Host ""

Write-Host "✅ Fix complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Start backend: cd backend ; npm run dev" -ForegroundColor White
Write-Host "2. Start Next.js: npm run dev" -ForegroundColor White
Write-Host "3. Test dashboard at http://localhost:3000/dashboard" -ForegroundColor White

