# FloodGuard Mozambique — refresh dependencies and database schema (Windows).
$ErrorActionPreference = 'Continue'
$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

Write-Host "[FloodGuard] Project: $ProjectRoot"

if (-not (Test-Path (Join-Path $ProjectRoot '.env'))) {
    Copy-Item (Join-Path $ProjectRoot '.env.example') (Join-Path $ProjectRoot '.env')
    Write-Host '[FloodGuard] Created .env from .env.example'
}

if (Test-Path (Join-Path $ProjectRoot '.git')) {
    Push-Location $ProjectRoot
    git rev-parse '@{u}' 2>$null | Out-Null
    $hasUpstream = ($LASTEXITCODE -eq 0)
    if (-not $hasUpstream) {
        Write-Host '[FloodGuard] Git: branch has no upstream; skipping git pull.'
        Write-Host '            Track a remote branch: git push -u origin <branch-name>'
    } else {
        Write-Host '[FloodGuard] git pull...'
        git pull --rebase --autostash 2>&1 | Out-Host
        if ($LASTEXITCODE -ne 0) {
            Write-Warning 'Git pull failed (offline, conflicts, etc.). Continuing with npm install.'
        }
    }
    Pop-Location
} else {
    Write-Host '[FloodGuard] No .git folder; skipping git pull.'
}

Write-Host '[FloodGuard] npm install...'
npm install
if ($LASTEXITCODE -ne 0) {
    Write-Error 'npm install failed.'
    exit $LASTEXITCODE
}

Write-Host '[FloodGuard] prisma db push...'
npx prisma db push --skip-generate
if ($LASTEXITCODE -ne 0) {
    Write-Error 'prisma db push failed.'
    exit $LASTEXITCODE
}

Write-Host '[FloodGuard] Update finished.' -ForegroundColor Green
