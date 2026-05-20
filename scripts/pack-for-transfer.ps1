# Creates a lean ZIP for copying to another PC (~150 files, a few MB).
# Excludes node_modules, .next, .git, and other regeneratable folders.
param(
    [string]$OutputZip = ''
)

$ErrorActionPreference = 'Stop'
$ProjectRoot = Split-Path -Parent $PSScriptRoot
$stamp = Get-Date -Format 'yyyyMMdd-HHmm'
if (-not $OutputZip) {
    $OutputZip = Join-Path (Split-Path $ProjectRoot -Parent) "floodguard-mozambique-$stamp.zip"
}

$staging = Join-Path $env:TEMP "floodguard-pack-$stamp"
if (Test-Path $staging) { Remove-Item $staging -Recurse -Force }
New-Item -ItemType Directory -Path $staging | Out-Null

$excludeDirs = @(
    'node_modules', '.next', '.git', 'out', 'build', 'coverage',
    '.turbo', '.cache', '.vercel'
)

$dest = Join-Path $staging 'floodguard-mozambique'

Write-Host "[FloodGuard] Staging project (excluding bulky folders)..."
$robocopyArgs = @(
    $ProjectRoot, $dest,
    '/E', '/NFL', '/NDL', '/NJH', '/NJS', '/nc', '/ns', '/np'
) + ($excludeDirs | ForEach-Object { '/XD'; $_ })

& robocopy @robocopyArgs | Out-Null
# robocopy exit codes 0-7 mean success with copy stats
if ($LASTEXITCODE -gt 7) {
    throw "robocopy failed with exit code $LASTEXITCODE"
}

if (Test-Path $OutputZip) { Remove-Item $OutputZip -Force }

Write-Host "[FloodGuard] Compressing to $OutputZip ..."
Compress-Archive -Path $dest -DestinationPath $OutputZip -CompressionLevel Optimal

Remove-Item $staging -Recurse -Force

$mb = [math]::Round((Get-Item $OutputZip).Length / 1MB, 2)
Write-Host "[FloodGuard] Done: $OutputZip ($mb MB)" -ForegroundColor Green
Write-Host '  On the other PC: unzip, copy .env.example to .env, then run:' -ForegroundColor Gray
Write-Host '    npm install' -ForegroundColor Gray
Write-Host '    npm run db:reset' -ForegroundColor Gray
Write-Host '    npm run dev' -ForegroundColor Gray
