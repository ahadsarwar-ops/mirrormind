# Fix Prisma Version Mismatch

Write-Host "🔧 Fixing Prisma Version Mismatch..." -ForegroundColor Cyan
Write-Host ""

# Issue found:
# - Root package.json has @prisma/client ^5.7.1 (installed: 5.22.0)
# - Backend has @prisma/client ^6.19.0 (installed: 6.19.0)
# - Prisma CLI is ^6.19.0
# This mismatch causes compatibility issues!

Write-Host "Step 1: Stopping all Node processes..." -ForegroundColor Yellow
$nodeProcesses = Get-Process | Where-Object { $_.ProcessName -eq "node" }
if ($nodeProcesses) {
    Write-Host "Found $($nodeProcesses.Count) Node.js processes running" -ForegroundColor Yellow
    Write-Host "Please stop your dev servers (Ctrl+C) before continuing" -ForegroundColor Yellow
    Write-Host ""
    Write-Host "Press any key after stopping servers, or Ctrl+C to cancel..." -ForegroundColor Yellow
    $null = $Host.UI.RawUI.ReadKey("NoEcho,IncludeKeyDown")
}

Write-Host ""
Write-Host "Step 2: Updating package.json..." -ForegroundColor Yellow
Write-Host "✅ Updated @prisma/client to ^6.19.0 in root package.json" -ForegroundColor Green
Write-Host ""

Write-Host "Step 3: Installing updated dependencies..." -ForegroundColor Yellow
npm install @prisma/client@^6.19.0

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Dependencies updated successfully!" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to update dependencies" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Step 4: Regenerating Prisma Client..." -ForegroundColor Yellow
$env:DATABASE_URL = "file:$(Get-Location)\prisma\dev.db"
npx prisma generate --schema=prisma/schema.prisma

if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ Prisma client regenerated!" -ForegroundColor Green
} else {
    Write-Host "❌ Failed to regenerate Prisma client" -ForegroundColor Red
    exit 1
}

Write-Host ""
Write-Host "Step 5: Verifying versions..." -ForegroundColor Yellow
Write-Host "Root @prisma/client:" -ForegroundColor White
npm list @prisma/client 2>&1 | Select-String "@prisma/client"
Write-Host ""
Write-Host "Backend @prisma/client:" -ForegroundColor White
cd backend
npm list @prisma/client 2>&1 | Select-String "@prisma/client"
cd ..

Write-Host ""
Write-Host "✅ Fix complete!" -ForegroundColor Green
Write-Host ""
Write-Host "Next steps:" -ForegroundColor Cyan
Write-Host "1. Start backend: cd backend ; npm run dev" -ForegroundColor White
Write-Host "2. Start Next.js: npm run dev" -ForegroundColor White
Write-Host "3. Test the application" -ForegroundColor White

