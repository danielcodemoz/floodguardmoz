# Remove regeneratable build artifacts (safe — site still works after npm install / npm run dev).
param(
    [switch]$Full
)

$ErrorActionPreference = 'Continue'
$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

$targets = @(
    '.next',
    'out',
    'build',
    'coverage',
    '.turbo',
    '.cache',
    '.eslintcache'
)

if ($Full) {
    $targets += 'node_modules'
    Write-Host '[FloodGuard] FULL clean: also removing node_modules (run npm install after).' -ForegroundColor Yellow
} else {
    Write-Host '[FloodGuard] Standard clean: build caches only (keeps node_modules).' -ForegroundColor Cyan
}

foreach ($name in $targets) {
    $path = Join-Path $ProjectRoot $name
    if (Test-Path $path) {
        Write-Host "  Removing $name ..."
        Remove-Item -LiteralPath $path -Recurse -Force -ErrorAction SilentlyContinue
    }
}

Get-ChildItem -Path $ProjectRoot -Filter '*.tsbuildinfo' -File -ErrorAction SilentlyContinue | Remove-Item -Force

Write-Host '[FloodGuard] Clean finished.' -ForegroundColor Green
if ($Full) {
    Write-Host '  Next: npm install && npm run dev' -ForegroundColor Gray
} else {
    Write-Host '  Next: npm run dev  (rebuilds .next automatically)' -ForegroundColor Gray
}
