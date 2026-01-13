# MongoDB Connection Test Script
# This script helps you test and fix MongoDB authentication

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "MongoDB Connection Test & Fix" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Check if .env.local exists
$envFile = ".env.local"
if (-not (Test-Path $envFile)) {
    Write-Host "[!] ERROR: .env.local file not found!" -ForegroundColor Red
    Write-Host "[*] Creating from template..." -ForegroundColor Yellow
    
    if (Test-Path "env.template") {
        Copy-Item "env.template" ".env.local"
        Write-Host "[+] Created .env.local from template" -ForegroundColor Green
        Write-Host "[!] Please edit .env.local and add your MongoDB credentials" -ForegroundColor Yellow
    } else {
        Write-Host "[!] ERROR: env.template not found!" -ForegroundColor Red
        exit 1
    }
    Write-Host ""
}

# Read .env.local
Write-Host "[*] Reading .env.local..." -ForegroundColor Yellow
$envContent = Get-Content $envFile -Raw

# Extract MongoDB URI
$mongodbUri = ""
if ($envContent -match "MONGODB_URI=(.+)") {
    $mongodbUri = $matches[1].Trim()
} elseif ($envContent -match "DATABASE_URL=(.+)") {
    $mongodbUri = $matches[1].Trim()
}

if (-not $mongodbUri) {
    Write-Host "[!] ERROR: MONGODB_URI or DATABASE_URL not found in .env.local" -ForegroundColor Red
    Write-Host ""
    Write-Host "Please add one of these lines to .env.local:" -ForegroundColor Yellow
    Write-Host "  MONGODB_URI=mongodb+srv://USERNAME:PASSWORD@cluster.mongodb.net/database" -ForegroundColor White
    Write-Host ""
    exit 1
}

# Mask password for display
$maskedUri = $mongodbUri -replace "://([^:]+):([^@]+)@", "://`$1:****@"
Write-Host "[+] Found MongoDB URI: $maskedUri" -ForegroundColor Green
Write-Host ""

# Check for common issues
Write-Host "[*] Checking for common issues..." -ForegroundColor Yellow

$issues = @()

# Check for quotes
if ($mongodbUri -match '^["'']|["'']$') {
    $issues += "Connection string has quotes (remove them)"
}

# Check for spaces
if ($mongodbUri -match '^\s|\s$') {
    $issues += "Connection string has leading/trailing spaces"
}

# Check format
if (-not ($mongodbUri -match "^mongodb\+?srv?://")) {
    $issues += "Invalid connection string format (should start with mongodb:// or mongodb+srv://)"
}

if ($issues.Count -gt 0) {
    Write-Host "[!] Found issues:" -ForegroundColor Red
    foreach ($issue in $issues) {
        Write-Host "  - $issue" -ForegroundColor Yellow
    }
    Write-Host ""
}

# Extract username and hostname for display
if ($mongodbUri -match "://([^:]+):([^@]+)@([^/]+)") {
    $username = $matches[1]
    $hostname = $matches[3]
    Write-Host "[*] Username: $username" -ForegroundColor Cyan
    Write-Host "[*] Hostname: $hostname" -ForegroundColor Cyan
    Write-Host ""
}

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "FIX INSTRUCTIONS" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""
Write-Host "If you're getting 'bad auth : authentication failed':" -ForegroundColor Yellow
Write-Host ""
Write-Host "1. Go to MongoDB Atlas: https://cloud.mongodb.com" -ForegroundColor White
Write-Host "2. Navigate to: Database Access" -ForegroundColor White
Write-Host "3. Find your user and click 'Edit'" -ForegroundColor White
Write-Host "4. Click 'Edit Password' and create a NEW password" -ForegroundColor White
Write-Host "   IMPORTANT: Use a password WITHOUT special characters" -ForegroundColor Yellow
Write-Host "   Good: MySecurePassword123" -ForegroundColor Green
Write-Host "   Bad:  MySecure@Password#123" -ForegroundColor Red
Write-Host ""
Write-Host "5. Update .env.local with the new password:" -ForegroundColor White
Write-Host "   MONGODB_URI=mongodb+srv://USERNAME:NEW_PASSWORD@cluster.mongodb.net/database" -ForegroundColor Gray
Write-Host ""
Write-Host "6. Check Network Access (IP Whitelist):" -ForegroundColor White
Write-Host "   - Go to: Network Access" -ForegroundColor Gray
Write-Host "   - Add IP: 0.0.0.0/0 (for development)" -ForegroundColor Gray
Write-Host ""
Write-Host "7. Verify User Permissions:" -ForegroundColor White
Write-Host "   - Database Access -> Edit User" -ForegroundColor Gray
Write-Host "   - Ensure user has 'Atlas admin' or 'readWrite' role" -ForegroundColor Gray
Write-Host ""
Write-Host "8. Restart your servers after updating .env.local" -ForegroundColor White
Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Offer to open .env.local in notepad
$response = Read-Host "Would you like to open .env.local in notepad? (Y/N)"
if ($response -eq "Y" -or $response -eq "y") {
    notepad .env.local
}

