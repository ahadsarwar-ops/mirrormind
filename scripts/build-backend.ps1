# PowerShell script to build the backend
# Run this from the project root directory

Write-Host "🔨 Building Backend..." -ForegroundColor Cyan
Write-Host ""

# Get the script directory (project root)
$scriptPath = Split-Path -Parent $MyInvocation.MyCommand.Path
$backendPath = Join-Path $scriptPath "backend"

# Check if backend directory exists
if (-not (Test-Path $backendPath)) {
    Write-Host "❌ Backend directory not found at: $backendPath" -ForegroundColor Red
    exit 1
}

# Change to backend directory and build
Set-Location $backendPath
Write-Host "📁 Changed to: $backendPath" -ForegroundColor Gray
Write-Host ""

# Run build
npm run build

if ($LASTEXITCODE -eq 0) {
    Write-Host ""
    Write-Host "✅ Backend build completed successfully!" -ForegroundColor Green
} else {
    Write-Host ""
    Write-Host "❌ Build failed with exit code: $LASTEXITCODE" -ForegroundColor Red
    exit $LASTEXITCODE
}

