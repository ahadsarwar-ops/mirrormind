@echo off
echo Fixing Next.js ChunkLoadError...
echo.

echo Step 1: Stopping any running Next.js processes...
taskkill /F /IM node.exe 2>nul
timeout /t 2 /nobreak >nul

echo Step 2: Clearing .next cache folder...
if exist .next (
    rmdir /s /q .next
    echo .next folder cleared
) else (
    echo .next folder not found
)

echo Step 3: Clearing node_modules cache...
if exist node_modules\.cache (
    rmdir /s /q node_modules\.cache
    echo node_modules cache cleared
)

echo Step 4: Clearing npm cache...
call npm cache clean --force

echo.
echo Cache cleared successfully!
echo.
echo Please restart your dev server with: npm run dev
echo.
pause


