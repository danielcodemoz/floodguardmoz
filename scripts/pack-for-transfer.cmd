@echo off
powershell.exe -ExecutionPolicy Bypass -NoProfile -File "%~dp0pack-for-transfer.ps1" %*
