@echo off
setlocal
cd /d "%~dp0.."
powershell.exe -ExecutionPolicy Bypass -NoProfile -File "%~dp0update.ps1"
if errorlevel 1 exit /b 1
pause
