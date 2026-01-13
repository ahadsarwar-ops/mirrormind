@echo off
echo ========================================
echo Killing All Node.js Processes
echo ========================================
echo.

echo Stopping all Node.js processes...
taskkill /F /IM node.exe 2>nul

if %errorlevel% == 0 (
    echo ✅ All Node.js processes stopped successfully
) else (
    echo ℹ️  No Node.js processes were running
)

echo.
echo Checking common ports...
echo.

netstat -ano | findstr ":3000" >nul
if %errorlevel% == 0 (
    echo Port 3000 is in use
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3000" ^| findstr "LISTENING"') do (
        echo   Killing process %%a on port 3000...
        taskkill /F /PID %%a >nul 2>&1
    )
) else (
    echo Port 3000 is free
)

netstat -ano | findstr ":5000" >nul
if %errorlevel% == 0 (
    echo Port 5000 is in use
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":5000" ^| findstr "LISTENING"') do (
        echo   Killing process %%a on port 5000...
        taskkill /F /PID %%a >nul 2>&1
    )
) else (
    echo Port 5000 is free
)

netstat -ano | findstr ":3001" >nul
if %errorlevel% == 0 (
    echo Port 3001 is in use
    for /f "tokens=5" %%a in ('netstat -ano ^| findstr ":3001" ^| findstr "LISTENING"') do (
        echo   Killing process %%a on port 3001...
        taskkill /F /PID %%a >nul 2>&1
    )
) else (
    echo Port 3001 is free
)

echo.
echo ========================================
echo Done! All ports should be free now.
echo ========================================
echo.
pause


