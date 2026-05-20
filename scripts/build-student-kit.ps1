# Builds a double-click student package (portable Node + pre-built app). Teacher runs once; students only click OPEN WEBSITE.
param(
    [switch]$SkipNodeDownload,
    [string]$NodeVersion = "v20.18.3"
)

$ErrorActionPreference = "Stop"
$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

$OutRoot = Join-Path $ProjectRoot "dist\FloodGuard-Student"
$AppDir = Join-Path $OutRoot "app"
$RuntimeNode = Join-Path $OutRoot "runtime\node"
$NodeExe = Join-Path $RuntimeNode "node.exe"

Write-Host "[FloodGuard] Building production app (standalone)..." -ForegroundColor Cyan
if (-not (Test-Path (Join-Path $ProjectRoot ".env"))) {
    Copy-Item (Join-Path $ProjectRoot ".env.example") (Join-Path $ProjectRoot ".env")
}

npm run build
if ($LASTEXITCODE -ne 0) { throw "npm run build failed" }

Write-Host "[FloodGuard] Preparing database..."
npx prisma db push --skip-generate | Out-Host
if (-not (Test-Path (Join-Path $ProjectRoot "prisma\dev.db"))) {
    npm run db:seed
}

$standalone = Join-Path $ProjectRoot ".next\standalone"
if (-not (Test-Path (Join-Path $standalone "server.js"))) {
    throw "Standalone build not found. Check next.config.ts output: 'standalone'."
}

if (Test-Path $OutRoot) { Remove-Item $OutRoot -Recurse -Force }
New-Item -ItemType Directory -Path $AppDir -Force | Out-Null
New-Item -ItemType Directory -Path (Join-Path $OutRoot "runtime") -Force | Out-Null

Write-Host "[FloodGuard] Copying standalone server..."
Copy-Item -Path (Join-Path $standalone "*") -Destination $AppDir -Recurse -Force
Copy-Item -Path (Join-Path $ProjectRoot ".next\static") -Destination (Join-Path $AppDir ".next\static") -Recurse -Force
Copy-Item -Path (Join-Path $ProjectRoot "public") -Destination (Join-Path $AppDir "public") -Recurse -Force

Write-Host "[FloodGuard] Copying Prisma database..."
New-Item -ItemType Directory -Path (Join-Path $AppDir "prisma") -Force | Out-Null
Copy-Item (Join-Path $ProjectRoot "prisma\schema.prisma") (Join-Path $AppDir "prisma\schema.prisma")
if (Test-Path (Join-Path $ProjectRoot "prisma\dev.db")) {
    Copy-Item (Join-Path $ProjectRoot "prisma\dev.db") (Join-Path $AppDir "prisma\dev.db")
}

@"
DATABASE_URL=file:./prisma/dev.db
PORT=3000
HOSTNAME=127.0.0.1
NODE_ENV=production
"@ | Set-Content -Path (Join-Path $AppDir ".env") -Encoding UTF8

if (-not $SkipNodeDownload -and -not (Test-Path $NodeExe)) {
    Write-Host "[FloodGuard] Downloading portable Node.js $NodeVersion (one-time, ~30 MB)..."
    $zipName = "node-$NodeVersion-win-x64.zip"
    $url = "https://nodejs.org/dist/$NodeVersion/$zipName"
    $zipPath = Join-Path $env:TEMP $zipName
    Invoke-WebRequest -Uri $url -OutFile $zipPath -UseBasicParsing
    $extract = Join-Path $env:TEMP "node-portable-$NodeVersion"
    if (Test-Path $extract) { Remove-Item $extract -Recurse -Force }
    Expand-Archive -Path $zipPath -DestinationPath $extract -Force
    $inner = Get-ChildItem $extract -Directory | Select-Object -First 1
    New-Item -ItemType Directory -Path $RuntimeNode -Force | Out-Null
    Copy-Item -Path (Join-Path $inner.FullName "*") -Destination $RuntimeNode -Recurse -Force
    Remove-Item $zipPath -Force -ErrorAction SilentlyContinue
    Remove-Item $extract -Recurse -Force -ErrorAction SilentlyContinue
}

if (-not (Test-Path $NodeExe)) {
    Write-Warning "Portable Node not bundled. Place node.exe in: $RuntimeNode"
}

# --- Launchers (root of student folder) ---
$bat = @'
@echo off
title FloodGuard Mozambique
cd /d "%~dp0"

if not exist "%~dp0runtime\node\node.exe" (
  echo.
  echo  [FloodGuard] Portable Node is missing from this folder.
  echo  Ask your teacher for the complete student package.
  echo.
  pause
  exit /b 1
)

set "PATH=%~dp0runtime\node;%PATH%"
cd /d "%~dp0app"
set DATABASE_URL=file:./prisma/dev.db
set PORT=3000
set HOSTNAME=127.0.0.1
set NODE_ENV=production

echo.
echo  FloodGuard Mozambique - starting...
echo  Your browser will open in a few seconds.
echo  Keep this window open while you use the site.
echo  Close this window when you are finished.
echo.

start "" /MIN powershell -NoProfile -ExecutionPolicy Bypass -Command ^
  "for ($i=0; $i -lt 90; $i++) { try { $r = Invoke-WebRequest -Uri 'http://127.0.0.1:3000' -UseBasicParsing -TimeoutSec 2; if ($r.StatusCode -eq 200) { Start-Process 'http://127.0.0.1:3000'; break } } catch { Start-Sleep -Seconds 1 } }"

"%~dp0runtime\node\node.exe" server.js
echo.
echo  FloodGuard stopped.
pause
'@
Set-Content -Path (Join-Path $OutRoot "OPEN WEBSITE.bat") -Value $bat -Encoding ASCII

$vbs = @'
Set sh = CreateObject("WScript.Shell")
sh.CurrentDirectory = CreateObject("Scripting.FileSystemObject").GetParentFolderName(WScript.ScriptFullName)
sh.Run "OPEN WEBSITE.bat", 1, False
'@
Set-Content -Path (Join-Path $OutRoot "OPEN WEBSITE.vbs") -Value $vbs -Encoding ASCII

$readmeStudent = @"
FloodGuard Mozambique - Student package
======================================

HOW TO OPEN (no install):
  1. Double-click:  OPEN WEBSITE.bat
     (or OPEN WEBSITE.vbs)
  2. Wait for the browser to open.
  3. When finished, close the black window.

Requirements:
  - Windows 10 or 11 (64-bit)
  - No Node.js install needed (included in runtime\node)

If Windows SmartScreen appears:
  Click "More info" then "Run anyway" (your teacher prepared this folder).

Problems?
  - Make sure nothing else is using port 3000.
  - Ask your teacher to rebuild the kit with: npm run build:student-kit

---
FloodGuard Mocambique - Pacote do aluno
======================================

COMO ABRIR (sem instalar):
  1. Clique duas vezes:  OPEN WEBSITE.bat
  2. Espere o navegador abrir.
  3. Ao terminar, feche a janela preta.
"@
Set-Content -Path (Join-Path $OutRoot "LEIA-ME.txt") -Value $readmeStudent -Encoding UTF8

Write-Host ""
Write-Host "[FloodGuard] Student kit ready:" -ForegroundColor Green
Write-Host "  $OutRoot"
Write-Host ""
Write-Host "  Give students the whole FloodGuard-Student folder (or ZIP it)."
Write-Host "  They double-click OPEN WEBSITE.bat - nothing to install."
Write-Host ""
if (Test-Path $NodeExe) {
    $fileCount = (Get-ChildItem $OutRoot -Recurse -File | Measure-Object).Count
    $mb = [math]::Round((Get-ChildItem $OutRoot -Recurse -File | Measure-Object -Property Length -Sum).Sum / 1MB, 1)
    Write-Host ("  Size: ~{0} MB, {1} files" -f $mb, $fileCount) -ForegroundColor Gray
}
