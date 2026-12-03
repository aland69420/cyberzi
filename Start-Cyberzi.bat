@echo off
title Cyberzi Platform Server
cd /d "%~dp0"

echo ==================================================
echo   CYBERZI - Starting Platform Server...
echo ==================================================
echo.

where node >nul 2>&1
if errorlevel 1 (
  echo [ERROR] Node.js was not found in PATH.
  echo Please install Node.js 20+ and try again.
  pause
  exit /b 1
)

if not exist "node_modules" (
  echo Installing dependencies for first run...
  call npm.cmd install
  if errorlevel 1 (
    echo [ERROR] Failed to install dependencies.
    pause
    exit /b 1
  )
)

if not exist "dist-server\server\index.js" (
  echo Building Cyberzi production bundle...
  call npm.cmd run build
  if errorlevel 1 (
    echo [ERROR] Build failed.
    pause
    exit /b 1
  )
)

set NODE_ENV=production
if "%PORT%"=="" set PORT=3001

echo.
echo   Local URL:       http://localhost:%PORT%
echo   Operation Zero:  http://localhost:%PORT%/operation-zero
echo   Facilitator:     http://localhost:%PORT%/operation-zero/facilitator
echo   Booth Display:   http://localhost:%PORT%/operation-zero/display
echo.
echo   Opening browser in 2 seconds...
echo   Close this window or press Ctrl+C to stop the server.
echo ==================================================
echo.

start "" /b cmd /c "timeout /t 2 /nobreak >nul & start http://localhost:%PORT%"
node dist-server\server\index.js

if errorlevel 1 (
  echo.
  echo [ERROR] Server stopped unexpectedly.
  pause
)
