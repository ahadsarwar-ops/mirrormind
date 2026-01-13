# PowerShell script to kill all Node.js processes and free up ports

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Killing All Node.js Processes & Ports" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""

# Kill all Node.js processes
Write-Host "[*] Stopping all Node.js processes..." -ForegroundColor Yellow
$nodeProcesses = Get-Process node -ErrorAction SilentlyContinue
if ($nodeProcesses) {
    $nodeProcesses | Stop-Process -Force
    Write-Host "[+] Stopped $($nodeProcesses.Count) Node.js process(es)" -ForegroundColor Green
} else {
    Write-Host "[i] No Node.js processes found" -ForegroundColor Gray
}

Write-Host ""

# Function to kill process on a specific port
function Kill-Port {
    param([int]$Port)
    $connections = Get-NetTCPConnection -LocalPort $Port -ErrorAction SilentlyContinue
    if ($connections) {
        foreach ($conn in $connections) {
            if ($conn.State -eq "Listen") {
                $pid = $conn.OwningProcess
                $process = Get-Process -Id $pid -ErrorAction SilentlyContinue
                if ($process) {
                    $processName = $process.ProcessName
                    Write-Host "[*] Killing process $pid ($processName) on port $Port..." -ForegroundColor Yellow
                    Stop-Process -Id $pid -Force -ErrorAction SilentlyContinue
                }
            }
        }
        Write-Host "[+] Port $Port is now free" -ForegroundColor Green
    } else {
        Write-Host "[+] Port $Port is already free" -ForegroundColor Green
    }
}

Write-Host "Checking common development ports..." -ForegroundColor Cyan
Write-Host ""

# Kill processes on common ports
Kill-Port -Port 3000
Kill-Port -Port 3001
Kill-Port -Port 3002
Kill-Port -Port 5000
Kill-Port -Port 8080
Kill-Port -Port 8000

Write-Host ""
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "[+] Done! All ports should be free now." -ForegroundColor Green
Write-Host "========================================" -ForegroundColor Cyan
Write-Host ""


