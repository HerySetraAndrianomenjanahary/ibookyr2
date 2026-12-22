@echo off
setlocal
cd /d "%~dp0"
where node.exe >nul 2>&1 || goto missing
if /i "%~1"=="--offline" goto offline
if exist node_modules\.bin\astro.cmd goto astro
echo Installing iBooky dependencies for the first launch...
call npm.cmd install --no-audit --no-fund --fetch-retries=1
if errorlevel 1 goto offline
:astro
call npm.cmd run dev -- --host 127.0.0.1 --port 4321 --open
if not errorlevel 1 exit /b 0
:offline
echo Starting offline preview without Astro build validation.
node --experimental-strip-types scripts/preview.mjs %1 %2
if errorlevel 1 pause
exit /b
:missing
echo Install Node.js 22.14 or newer and run this launcher again.
pause
exit /b 1
