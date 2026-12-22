@echo off
setlocal
where node >nul 2>&1
if errorlevel 1 (
    echo Node.js is required. Install it from https://nodejs.org/ and try again.
    pause
    exit /b 1
)

cd /d "%~dp0"
node -e "process.exit(+process.versions.node.split('.')[0] >= 24 ? 0 : 1)"
if errorlevel 1 (
    echo Pairify requires Node.js 24 or newer.
    pause
    exit /b 1
)
if not exist "client\node_modules\.bin\vite.cmd" (
    call npm --prefix client ci
    if errorlevel 1 goto build_error
)
call npm --prefix client run build
if errorlevel 1 goto build_error
node "%~dp0server.js"
if errorlevel 1 (
    pause
    exit /b 1
)
exit /b 0
:build_error
echo Pairify could not build the web client.
pause
exit /b 1
