@echo off
cd /d "%~dp0.."
echo Stopping processes on port 3000...
for /f "tokens=5" %%a in ('netstat -ano ^| findstr :3000 ^| findstr LISTENING') do taskkill /F /PID %%a >nul 2>&1
if exist .next (
  echo Removing .next cache...
  rmdir /s /q .next
)
echo Starting dev server at http://localhost:3000
call npm.cmd run dev
