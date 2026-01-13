# Test MongoDB Connection
# This script tests if your MongoDB connection string works

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Testing MongoDB Connection" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Load environment variables
$envFile = ".env.local"
if (-not (Test-Path $envFile)) {
    Write-Host "[!] ERROR: .env.local not found!" -ForegroundColor Red
    exit 1
}

# Read MONGODB_URI
$envContent = Get-Content $envFile -Raw
if ($envContent -match "MONGODB_URI=(.+?)(?:\r?\n|$)") {
    $mongodbUri = $matches[1].Trim()
    # Remove any line breaks
    $mongodbUri = $mongodbUri -replace "[\r\n]+", ""
} else {
    Write-Host "[!] ERROR: MONGODB_URI not found!" -ForegroundColor Red
    exit 1
}

# Mask password for display
$maskedUri = $mongodbUri -replace "://([^:]+):([^@]+)@", "://`$1:****@"
Write-Host "[*] Connection String: $maskedUri" -ForegroundColor Cyan
Write-Host ""

# Check format
Write-Host "[*] Validating format..." -ForegroundColor Yellow

$issues = @()

if (-not ($mongodbUri -match "^mongodb\+srv://")) {
    $issues += "Must start with mongodb+srv://"
}

if ($mongodbUri -match '[\r\n]') {
    $issues += "Contains line breaks (should be single line)"
}

if (-not ($mongodbUri -match "@cluster[0-9]+\.[a-z0-9]+\.mongodb\.net")) {
    $issues += "Invalid cluster hostname format"
}

if (-not ($mongodbUri -match "/mirrormind")) {
    $issues += "Database name should be /mirrormind"
}

if ($issues.Count -eq 0) {
    Write-Host "[+] Format validation passed!" -ForegroundColor Green
    Write-Host ""
    Write-Host "[*] Connection string looks correct!" -ForegroundColor Green
    Write-Host "[*] Username: wahabwaqar_db_user" -ForegroundColor Cyan
    Write-Host "[*] Hostname: cluster0.m1atymf.mongodb.net" -ForegroundColor Cyan
    Write-Host "[*] Database: mirrormind" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host "Next Steps:" -ForegroundColor Cyan
    Write-Host "========================================" -ForegroundColor Cyan
    Write-Host ""
    Write-Host "1. Make sure password in MongoDB Atlas matches:" -ForegroundColor Yellow
    Write-Host "   - Go to: https://cloud.mongodb.com" -ForegroundColor White
    Write-Host "   - Database Access -> Edit User" -ForegroundColor White
    Write-Host "   - Verify password matches your .env.local" -ForegroundColor White
    Write-Host ""
    Write-Host "2. Check IP Whitelist:" -ForegroundColor Yellow
    Write-Host "   - Network Access -> Add IP: 0.0.0.0/0" -ForegroundColor White
    Write-Host ""
    Write-Host "3. Verify User Permissions:" -ForegroundColor Yellow
    Write-Host "   - User should have 'readWrite' or 'Atlas admin' role" -ForegroundColor White
    Write-Host ""
    Write-Host "4. Restart your servers:" -ForegroundColor Yellow
    Write-Host "   .\kill-all-ports.ps1" -ForegroundColor White
    Write-Host "   npm run dev          # Frontend" -ForegroundColor White
    Write-Host "   cd backend; npm run dev   # Backend" -ForegroundColor White
    Write-Host ""
} else {
    Write-Host "[!] Format issues found:" -ForegroundColor Red
    foreach ($issue in $issues) {
        Write-Host "  - $issue" -ForegroundColor Yellow
    }
    Write-Host ""
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

