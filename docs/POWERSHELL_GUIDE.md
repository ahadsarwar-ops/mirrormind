# PowerShell Quick Reference Guide
# ===================================
# 
# PowerShell uses SEMICOLON (;) instead of && for command chaining
#
# ❌ WRONG (Bash/CMD syntax):
#   cd backend && npm run build
#
# ✅ CORRECT (PowerShell syntax):
#   cd backend; npm run build
#
# Or use separate commands:
#   cd backend
#   npm run build
#
# ===================================
# Common Commands:
# ===================================
#
# Build Backend:
#   cd backend; npm run build
#   OR: .\build-backend.ps1
#
# Run Backend:
#   cd backend; npm run dev
#   OR: .\restart-backend.bat
#
# Run Frontend:
#   npm run dev
#   OR: .\restart-frontend.bat
#
# Build Frontend:
#   npm run build
#
# Kill All Ports:
#   .\kill-all-ports.ps1
#
# ===================================
# Important: Always run from project root!
# Project root: C:\Users\wahab waqar\Downloads\mirrormind\mirrormind project
# ===================================

