$ErrorActionPreference = 'Stop'
$repoRoot = Split-Path -Parent $PSScriptRoot
$envPath = Join-Path $repoRoot '.env'
$examplePath = Join-Path $repoRoot '.env.example'

if (!(Test-Path -LiteralPath $envPath)) {
    if (!(Test-Path -LiteralPath $examplePath)) { throw '.env.example nahi mili.' }
    Copy-Item -LiteralPath $examplePath -Destination $envPath
}

$lines = @(Get-Content -LiteralPath $envPath)
$existingLine = $lines | Where-Object { $_ -match '^\s*AUTH_RATE_LIMIT_SECRET=' } | Select-Object -First 1
if ($existingLine) {
    $existingValue = ($existingLine -split '=', 2)[1].Trim()
    if ($existingValue.Length -ge 32 -and !$existingValue.StartsWith('REPLACE_')) {
        Write-Host 'AUTH_RATE_LIMIT_SECRET pehle se configured hai; existing secret preserve kiya gaya.' -ForegroundColor Green
        return
    }
}

$rng = [System.Security.Cryptography.RandomNumberGenerator]::Create()
try {
    $bytes = New-Object byte[] 32
    $rng.GetBytes($bytes)
    $secret = [BitConverter]::ToString($bytes).Replace('-', '').ToLowerInvariant()
}
finally {
    $rng.Dispose()
}

$filtered = @($lines | Where-Object { $_ -notmatch '^\s*AUTH_RATE_LIMIT_SECRET=' })
$filtered += "AUTH_RATE_LIMIT_SECRET=$secret"
$utf8NoBom = New-Object System.Text.UTF8Encoding($false)
[System.IO.File]::WriteAllText($envPath, (($filtered -join "`r`n") + "`r`n"), $utf8NoBom)
Write-Host 'AUTH_RATE_LIMIT_SECRET generated and saved in the root .env file.' -ForegroundColor Green
Write-Host 'Secret value terminal mein print nahi ki gayi.'
