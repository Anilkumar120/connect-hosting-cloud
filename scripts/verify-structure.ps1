$ErrorActionPreference = 'Stop'

$ProjectRoot = Split-Path -Parent $PSScriptRoot
Set-Location $ProjectRoot

Write-Host 'Checking Connect Hosting Cloud Phase 1 structure...' -ForegroundColor Cyan
node .\scripts\verify-structure.mjs
if ($LASTEXITCODE -ne 0) {
    throw 'Structure verification failed. Review the missing paths above.'
}
Write-Host 'Phase 1 structure is present.' -ForegroundColor Green
