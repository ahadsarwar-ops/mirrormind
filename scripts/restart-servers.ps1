# PowerShell script to restart both servers
# Run this script to restart both frontend and backend

Write-Host "🔄 Restarting MirrorMind Servers..." -ForegroundColor Cyan
Write-Host ""

# Stop any existing Node processes (be careful - this stops ALL node processes)
Write-Host "⚠️  Stopping existing Node.js processes..." -ForegroundColor Yellow
Get-Process node -ErrorAction SilentlyContinue | Stop-Process -Force -ErrorAction SilentlyContinue
Start-Sleep -Seconds 2

Write-Host ""
Write-Host "✅ Servers stopped" -ForegroundColor Green
Write-Host ""
Write-Host "📋 To start servers, open TWO separate terminal windows:" -ForegroundColor Cyan
Write-Host ""
Write-Host "Terminal 1 (Frontend):" -ForegroundColor Yellow
Write-Host "  cd frontend" -ForegroundColor White
Write-Host "  npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "Terminal 2 (Backend):" -ForegroundColor Yellow
Write-Host "  cd backend" -ForegroundColor White
Write-Host "  npm run dev" -ForegroundColor White
Write-Host ""
Write-Host "Or use the batch files:" -ForegroundColor Cyan
Write-Host "  .\restart-frontend.bat" -ForegroundColor White
Write-Host "  .\restart-backend.bat" -ForegroundColor White
Write-Host ""


