# Port Already in Use - Quick Fix

## Error: `EADDRINUSE: address already in use :::3001`

This means port 3001 is already being used by another process.

## Solution

### Option 1: Kill the Process (Recommended)
```powershell
# Kill process on port 3001
Get-NetTCPConnection -LocalPort 3001 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force }
```

### Option 2: Use Different Port
Change the port in `backend/src/server.ts`:
```typescript
const PORT = process.env.BACKEND_PORT || 3002  // Use 3002 instead
```

### Option 3: Find and Kill Manually
```powershell
# Find process ID
netstat -ano | findstr ":3001"

# Kill process (replace PID with actual number)
taskkill /PID <PID> /F
```

## After Killing the Port

Restart your backend:
```bash
cd backend
npm run dev
```

## Prevention

Always stop servers properly:
- Press `Ctrl + C` in the terminal where the server is running
- Or use the kill command before starting a new server

