@echo off
setlocal
cd /d "%~dp0"
echo ======================================
echo          MEDYQUERY 5.0
echo ======================================
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js 20 or newer is required.
  echo Install Node.js from https://nodejs.org/
  pause
  exit /b 1
)
if not exist node_modules (
  echo Installing the one required package...
  call npm install
  if errorlevel 1 (
    echo Installation failed. Run npm install manually.
    pause
    exit /b 1
  )
)
call npm start
pause
