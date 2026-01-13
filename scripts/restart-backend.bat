@echo off
echo Stopping any running backend processes...
taskkill /F /IM node.exe /FI "WINDOWTITLE eq *backend*" 2>nul
timeout /t 2 /nobreak >nul

echo Starting Backend Server...
echo.
echo Server will start on http://localhost:5000 (or configured port)
echo Press Ctrl+C to stop
echo.

cd backend
npm run dev


