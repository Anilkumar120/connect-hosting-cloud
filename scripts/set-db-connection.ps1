$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $projectRoot '.env'

if (!(Test-Path $envFile)) {
    $example = Join-Path $projectRoot '.env.example'
    if (!(Test-Path $example)) { throw '.env.example file nahi mili.' }
    Copy-Item $example $envFile
}

$secure = Read-Host 'chc_local PostgreSQL password enter karein' -AsSecureString
if ($secure.Length -lt 12) { throw 'Application database password kam se kam 12 characters ka hona chahiye.' }
$ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure)
try {
    $plain = [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
    $encoded = [uri]::EscapeDataString($plain)
    $connection = "postgresql://chc_local:$encoded@127.0.0.1:5432/connect_hosting_cloud?schema=public"
    $lines = @(Get-Content -LiteralPath $envFile)
    $found = $false
    $updated = foreach ($line in $lines) {
        if ($line -match '^DATABASE_URL=') {
            $found = $true
            "DATABASE_URL=$connection"
        } else {
            $line
        }
    }
    if (!$found) { $updated += "DATABASE_URL=$connection" }
    Set-Content -LiteralPath $envFile -Value $updated -Encoding utf8
    Write-Host 'DATABASE_URL .env mein set ho gaya. Password display nahi kiya gaya.' -ForegroundColor Green
}
finally {
    if ($ptr -ne [IntPtr]::Zero) { [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr) }
    $plain = $null
    $encoded = $null
    $connection = $null
}
