@echo off
setlocal
cd /d "%~dp0"
where node >nul 2>nul
if errorlevel 1 (
  echo Node.js is required. Install the LTS version from https://nodejs.org, then run this file again.
  pause
  exit /b 1
)
if not exist "node_modules\vite\bin\vite.js" (
  echo Installing packages for the first run. This needs an internet connection and takes a minute...
  call npm.cmd install
  if errorlevel 1 (
    echo Package installation failed. Check your internet connection and try again.
    pause
    exit /b 1
  )
)
echo Ayadi is starting. Keep this window open while you use the website.
echo Press Ctrl+C to stop it.
call npm.cmd run dev -- --open
pause
