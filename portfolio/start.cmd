@echo off
title Portfolio server
cd /d "%~dp0"

if not exist "node_modules" (
  echo Installing packages for the first time...
  call npm install
  if errorlevel 1 goto failed
  echo.
)

echo Starting the site...
echo Public site:  http://localhost:3000
echo Admin panel:  http://localhost:3000/admin
echo.
echo Keep this window open. Press Ctrl+C to stop.
echo.
node server.js
goto end

:failed
echo.
echo Install failed. Make sure Node.js is installed.
pause

:end
pause
