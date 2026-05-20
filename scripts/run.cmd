@echo off
setlocal EnableExtensions EnableDelayedExpansion
title FloodGuard Mozambique - dev server
cd /d "%~dp0.."

REM Give Node.js a bigger heap so the dev server doesn't OOM during long sessions.
if "%NODE_OPTIONS%"=="" (
    set "NODE_OPTIONS=--max-old-space-size=4096"
) else (
    echo %NODE_OPTIONS% | findstr /C:"max-old-space-size" >nul || set "NODE_OPTIONS=%NODE_OPTIONS% --max-old-space-size=4096"
)

if not exist ".env" (
    if exist ".env.example" (
        copy /Y ".env.example" ".env" >nul
        echo [FloodGuard] Created .env from .env.example
    )
)

where npm >nul 2>nul
if errorlevel 1 (
    echo [FloodGuard] ERROR: npm was not found in PATH. Install Node.js 18+ from https://nodejs.org
    echo.
    pause
    exit /b 1
)

if not exist "node_modules" (
    echo [FloodGuard] node_modules missing - running 'npm install' first...
    call npm install
    if errorlevel 1 (
        echo [FloodGuard] npm install failed.
        pause
        exit /b 1
    )
)

echo [FloodGuard] prisma db push...
call npx --no-install prisma db push --skip-generate
if errorlevel 1 (
    echo [FloodGuard] prisma db push failed. Try running scripts\update.cmd first.
    pause
    exit /b 1
)

start "FloodGuard browser opener" /min powershell.exe -NoProfile -ExecutionPolicy Bypass -Command "for($i=0;$i -lt 180;$i++){try{$c=New-Object Net.Sockets.TcpClient;$c.Connect('127.0.0.1',3000);$c.Close();Start-Process 'http://127.0.0.1:3000/';break}catch{Start-Sleep -Seconds 1}}"

echo.
echo [FloodGuard] Starting Next.js dev server on http://127.0.0.1:3000/
echo             Press Ctrl+C twice to stop and close this window.
echo.

set RAPID_CRASHES=0

:restart_loop
set START_TIME=%TIME%
call npm run dev:open
set EXIT_CODE=%ERRORLEVEL%

REM Compute elapsed seconds (rough — only the seconds portion).
for /F "tokens=1-4 delims=:.," %%a in ("%START_TIME%") do set /A START_SECS=(%%a*3600)+(%%b*60)+%%c
for /F "tokens=1-4 delims=:.," %%a in ("%TIME%") do set /A END_SECS=(%%a*3600)+(%%b*60)+%%c
set /A ELAPSED=END_SECS-START_SECS
if %ELAPSED% LSS 0 set /A ELAPSED+=86400

echo.
echo [FloodGuard] Dev server exited (code %EXIT_CODE% after %ELAPSED%s).

if %ELAPSED% LSS 15 (
    set /A RAPID_CRASHES+=1
    if !RAPID_CRASHES! GEQ 3 (
        echo [FloodGuard] 3 quick crashes in a row — cleaning .next once and retrying.
        if exist ".next" rmdir /s /q ".next"
        set RAPID_CRASHES=0
        timeout /t 2 /nobreak >nul
    ) else (
        echo [FloodGuard] Quick crash !RAPID_CRASHES!/3 — restarting in 4s. Ctrl+C to abort.
        timeout /t 4 /nobreak >nul
    )
) else (
    set RAPID_CRASHES=0
    echo [FloodGuard] Restarting...
    timeout /t 1 /nobreak >nul
)
goto restart_loop

endlocal
