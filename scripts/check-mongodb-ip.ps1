# MongoDB IP Whitelist Checker

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "MongoDB Atlas IP Whitelist Checker" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

Write-Host "Checking your current IP address..." -ForegroundColor Yellow
try {
    $ip = (Invoke-WebRequest -Uri "https://api.ipify.org" -UseBasicParsing).Content
    Write-Host "Your current IP address: $ip" -ForegroundColor Green
    Write-Host ""
    Write-Host "Next Steps:" -ForegroundColor Cyan
    Write-Host "1. Go to: https://cloud.mongodb.com/v2#/security/network/whitelist" -ForegroundColor White
    Write-Host "2. Click Add IP Address" -ForegroundColor White
    Write-Host "3. For development: Click Allow Access from Anywhere (0.0.0.0/0)" -ForegroundColor Yellow
    Write-Host "   OR add your specific IP: $ip" -ForegroundColor White
    Write-Host "4. Wait 1-2 minutes for changes to apply" -ForegroundColor White
    Write-Host "5. Restart your Next.js server" -ForegroundColor White
    Write-Host ""
    Write-Host "Tip: Use Allow Access from Anywhere for development only!" -ForegroundColor Yellow
    Write-Host "   Remove it and add specific IPs for production." -ForegroundColor Yellow
} catch {
    Write-Host "Failed to get IP address: $_" -ForegroundColor Red
    Write-Host ""
    Write-Host "Manual steps:" -ForegroundColor Cyan
    Write-Host "1. Visit: https://api.ipify.org in your browser" -ForegroundColor White
    Write-Host "2. Copy your IP address" -ForegroundColor White
    Write-Host "3. Go to MongoDB Atlas -> Network Access -> Add IP Address" -ForegroundColor White
}

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""


