$ErrorActionPreference = 'Stop'
$projectRoot = Split-Path -Parent $PSScriptRoot
$envFile = Join-Path $projectRoot '.env'

function Convert-SecureToPlainText([Security.SecureString]$Value) {
    $ptr = [Runtime.InteropServices.Marshal]::SecureStringToBSTR($Value)
    try {
        return [Runtime.InteropServices.Marshal]::PtrToStringBSTR($ptr)
    }
    finally {
        if ($ptr -ne [IntPtr]::Zero) {
            [Runtime.InteropServices.Marshal]::ZeroFreeBSTR($ptr)
        }
    }
}

$pooledSecure = Read-Host 'Paste Neon POOLED URL for chc_app_runtime' -AsSecureString
$directSecure = Read-Host 'Paste Neon DIRECT URL for neondb_owner (migrations only)' -AsSecureString

$pooled = Convert-SecureToPlainText $pooledSecure
$direct = Convert-SecureToPlainText $directSecure

try {
    foreach ($item in @(@{Name='pooled'; Value=$pooled}, @{Name='direct'; Value=$direct})) {
        if ($item.Value -notmatch '^postgres(ql)?://') {
            throw "The $($item.Name) connection string must start with postgres:// or postgresql://"
        }
        $uri = [Uri]$item.Value
        if ($uri.Host -notmatch '\.neon\.tech$') {
            throw "The $($item.Name) URL does not appear to be a Neon hostname."
        }
    }

    $pooledUri = [Uri]$pooled
    $directUri = [Uri]$direct
    if ($pooledUri.Host -notmatch '-pooler\.') {
        throw 'The first URL must be the Neon pooled URL (hostname contains -pooler).'
    }
    if ($directUri.Host -match '-pooler\.') {
        throw 'The second URL must be the direct URL (hostname must not contain -pooler).'
    }
    if ($pooledUri.AbsolutePath -ne $directUri.AbsolutePath) {
        throw 'Pooled and direct URLs must point to the same database.'
    }

    if (!(Test-Path -LiteralPath $envFile)) {
        $example = Join-Path $projectRoot '.env.example'
        if (Test-Path $example) {
            Copy-Item -LiteralPath $example -Destination $envFile
        }
        else {
            New-Item -ItemType File -Path $envFile | Out-Null
        }
    }

    $lines = @(Get-Content -LiteralPath $envFile)
    $values = [ordered]@{
        'DATABASE_URL' = $pooled
        'DATABASE_URL_UNPOOLED' = $direct
    }

    foreach ($key in $values.Keys) {
        $found = $false
        $newLines = foreach ($line in $lines) {
            if ($line -match "^$([Regex]::Escape($key))=") {
                $found = $true
                "$key=$($values[$key])"
            }
            else {
                $line
            }
        }
        $lines = @($newLines)
        if (!$found) { $lines += "$key=$($values[$key])" }
    }

    Set-Content -LiteralPath $envFile -Value $lines -Encoding utf8
    Write-Host 'Neon DATABASE_URL (pooled) and DATABASE_URL_UNPOOLED (direct) saved to .env.' -ForegroundColor Green
    Write-Host 'Connection strings were not printed. Keep .env private and out of Git.' -ForegroundColor Yellow
}
finally {
    $pooled = $null
    $direct = $null
    $pooledSecure.Dispose()
    $directSecure.Dispose()
}
