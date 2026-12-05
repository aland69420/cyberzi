@echo off
cd /d "%~dp0"
set "NODE_EXE="
where node >nul 2>nul && set "NODE_EXE=node"
if not defined NODE_EXE if exist "C:\Program Files\nodejs\node.exe" set "NODE_EXE=C:\Program Files\nodejs\node.exe"
if not defined NODE_EXE if exist "C:\Program Files\Microsoft Visual Studio\18\Community\MSBuild\Microsoft\VisualStudio\NodeJs\node.exe" set "NODE_EXE=C:\Program Files\Microsoft Visual Studio\18\Community\MSBuild\Microsoft\VisualStudio\NodeJs\node.exe"
if not defined NODE_EXE (
  echo Node.js was not found. Please install Node.js 22+ and try again.
  pause
  exit /b 1
)
echo Starting Cyberzi server on http://localhost:8787 ...
start "" cmd /c "timeout /t 2 /nobreak >nul && start http://localhost:8787"
"%NODE_EXE%" server\index.mjs
pause
