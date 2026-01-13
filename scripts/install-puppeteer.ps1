# Enhanced Puppeteer Installation Script
# This script tries multiple methods to install Puppeteer

param(
    [switch]$SkipChromium = $false
)

$ErrorActionPreference = "Continue"
$projectPath = Split-Path -Parent $MyInvocation.MyCommand.Path
Set-Location $projectPath

Write-Host "`n========================================" -ForegroundColor Cyan
Write-Host "  Puppeteer Installation Script" -ForegroundColor Cyan
Write-Host "========================================`n" -ForegroundColor Cyan

# Configure npm for better reliability
Write-Host "Configuring npm settings..." -ForegroundColor Yellow
npm config set fetch-timeout 600000 2>$null
npm config set fetch-retries 10 2>$null
npm config set registry https://registry.npmjs.org/ 2>$null

# Method 1: Standard installation
Write-Host "`n[Method 1] Attempting standard installation..." -ForegroundColor Green
$result = npm install puppeteer 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ SUCCESS! Puppeteer installed via standard method." -ForegroundColor Green
    npm list puppeteer
    exit 0
}
Write-Host "❌ Standard installation failed" -ForegroundColor Red

# Method 2: Try with Chinese mirror
Write-Host "`n[Method 2] Trying with npm mirror (npmmirror.com)..." -ForegroundColor Green
$result = npm install puppeteer --registry=https://registry.npmmirror.com 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ SUCCESS! Puppeteer installed via mirror." -ForegroundColor Green
    npm config set registry https://registry.npmjs.org/ 2>$null
    npm list puppeteer
    exit 0
}
Write-Host "❌ Mirror installation failed" -ForegroundColor Red

# Method 3: Try installing without scripts (faster, but may need manual Chromium)
if ($SkipChromium) {
    Write-Host "`n[Method 3] Installing without Chromium download..." -ForegroundColor Green
    $env:PUPPETEER_SKIP_DOWNLOAD = "true"
    $result = npm install puppeteer 2>&1
    if ($LASTEXITCODE -eq 0) {
        Write-Host "✅ Puppeteer installed (without Chromium)." -ForegroundColor Yellow
        Write-Host "⚠️  You'll need to install Chromium separately or use system Chrome." -ForegroundColor Yellow
        npm list puppeteer
        exit 0
    }
}

# Method 4: Try puppeteer-core (lighter alternative)
Write-Host "`n[Method 4] Trying puppeteer-core (lighter alternative)..." -ForegroundColor Green
$result = npm install puppeteer-core 2>&1
if ($LASTEXITCODE -eq 0) {
    Write-Host "✅ puppeteer-core installed successfully!" -ForegroundColor Green
    Write-Host "⚠️  Note: puppeteer-core requires system Chrome/Chromium." -ForegroundColor Yellow
    Write-Host "   Update your code to use puppeteer-core with executablePath." -ForegroundColor Yellow
    npm list puppeteer-core
    exit 0
}

# All methods failed
Write-Host "`n❌ All installation methods failed." -ForegroundColor Red
Write-Host "`nPossible solutions:" -ForegroundColor Yellow
Write-Host "1. Check your internet connection and try again"
Write-Host "2. Use a VPN if behind a firewall"
Write-Host "3. Try installing manually: npm install puppeteer"
Write-Host "4. Download Chromium manually and set PUPPETEER_EXECUTABLE_PATH"
Write-Host "5. The app will work without Puppeteer (web scraping disabled)"
Write-Host "`nTo retry, run: .\install-puppeteer.ps1" -ForegroundColor Cyan
exit 1
