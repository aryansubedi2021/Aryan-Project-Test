$ErrorActionPreference = "SilentlyContinue"

Write-Host "Stopping old dev servers on ports 3000 and 3001..."
foreach ($port in 3000, 3001) {
  Get-NetTCPConnection -LocalPort $port -ErrorAction SilentlyContinue |
    ForEach-Object { Stop-Process -Id $_.OwningProcess -Force -ErrorAction SilentlyContinue }
}

Start-Sleep -Seconds 2

$projectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $projectRoot

if (Test-Path ".next") {
  Write-Host "Removing .next cache..."
  Remove-Item -Recurse -Force ".next"
}

Write-Host "Starting dev server at http://localhost:3000"
npm run dev
