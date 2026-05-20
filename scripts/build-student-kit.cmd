@echo off
powershell.exe -ExecutionPolicy Bypass -NoProfile -File "%~dp0build-student-kit.ps1" %*
