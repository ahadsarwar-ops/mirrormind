# Kill Ports Script

## Quick Commands to Kill Ports

### PowerShell (Recommended)
```powershell
# Kill port 5000 (Backend)
Get-NetTCPConnection -LocalPort 5000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force }

# Kill port 3000 (Frontend)
Get-NetTCPConnection -LocalPort 3000 -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force }

# Kill both at once
5000,3000 | ForEach-Object { Get-NetTCPConnection -LocalPort $_ -ErrorAction SilentlyContinue | Select-Object -ExpandProperty OwningProcess | ForEach-Object { Stop-Process -Id $_ -Force } }
```

### Command Prompt (Alternative)
```cmd
# Find process on port 5000
netstat -ano | findstr :5000

# Kill process (replace PID with actual process ID)
taskkill /PID <PID> /F

# Find process on port 3000
netstat -ano | findstr :3000

# Kill process
taskkill /PID <PID> /F
```

### One-liner to kill both ports
```powershell
5000,3000 | ForEach-Object { $port = $_; netstat -ano | findstr ":$port" | ForEach-Object { $pid = ($_ -split '\s+')[-1]; if ($pid) { taskkill /PID $pid /F } } }
```

## Verify Ports are Free
```powershell
netstat -ano | findstr ":5000 :3000"
```
If no output, ports are free!

