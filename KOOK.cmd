@echo off
setlocal
where node.exe >nul 2>&1
if errorlevel 1 (
  echo https://nodejs.org/zh-cn
  echo Please install Node.js first.
  pause
  exit /b 1
)
node.exe "%~dp0patch.cjs" menu
pause
