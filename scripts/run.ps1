# FloodGuard Mozambique — start Next.js dev server and open in browser (Windows).
$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

$Port = 3000
$HostListen = '127.0.0.1'
$Url = "http://${HostListen}:$Port/"

# Give Node.js a bigger heap so the dev server doesn't OOM during long sessions
# and force Turbopack (lighter than webpack) via the dev script.
if (-not $env:NODE_OPTIONS) {
    $env:NODE_OPTIONS = '--max-old-space-size=4096'
} elseif ($env:NODE_OPTIONS -notmatch 'max-old-space-size') {
    $env:NODE_OPTIONS = "$env:NODE_OPTIONS --max-old-space-size=4096"
}

try {
    if (-not (Test-Path (Join-Path $ProjectRoot '.env'))) {
        if (Test-Path (Join-Path $ProjectRoot '.env.example')) {
            Copy-Item (Join-Path $ProjectRoot '.env.example') (Join-Path $ProjectRoot '.env')
            Write-Host '[FloodGuard] Created .env from .env.example'
        }
    }

    if (-not (Get-Command npm -ErrorAction SilentlyContinue)) {
        Write-Host '[FloodGuard] ERROR: npm not found in PATH. Install Node.js 18+ from https://nodejs.org' -ForegroundColor Red
        Read-Host 'Press Enter to close'
        exit 1
    }

    if (-not (Test-Path (Join-Path $ProjectRoot 'node_modules'))) {
        Write-Host '[FloodGuard] node_modules missing — running npm install first...'
        npm install
        if ($LASTEXITCODE -ne 0) {
            Write-Host '[FloodGuard] npm install failed.' -ForegroundColor Red
            Read-Host 'Press Enter to close'
            exit 1
        }
    }

    Write-Host '[FloodGuard] prisma db push...'
    npx --no-install prisma db push --skip-generate | Out-Host
    if ($LASTEXITCODE -ne 0) {
        Write-Host '[FloodGuard] prisma db push failed. Try scripts\update.cmd first.' -ForegroundColor Red
        Read-Host 'Press Enter to close'
        exit 1
    }

    $openerScript = @"
for (`$i = 0; `$i -lt 180; `$i++) {
    try {
        `$c = New-Object Net.Sockets.TcpClient
        `$c.Connect('$HostListen', $Port)
        `$c.Close()
        Start-Process '$Url'
        break
    } catch {
        Start-Sleep -Seconds 1
    }
}
"@
    Start-Process powershell.exe `
        -ArgumentList '-NoProfile', '-ExecutionPolicy', 'Bypass', '-WindowStyle', 'Hidden', '-Command', $openerScript `
        -WindowStyle Hidden

    Write-Host ''
    Write-Host "[FloodGuard] Starting Next.js dev server on $Url" -ForegroundColor Green
    Write-Host '             Press Ctrl+C twice to stop and exit.'
    Write-Host ''

    $rapidCrashes = 0
    $maxRapidCrashes = 3

    while ($true) {
        $startedAt = Get-Date
        npm run dev:open
        $exitCode = $LASTEXITCODE
        $ranFor = (Get-Date) - $startedAt

        Write-Host ''
        Write-Host "[FloodGuard] Dev server exited (code $exitCode after $([int]$ranFor.TotalSeconds)s)." -ForegroundColor Yellow

        if ($ranFor.TotalSeconds -lt 15) {
            $rapidCrashes++
            if ($rapidCrashes -ge $maxRapidCrashes) {
                Write-Host ''
                Write-Host "[FloodGuard] Server crashed $maxRapidCrashes times in a row." -ForegroundColor Red
                Write-Host '[FloodGuard] Cleaning .next cache once and trying again...' -ForegroundColor Yellow
                $nextDir = Join-Path $ProjectRoot '.next'
                if (Test-Path $nextDir) {
                    try {
                        Remove-Item -Recurse -Force $nextDir
                        Write-Host '[FloodGuard] .next cleaned.' -ForegroundColor Green
                    } catch {
                        Write-Host "[FloodGuard] Could not remove .next: $_" -ForegroundColor Red
                    }
                }
                $rapidCrashes = 0
                Start-Sleep -Seconds 2
                continue
            }
            Write-Host "[FloodGuard] Quick crash ($rapidCrashes/$maxRapidCrashes) — restarting in 4 seconds..." -ForegroundColor Yellow
            Start-Sleep -Seconds 4
        } else {
            $rapidCrashes = 0
            Write-Host '[FloodGuard] Auto-restarting...' -ForegroundColor Green
            Start-Sleep -Seconds 1
        }
    }
} catch {
    Write-Host "[FloodGuard] Unexpected error: $_" -ForegroundColor Red
} finally {
    Read-Host 'Press Enter to close'
}
