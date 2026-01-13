@echo off
echo Stopping any running Next.js processes...
taskkill /F /IM node.exe /FI "WINDOWTITLE eq *next*" 2>nul
timeout /t 2 /nobreak >nul

echo Starting Next.js Frontend Server...
echo.
echo Server will start on http://localhost:3000
echo Press Ctrl+C to stop
echo.

cd frontend
npm run dev


